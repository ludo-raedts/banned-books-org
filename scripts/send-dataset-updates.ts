#!/usr/bin/env tsx
/**
 * Monthly dataset-update mail (12 months of updates included with a purchase).
 * Same logic as /api/cron/dataset-updates; run it by hand or from the cron.
 *
 *   pnpm tsx scripts/send-dataset-updates.ts            # dry run: what would go out
 *   pnpm tsx scripts/send-dataset-updates.ts --apply    # store release + mail buyers
 *
 * First ever run stores a baseline snapshot and mails nothing.
 * Needs RESEND_API_KEY (and EMAIL_FROM) in .env.local for --apply.
 */
import { makeAdminClient } from './lib/dataset-io'
import { isApply } from './lib/cli'
import { runDatasetUpdates } from '../src/lib/dataset-updates'

async function main() {
  const apply = isApply()
  const r = await runDatasetUpdates({
    sb: makeAdminClient(),
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL ?? 'https://www.banned-books.org',
    dryRun: !apply,
  })
  console.log(`status=${r.status} eligible=${r.eligible} sent=${r.sent} failed=${r.failed} ${apply ? '' : '(dry run)'}`)
  for (const c of r.changes) console.log(`  ${c.label}: ${c.from} → ${c.to}`)
  if (r.failed) process.exit(1)
}
main().catch((e) => { console.error(e); process.exit(1) })
