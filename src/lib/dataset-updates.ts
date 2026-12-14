// 12 months of updates included with the full dataset.
//
// Once a month (route /api/cron/dataset-updates or scripts/send-dataset-updates.ts):
//   1. Count the catalogue and compare with the snapshot of the previous release.
//   2. If something material changed, store a new release (the snapshot).
//   3. Mail every buyer whose update window is open — a changelog and a renewed
//      download link — exactly once per release.
// Nothing changed → no release, no mail. The job is resumable: a re-run only
// sends to buyers that have no send row yet for the current release.
//
// Takes the Supabase client as a parameter (no import-time env access, no
// next/cache), so scripts can run it as well as the route.
import type { SupabaseClient } from '@supabase/supabase-js'
import { sendDatasetUpdateEmail, type UpdateChange } from '@/lib/email'

export type DatasetCounts = {
  books: number
  bans: number
  authors: number
  countries: number
  sources: number
  citations: number
  descBook: number
  descBan: number
  context: number
  isbn: number
  cover: number
  bio: number
}

/** Metrics shown in the changelog, in order. `enrichment` ones only count as a
 *  material change from ENRICHMENT_MIN_DELTA upwards (small drips are noise). */
const METRICS: { key: keyof DatasetCounts; label: string; enrichment?: boolean }[] = [
  { key: 'books', label: 'Books' },
  { key: 'bans', label: 'Ban records' },
  { key: 'countries', label: 'Countries' },
  { key: 'citations', label: 'Source citations' },
  { key: 'authors', label: 'Authors' },
  { key: 'descBook', label: 'Book descriptions', enrichment: true },
  { key: 'descBan', label: 'Ban descriptions', enrichment: true },
  { key: 'context', label: 'Censorship-context texts', enrichment: true },
  { key: 'isbn', label: 'ISBN-13s', enrichment: true },
  { key: 'cover', label: 'Cover URLs', enrichment: true },
  { key: 'bio', label: 'Author bios', enrichment: true },
]
const ENRICHMENT_MIN_DELTA = 100
const LINK_TTL_DAYS = 30
/** A release older than this is not mailed to orders that appear later. */
const RELEASE_SEND_WINDOW_DAYS = 14

/** Live catalogue counts — the same tables the paid ZIP is built from. */
export async function getDatasetCounts(sb: SupabaseClient): Promise<DatasetCounts | null> {
  const head = { count: 'exact' as const, head: true }
  const nn = (table: 'books' | 'authors', col: string) => sb.from(table).select('id', head).not(col, 'is', null)
  const res = await Promise.all([
    sb.from('books').select('id', head),
    sb.from('bans').select('id', head),
    sb.from('authors').select('id', head),
    sb.from('ban_sources').select('id', head),
    sb.from('ban_source_links').select('ban_id', head),
    nn('books', 'description_book'),
    nn('books', 'description_ban'),
    nn('books', 'censorship_context'),
    nn('books', 'isbn13'),
    nn('books', 'cover_url'),
    nn('authors', 'bio'),
    sb.from('mv_ban_counts').select('country_code').gt('distinct_books', 0),
  ])
  if (res.some((r) => r.error)) return null
  const c = (i: number) => res[i].count
  const counts = [c(0), c(1), c(2), c(3), c(4), c(5), c(6), c(7), c(8), c(9), c(10)]
  const countries = new Set((res[11].data ?? []).map((r) => (r as { country_code: string }).country_code)).size
  if (counts.some((n) => n == null) || countries === 0) return null
  const [books, bans, authors, sources, citations, descBook, descBan, context, isbn, cover, bio] = counts as number[]
  return { books, bans, authors, countries, sources, citations, descBook, descBan, context, isbn, cover, bio }
}

/** The changed rows between two snapshots, and whether they are worth a mail. */
export function diffCounts(prev: DatasetCounts, now: DatasetCounts): { changes: UpdateChange[]; material: boolean } {
  const changes: UpdateChange[] = []
  let material = false
  for (const m of METRICS) {
    const from = prev[m.key] ?? 0
    const to = now[m.key]
    if (to === from) continue
    changes.push({ label: m.label, from, to })
    if (!m.enrichment || Math.abs(to - from) >= ENRICHMENT_MIN_DELTA) material = true
  }
  return { changes, material }
}

export type RunResult = {
  status: 'baseline' | 'no-change' | 'released' | 'resumed' | 'idle' | 'counts-failed'
  releaseId?: string
  changes: UpdateChange[]
  eligible: number
  sent: number
  failed: number
  dryRun: boolean
}

type OrderRow = { id: string; email: string; download_token: string | null; updates_until: string }

