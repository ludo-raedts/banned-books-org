/** Read-only: recompute the figures in the essay "In whose name" (distinct-books metric, year-2000 split). */
import { adminClient } from '../src/lib/supabase'

type Row = { id: number; book_id: number; country_code: string; year_started: number | null; scopes: { slug: string } | null; ban_reason_links: { reasons: { slug: string } | null }[]; books: { slug: string; is_blanket_works: boolean | null } }

const add = <K>(m: Map<K, Set<number>>, k: K, v: number) => { (m.get(k) ?? m.set(k, new Set()).get(k)!).add(v) }
const table = (m: Map<string, Set<number>>) => [...m].map(([k, v]) => [k, v.size] as const).sort((a, b) => b[1] - a[1])

async function main() {
  const db = adminClient()
  const rows: Row[] = []
  for (let last = 0; ;) {
    const r = await db.from('bans')
      .select('id,book_id,country_code,year_started,scopes(slug),ban_reason_links(reasons(slug)),books!inner(slug,is_blanket_works)')
      .gt('id', last).order('id').limit(1000)
    if (r.error) throw r.error
    if (!r.data.length) break
    rows.push(...(r.data as unknown as Row[]))
    last = r.data[r.data.length - 1].id
  }
  const real = rows.filter(r => !r.books.is_blanket_works)
  const books = new Set<number>(), reason = new Map<string, Set<number>>(), era = new Map<string, Set<number>>()
  const scopeEra = new Map<string, Set<number>>(), pairs = new Map<string, Set<number>>(), events = new Map<string, number>()
  const byCountry = new Map<number, Map<string, Set<string>>>()
  let links = 0, tagged = 0, single = 0, max = 0
  for (const b of real) {
    books.add(b.book_id)
    const rs = [...new Set(b.ban_reason_links.map(l => l.reasons?.slug).filter(Boolean) as string[])].sort()
    links += rs.length
    if (rs.length) { tagged++; if (rs.length === 1) single++; max = Math.max(max, rs.length) }
    const e = b.year_started == null ? null : b.year_started < 2000 ? 'pre' : 'post'
    if (e) add(scopeEra, `${b.scopes?.slug ?? 'none'} ${e}`, b.book_id)
    for (const [i, s] of rs.entries()) {
      add(reason, s, b.book_id); events.set(s, (events.get(s) ?? 0) + 1)
      if (e) add(era, `${s} ${e}`, b.book_id)
      for (const t of rs.slice(i + 1)) add(pairs, `${s}+${t}`, b.book_id)
      const c = byCountry.get(b.book_id) ?? byCountry.set(b.book_id, new Map()).get(b.book_id)!
      add(c as never, b.country_code, s as never)
    }
  }
  const divergent = [...byCountry.values()].filter(c => c.size > 1 && new Set([...c.values()].map(s => [...s].sort().join())).size > 1).length
  const pct = (n: number, d: number) => `${n} (${(100 * n / d).toFixed(1)}%)`
  console.log({ restrictions: real.length, books: books.size, reasonLinks: links, taggedRestrictions: tagged, singleReason: pct(single, tagged), maxReasons: max, divergent })
  console.log('reasons', table(reason).map(([k, v]) => `${k} ${pct(v, books.size)} events=${events.get(k)}`).join(' | '))
  console.log('era', table(era).map(([k, v]) => `${k}=${v}`).join(' | '))
  console.log('scope', table(scopeEra).map(([k, v]) => `${k}=${v}`).join(' | '))
  console.log('pairs', table(pairs).slice(0, 6).map(([k, v]) => `${k}=${v}`).join(' | '))
  for (const slug of ['the-decameron', 'and-tango-makes-three', 'brave-new-world', '1984', 'the-satanic-verses']) {
    const m = new Map<string, Set<string>>(), all = real.filter(r => r.books.slug === slug)
    for (const b of all) for (const l of b.ban_reason_links) if (l.reasons) (m.get(b.country_code) ?? m.set(b.country_code, new Set()).get(b.country_code)!).add(l.reasons.slug)
    console.log(slug, [...m].map(([c, s]) => `${c}:${[...s].sort().join('+')}`).join(' '))
  }
}
main().catch(e => { console.error(e); process.exit(1) })
