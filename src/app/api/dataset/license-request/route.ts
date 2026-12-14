import type { NextRequest } from 'next/server'
import { sendLicenseRequestEmail } from '@/lib/email'

export const dynamic = 'force-dynamic'

// Licence request from /dataset → mail to us, with the applicant's details and
// the exact command to run once the invoice is paid (see src/lib/email.ts,
// docs/dataset-license-runbook.md). Spam guards, cheapest first: honeypot,
// minimum fill time, strict validation + length caps, and a best-effort
// per-IP throttle (in-memory, per instance; Cloudflare sits in front).

const MIN_FILL_MS = 3_000
const MAX_PER_HOUR = 5
const hits = new Map<string, number[]>()

function throttled(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 1000) hits.clear()
  return recent.length > MAX_PER_HOUR
}

const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : ''

const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 })
  }

  // Bots: pretend success, send nothing.
  const startedAt = Number(body.t)
  if (clean(body.website, 50) || !Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return Response.json({ ok: true })
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (throttled(ip)) {
    return Response.json({ error: 'Too many requests — please try again later.' }, { status: 429 })
  }

  const tier = body.tier === 'commercial' ? 'commercial' : body.tier === 'organisation' ? 'organisation' : null
  const request = {
    organisation: clean(body.organisation, 200).replace(/\s+/g, ' '),
    name: clean(body.name, 120).replace(/\s+/g, ' '),
    email: clean(body.email, 200),
    billing: clean(body.billing, 600),
    use: clean(body.use, 2000),
  }
  if (!tier || !request.organisation || !request.name || !request.use || !EMAIL.test(request.email)) {
    return Response.json({ error: 'Please fill in organisation, name, a valid email and what you will use the data for.' }, { status: 400 })
  }

  try {
    const result = await sendLicenseRequestEmail({ ...request, tier })
    if (result.skipped || ('error' in result && result.error)) {
      throw new Error('error' in result && result.error ? result.error : 'email skipped (no RESEND_API_KEY)')
    }
    return Response.json({ ok: true })
  } catch (err) {
    console.error('[api/dataset/license-request]', err)
    return Response.json(
      {
        error: 'Could not send your request. Please email info@banned-books.org with the same details.',
        ...(process.env.NODE_ENV !== 'production' ? { detail: err instanceof Error ? err.message : String(err) } : {}),
      },
      // 500, not 502: Cloudflare replaces an origin 502 with its own text page,
      // which hides this message from the form.
      { status: 500 },
    )
  }
}