export async function runDatasetUpdates(opts: {
  sb: SupabaseClient
  baseUrl: string
  dryRun: boolean
  now?: Date
}): Promise<RunResult> {
  const { sb, baseUrl, dryRun } = opts
  const now = opts.now ?? new Date()
  const base: RunResult = { status: 'idle', changes: [], eligible: 0, sent: 0, failed: 0, dryRun }

  const counts = await getDatasetCounts(sb)
  if (!counts) return { ...base, status: 'counts-failed' }

  const { data: last, error: lastErr } = await sb
    .from('dataset_releases')
    .select('id, created_at, counts')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (lastErr) throw new Error(`dataset_releases read failed: ${lastErr.message}`)

  // First ever run: store the starting snapshot, mail nothing (nothing to diff).
  if (!last) {
    if (!dryRun) {
      const { error } = await sb.from('dataset_releases').insert({ counts })
      if (error) throw new Error(`baseline insert failed: ${error.message}`)
    }
    return { ...base, status: 'baseline' }
  }

  let releaseId: string = last.id
  let status: RunResult['status'] = 'idle'
  let changes: UpdateChange[] = []

  const { changes: diff, material } = diffCounts(last.counts as DatasetCounts, counts)
  if (material) {
    changes = diff
    status = 'released'
    if (!dryRun) {
      const { data, error } = await sb.from('dataset_releases').insert({ counts }).select('id').single()
      if (error || !data) throw new Error(`release insert failed: ${error?.message}`)
      releaseId = data.id
    }
  } else {
    // No new release; finish sending the latest one if it is recent and some
    // buyer is still missing (an earlier run failed half way).
    const ageDays = (now.getTime() - new Date(last.created_at).getTime()) / 86_400_000
    if (ageDays > RELEASE_SEND_WINDOW_DAYS) return { ...base, status: 'no-change' }
    const { data: prevRel } = await sb
      .from('dataset_releases')
      .select('counts')
      .lt('created_at', last.created_at)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    // The very first release is only the baseline snapshot — nothing to report,
    // nothing to resume.
    if (!prevRel) return { ...base, status: 'no-change' }
    changes = diffCounts(prevRel.counts as DatasetCounts, last.counts as DatasetCounts).changes
    status = 'resumed'
  }

  const { data: orders, error: ordErr } = await sb
    .from('dataset_orders')
    .select('id, email, download_token, updates_until')
    .not('email', 'is', null)
    .not('email_sent_at', 'is', null)
    .is('updates_unsubscribed_at', null)
    .gt('updates_until', now.toISOString())
  if (ordErr) throw new Error(`dataset_orders read failed: ${ordErr.message}`)

  const { data: already } = dryRun && status === 'released'
    ? { data: [] as { order_id: string }[] }
    : await sb.from('dataset_release_sends').select('order_id').eq('release_id', releaseId)
  const done = new Set((already ?? []).map((r) => r.order_id))
  const todo = ((orders ?? []) as OrderRow[]).filter((o) => !done.has(o.id) && o.download_token)

  const result: RunResult = { ...base, status, releaseId, changes, eligible: todo.length }
  if (dryRun) return result

  const expiresAt = new Date(now.getTime() + LINK_TTL_DAYS * 86_400_000)
  for (const o of todo) {
    // Claim the send first (PK = release+order): a concurrent or repeated run
    // cannot mail the same buyer twice. Release the claim again on failure.
    const { error: claimErr } = await sb.from('dataset_release_sends').insert({ release_id: releaseId, order_id: o.id })
    if (claimErr) {
      if (claimErr.code !== '23505') result.failed++
      continue
    }
    // Renew the link: fresh 30 days and a fresh download allowance.
    const { error: renewErr } = await sb
      .from('dataset_orders')
      .update({ download_token_expires_at: expiresAt.toISOString(), downloads_count: 0 })
      .eq('id', o.id)
    const mail = renewErr
      ? { error: renewErr.message }
      : await sendDatasetUpdateEmail({
          to: o.email,
          downloadUrl: `${baseUrl}/api/dataset/download?token=${encodeURIComponent(o.download_token as string)}`,
          expiresAt,
          orderId: o.id,
          changes,
          releaseDate: now,
          updatesUntil: new Date(o.updates_until),
          unsubscribeUrl: `${baseUrl}/api/dataset/unsubscribe?order=${o.id}`,
        })
    if (('error' in mail && mail.error) || ('skipped' in mail && mail.skipped)) {
      await sb.from('dataset_release_sends').delete().eq('release_id', releaseId).eq('order_id', o.id)
      result.failed++
    } else {
      result.sent++
    }
  }
  return result
}
