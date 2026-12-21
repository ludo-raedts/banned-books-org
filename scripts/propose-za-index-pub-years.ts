#!/usr/bin/env tsx
// READ-ONLY. Propose first_published_year for the ZA Index books whose reprint
// year was nulled by fix-za-index-pub-years.ts (ids in the backup CSV).
//
// Route: the stored year came from OL's work-level first_publish_year, which on
// reprinted pulp is a modern edition date. Here we take the EARLIEST edition
// date on the work's /editions.json instead, accepted only when
//   • the work matches (bidirectional title match + author-name overlap — the
//     namesake guard; generic titles like "Sheba" otherwise hit other books), and
//   • the year lies in [floor, ceiling]: floor = youngest credited author's
//     birth_year + 15 (when known), ceiling = earliest ZA ban year + 10
//     (same bound as src/lib/enrich/pub-year-guard.ts).
// Writes nothing to the DB. Output: data/za-index-pub-year-proposals-<date>.{md,json}
// for human review; the apply step (not written yet) would be a separate script.
//
// Usage: npx tsx --env-file=.env.local scripts/propose-za-index-pub-years.ts [--sample=30] [--limit=N]
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { titlesMatch } from '../src/lib/enrich/title-match'
import { intFlag } from './lib/cli'

const UA = 'banned-books.org/1.0 (contact@banned-books.org)'
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const SAMPLE = intFlag('sample', 0)
const LIMIT = intFlag('limit', Infinity)
const BACKUP = 'data/za-index-pub-year-null-backup-2026-12-21.csv'

const toks = (s: string) => new Set(s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter((t) => t.length > 1))
const authorAgrees = (ours: string[], cands: string[]) =>
  ours.some((o) => { const ot = toks(o); return cands.some((c) => { const ct = toks(c); return [...ot].some((t) => ct.has(t)) }) })
const biTitle = (a: string, b: string) => titlesMatch(a, b) || titlesMatch(b, a)

async function getJson(url: string): Promise<any | null> {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA } })
      if (r.ok) return await r.json()
      if (r.status !== 429 && r.status < 500) return null
    } catch { /* net */ }
    await sleep(1500 * (i + 1))
  }
  return null
}
const yearOf = (s: unknown) => { const m = String(s ?? '').match(/\b(1[5-9]\d\d|20\d\d)\b/); return m ? Number(m[1]) : null }

type Row = { id: number; slug: string; title: string; authors: string[]; birth: number | null; ban: number; wid: string | null }
type Out = Row & { status: string; workKey?: string; olTitle?: string; proposed?: number; editionYears?: number[]; floor?: number; ceiling?: number; note?: string }

async function main() {
  const ids = readFileSync(BACKUP, 'utf8').trim().split('\n').slice(1).map((l) => Number(l.split(',')[0]))
  const pg = newPgClient(); await pg.connect()
  const { rows } = await pg.query(`
    select b.id, b.slug, b.title, b.openlibrary_work_id as wid,
      (select min(n.year_started) from bans n where n.book_id = b.id and n.country_code = 'ZA') as ban,
      coalesce((select array_agg(a.display_name) from book_authors ba join authors a on a.id = ba.author_id where ba.book_id = b.id), '{}') as authors,
      (select max(a.birth_year) from book_authors ba join authors a on a.id = ba.author_id where ba.book_id = b.id) as birth
    from books b where b.id = any($1::bigint[]) and b.first_published_year is null order by b.id`, [ids])
  await pg.end()
  let todo: Row[] = rows.map((r) => ({ ...r, id: Number(r.id), ban: Number(r.ban), birth: r.birth == null ? null : Number(r.birth) }))
  if (SAMPLE) todo = todo.sort(() => Math.random() - 0.5).slice(0, SAMPLE)
  todo = todo.slice(0, LIMIT)
  console.log(`READ-ONLY: ${todo.length} books (nulled ZA Index years)`)

  const out: Out[] = []
  for (const b of todo) {
    const floor = b.birth != null ? b.birth + 15 : 1800
    const ceiling = b.ban + 10
    const o: Out = { ...b, status: '', floor, ceiling }
    if (!b.authors.length) { o.status = 'no-author'; out.push(o); continue }
    // 1. resolve the work + namesake guard (search by key, else by title+author)
    let doc: any = null
    const q = b.wid ? `key:/works/${b.wid}` : `${b.title} ${b.authors[0]}`
    const s = await getJson(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&fields=key,title,author_name,first_publish_year&limit=5`)
    await sleep(300)
    const docs: any[] = s?.docs ?? []
    doc = docs.find((d) => d.title && authorAgrees(b.authors, d.author_name ?? []) && biTitle(b.title, d.title)) ?? null
    if (!doc) { o.status = docs.length ? 'namesake-or-mismatch' : 'no-ol-record'; o.olTitle = docs[0]?.title; out.push(o); continue }
    o.workKey = doc.key; o.olTitle = doc.title
    // 2. all editions → earliest plausible year
    const ed = await getJson(`https://openlibrary.org${doc.key}/editions.json?limit=200`)
    await sleep(300)
    const years = (ed?.entries ?? []).map((e: any) => yearOf(e.publish_date)).filter((y: number | null): y is number => y != null)
    o.editionYears = [...new Set<number>(years)].sort((a, b) => a - b)
    const inWindow = o.editionYears.filter((y) => y >= floor && y <= ceiling)
    if (inWindow.length) {
      o.proposed = inWindow[0]
      o.status = o.proposed <= b.ban + 1 ? 'proposed-strong' : 'proposed-weak'
      if (o.editionYears[0] < floor) o.note = `earlier edition year(s) below floor ${floor}: ${o.editionYears.filter((y) => y < floor).join(',')}`
    } else {
      o.status = o.editionYears.length ? 'editions-all-outside-window' : 'no-edition-dates'
    }
    out.push(o)
    console.log(`  #${b.id} ${b.title} (ban ${b.ban}) → ${o.status}${o.proposed ? ' ' + o.proposed : ''}  [editions: ${o.editionYears.slice(0, 6).join(',')}]`)
  }

  const counts = new Map<string, number>(); out.forEach((o) => counts.set(o.status, (counts.get(o.status) ?? 0) + 1))
  console.log('\nSUMMARY', Object.fromEntries(counts))
  const stamp = new Date().toISOString().slice(0, 10)
  writeFileSync(`data/za-index-pub-year-proposals-${stamp}.json`, JSON.stringify(out, null, 1))
  const md = [`# ZA Index publication-year proposals (${stamp}) — READ-ONLY, ${out.length} books`, '',
    `Window per book: [youngest author birth+15, first ZA ban year+10]. strong = proposed ≤ ban+1; weak = ban+2..ban+10.`, '',
    `Summary: ${JSON.stringify(Object.fromEntries(counts))}`, '',
    '| id | title | author | ZA ban | status | proposed | edition years (OL) | note |', '|---|---|---|---|---|---|---|---|',
    ...out.map((o) => `| ${o.id} | ${o.title} | ${o.authors.join('; ')} | ${o.ban} | ${o.status} | ${o.proposed ?? ''} | ${(o.editionYears ?? []).slice(0, 8).join(', ')} | ${o.note ?? (o.olTitle && o.status.startsWith('namesake') ? 'OL: ' + o.olTitle : '')} |`)].join('\n')
  writeFileSync(`data/za-index-pub-year-proposals-${stamp}.md`, md + '\n')
  console.log(`wrote data/za-index-pub-year-proposals-${stamp}.{md,json}`)
}
main().catch((e) => { console.error(e); process.exit(1) })
