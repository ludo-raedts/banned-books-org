/**
 * Read-only traffic-quality report from the raw `pageviews` table (last N days, default 14).
 *
 * Why: the pageview beacon trusts a client-supplied document.referrer, so headless-browser
 * bots can fake `google.com`. 2026-11-13..15 showed this: 61 single-view US "Google" visitors
 * packed into ONE hour, landing on random deep /books/<id>, while GSC clicks stayed flat.
 *
 * Per day it reports: visitors, heavy (>=15 views, scraper-like), and single-view
 * google-referred visitors split into "burst" (>=40% of that day's single-view google
 * landings in one UTC hour) vs spread. Compare "google-single" with GSC clicks
 * (scripts/gsc-diagnose.ts) — GSC is ground truth for Google traffic (lags 2-3 days).
 *
 * Usage: pnpm tsx --env-file=.env.local scripts/audit-traffic-quality.ts [--days=14]
 */
import { adminClient } from '../src/lib/supabase'

const days = Number(process.argv.find(a => a.startsWith('--days='))?.split('=')[1] ?? 14)
const sb = adminClient()

async function main() {
  const from = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10)
  const rows: { country: string | null; referrer_host: string | null; viewed_at: string; visitor_hash: string | null }[] = []
  for (let p = 0; ; p++) {
    const { data, error } = await sb.from('pageviews').select('country,referrer_host,viewed_at,visitor_hash')
      .gte('viewed_at', from).order('viewed_at').order('id').range(p * 1000, p * 1000 + 999)
    if (error) throw error
    rows.push(...data!)
    if (data!.length < 1000) break
  }
  const byDay = new Map<string, typeof rows>()
  for (const r of rows) { const d = r.viewed_at.slice(0, 10); (byDay.get(d) ?? byDay.set(d, []).get(d)!).push(r) }
  console.log('day         visitors  heavy(>=15)  single-google  burst-hr-share  verdict')
  for (const [d, r] of [...byDay].sort()) {
    const v = new Map<string, typeof rows>()
    for (const x of r) (v.get(x.visitor_hash ?? '') ?? v.set(x.visitor_hash ?? '', []).get(x.visitor_hash ?? '')!).push(x)
    const heavy = [...v.values()].filter(a => a.length >= 15).length
    const sg = [...v.values()].filter(a => a.length === 1 && /google/.test(a[0].referrer_host ?? '')).map(a => a[0])
    const hrs = new Map<string, number>()
    sg.forEach(x => hrs.set(x.viewed_at.slice(11, 13), (hrs.get(x.viewed_at.slice(11, 13)) ?? 0) + 1))
    const share = sg.length ? Math.max(...hrs.values()) / sg.length : 0
    const verdict = sg.length >= 30 && share >= 0.4 ? 'SUSPECT burst' : ''
    console.log(`${d}  ${String(v.size).padStart(8)}  ${String(heavy).padStart(11)}  ${String(sg.length).padStart(13)}  ${(share * 100).toFixed(0).padStart(13)}%  ${verdict}`)
  }
}
main().catch(e => { console.error(e); process.exit(1) })
