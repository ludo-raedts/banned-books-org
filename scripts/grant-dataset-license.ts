#!/usr/bin/env tsx
/**
 * Activate an invoiced Organisation / Commercial licence for the full dataset.
 * Run after the invoice has been sent (and, per our terms, paid).
 *
 * Creates a dataset_orders row (so the licensee gets the download link, the
 * 12 months of monthly update mails and appears in sales stats), then mails the
 * licence confirmation + download link.
 *
 *   pnpm tsx scripts/grant-dataset-license.ts \
 *     --email=jane@lib.example --org="Example Library" --tier=organisation   # dry run
 *   ... --amount-usd=149      # default: 149 organisation / 299 commercial
 *   ... --apply               # write the order and send the mail
 */
import crypto from 'node:crypto'
import { adminClient } from '@/lib/supabase'
import { sendDownloadEmail } from '@/lib/email'
import { flagValue, intFlag, isApply } from './lib/cli'

const DEFAULT_PRICE = { organisation: 149, commercial: 299 } as const
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.banned-books.org'

async function main() {
  const email = flagValue('email')?.trim().toLowerCase()
  const organisation = flagValue('org')?.trim()
  const tier = flagValue('tier')
  if (!email || !organisation || (tier !== 'organisation' && tier !== 'commercial')) {
    console.error('Usage: --email=… --org="…" --tier=organisation|commercial [--amount-usd=N] [--apply]')
    process.exit(2)
  }
  const amountUsd = intFlag('amount-usd', DEFAULT_PRICE[tier])
  const apply = isApply()
  const supabase = adminClient()

  const slug = organisation.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)
  const sessionId = `invoice-${tier}-${new Date().toISOString().slice(0, 10)}-${slug}`

  const { data: existing } = await supabase.from('dataset_orders').select('id').eq('stripe_session_id', sessionId)
  if (existing?.length) {
    console.error(`Order ${sessionId} already exists — refusing to create a duplicate.`)
    process.exit(1)
  }

  const now = Date.now()
  const row = {
    stripe_session_id: sessionId,
    email,
    amount_cents: amountUsd * 100,
    currency: 'usd',
    paid_at: new Date(now).toISOString(),
    download_token: `${crypto.randomUUID()}-${crypto.randomBytes(8).toString('hex')}`,
    download_token_expires_at: new Date(now + 30 * 86_400_000).toISOString(),
    updates_until: new Date(now + 365 * 86_400_000).toISOString(),
    license_tier: tier,
    organisation,
  }
  console.log(`${apply ? 'APPLY' : 'DRY RUN'}: ${tier} licence · ${organisation} · ${email} · $${amountUsd} · updates until ${row.updates_until.slice(0, 10)}`)
  if (!apply) return

  const { data, error } = await supabase.from('dataset_orders').insert(row).select('id').single()
  if (error || !data) throw new Error(`insert failed: ${error?.message}`)

  const result = await sendDownloadEmail({
    to: email,
    downloadUrl: `${baseUrl}/api/dataset/download?token=${encodeURIComponent(row.download_token)}`,
    expiresAt: new Date(row.download_token_expires_at),
    orderId: data.id,
    license: { tier, organisation },
  })
  if (result.skipped || ('error' in result && result.error)) {
    console.error('Order created but the email was NOT sent — send the link manually:', row.download_token)
    process.exit(1)
  }
  await supabase.from('dataset_orders').update({ email_sent_at: new Date().toISOString() }).eq('id', data.id)
  console.log(`✓ order ${data.id} created, licence mail sent`)
}

main().catch((e) => { console.error(e); process.exit(1) })
