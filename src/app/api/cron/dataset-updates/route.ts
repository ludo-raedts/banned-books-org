import { type NextRequest, NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase'
import { runDatasetUpdates } from '@/lib/dataset-updates'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Monthly: changelog + renewed download link for buyers inside their 12-month
// update window. Idempotent — safe to call more often than monthly; it only
// mails when the catalogue changed since the last release (see
// src/lib/dataset-updates.ts). `?dry=1` reports what would happen, sends nothing.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  const auth = req.headers.get('authorization')
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const dryRun = req.nextUrl.searchParams.get('dry') === '1'
  try {
    const result = await runDatasetUpdates({
      sb: adminClient(),
      baseUrl: new URL(req.url).origin,
      dryRun,
    })
    return NextResponse.json({ ok: result.failed === 0, ...result })
  } catch (err) {
    console.error('[cron/dataset-updates]', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'failed' }, { status: 500 })
  }
}
