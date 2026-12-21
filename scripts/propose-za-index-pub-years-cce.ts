#!/usr/bin/env tsx
// READ-ONLY. Route 2 for the 203 nulled ZA Index publication years: the US
// Catalog of Copyright Entries (Library of Congress, digitised on archive.org,
// collection `copyrightrecords`) via archive.org's full-text search. For US
// pulp paperbacks the CCE registration year is a near-exact first-publication
// year (registration happens in the publication year or the year after).
//
// Accept a hit only when the snippet carries the exact title ({{{…}}} highlight,
// bidirectional title match) AND the author's surname, and the volume year lies
// in [youngest author birth+15, first ZA ban year+10]. Earliest such year wins.
// Writes nothing to the DB. Output: data/za-index-pub-year-cce-<date>.{md,json}
//
// Usage: npx tsx --env-file=.env.local scripts/propose-za-index-pub-years-cce.ts [--sample=30] [--from-json=<proposals.json>] [--limit=N]
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { titlesMatch } from '../src/lib/enrich/title-match'
import { intFlag, flagValue } from './lib/cli'

const UA = 'banned-books.org/1.0 (contact@banned-books.org)'
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const SAMPLE = intFlag('sample', 0)
const LIMIT = intFlag('limit', Infinity)
const BACKUP = 'data/za-index-pub-year-null-backup-2026-12-21.csv'
const biTitle = (a: string, b: string) => titlesMatch(a, b) || titlesMatch(b, a)
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

async function fts(phrase: string): Promise<any[]> {
  const url = `https://be-api.us.archive.org/fts/v1/search?q=${encodeURIComponent(`"${phrase}"`)}&collection=copyrightrecords`
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA } })
      if (r.ok) return (await r.json())?.hits?.hits ?? []
      if (r.status < 500 && r.status !== 429) return []
    } catch { /* net */ }
    await sleep(2000 * (i + 1))
  }
  return []
}

type Row = { id: number; title: string; authors: string[]; birth: number | null; ban: number }
async function main() {
  let ids: number[]
  const fj = flagValue('from-json')
  if (fj) ids = JSON.parse(readFileSync(fj, 'utf8')).map((o: any) => o.id)
  else ids = readFileSync(BACKUP, 'utf8').trim().split('\n').slice(1).map((l) => Number(l.split(',')[0]))
  const pg = newPgClient(); await pg.connect()
  const { rows } = await pg.query(`
    select b.id, b.title,
      (select min(n.year_started) from bans n where n.book_id = b.id and n.country_code = 'ZA') as ban,
      coalesce((select array_agg(a.display_name) from book_authors ba join authors a on a.id = ba.author_id where ba.book_id = b.id), '{}') as authors,
      (select max(a.birth_year) from book_authors ba join authors a on a.id = ba.author_id where ba.book_id = b.id) as birth
    from books b where b.id = any($1::bigint[]) and b.first_published_year is null order by b.id`, [ids])
  await pg.end()
  let todo: Row[] = rows.map((r) => ({ ...r, id: Number(r.id), ban: Number(r.ban), birth: r.birth == null ? null : Number(r.birth) }))
  if (SAMPLE) todo = todo.sort(() => Math.random() - 0.5).slice(0, SAMPLE)
  todo = todo.slice(0, LIMIT)
  console.log(`READ-ONLY: ${todo.length} books, CCE full-text`)

  const out: any[] = []
  for (const b of todo) {
    const floor = b.birth != null ? b.birth + 15 : 1800, ceiling = b.ban + 10
    const surnames = b.authors.map((a) => norm(a).replace(/[^a-z ]/g, ' ').trim().split(/\s+/).pop()!).filter((s) => s && s.length > 2)
    const phrase = b.title.replace(/^(the|a|an)\s+/i, '')
    const hits = await fts(phrase); await sleep(400)
    const evid: { year: number; vol: string; snip: string }[] = []
    for (const h of hits) {
      const year = Number(h.fields?.meta_year?.[0]); const vol = String(h.fields?.meta_title?.[0] ?? '')
      if (!year || !/Books and Pamphlets/i.test(vol)) continue
      for (const t of h.highlight?.text ?? []) {
        const m = [...t.matchAll(/\{\{\{(.+?)\}\}\}/gs)].map((x) => x[1].replace(/\s+/g, ' ').trim())
        const titleOk = m.some((x) => biTitle(phrase, x.replace(/[.,;]+$/, '')))
        const authOk = surnames.some((s) => norm(t).includes(s))
        if (titleOk && authOk) { evid.push({ year, vol, snip: t.replace(/\s+/g, ' ').slice(0, 160) }); break }
      }
    }
    const inWin = evid.filter((e) => e.year >= floor && e.year <= ceiling).sort((a, c) => a.year - c.year)
    const o: any = { id: b.id, title: b.title, authors: b.authors, ban: b.ban, floor, ceiling, hits: hits.length,
      status: inWin.length ? (inWin[0].year <= b.ban + 1 ? 'proposed-strong' : 'proposed-weak') : evid.length ? 'cce-only-outside-window' : hits.length ? 'hits-but-no-title+author' : 'no-cce-hit',
      proposed: inWin[0]?.year, evidence: (inWin.length ? inWin : evid).slice(0, 2), allYears: [...new Set(evid.map((e) => e.year))].sort() }
    out.push(o)
    console.log(`  #${b.id} ${b.title} (ban ${b.ban}) → ${o.status}${o.proposed ? ' ' + o.proposed : ''}${o.allYears.length ? '  [CCE years: ' + o.allYears.join(',') + ']' : ''}`)
  }
  const counts = new Map<string, number>(); out.forEach((o) => counts.set(o.status, (counts.get(o.status) ?? 0) + 1))
  console.log('\nSUMMARY', Object.fromEntries(counts))
  const stamp = new Date().toISOString().slice(0, 10)
  writeFileSync(`data/za-index-pub-year-cce-${stamp}.json`, JSON.stringify(out, null, 1))
  writeFileSync(`data/za-index-pub-year-cce-${stamp}.md`, [`# ZA Index publication years from the Catalog of Copyright Entries (${stamp}) — READ-ONLY, ${out.length} books`, '',
    `Window: [youngest author birth+15, first ZA ban year+10]. strong = proposed ≤ ban+1.`, '', `Summary: ${JSON.stringify(Object.fromEntries(counts))}`, '',
    '| id | title | author | ZA ban | status | proposed | CCE years | evidence |', '|---|---|---|---|---|---|---|---|',
    ...out.map((o) => `| ${o.id} | ${o.title} | ${o.authors.join('; ')} | ${o.ban} | ${o.status} | ${o.proposed ?? ''} | ${o.allYears.join(', ')} | ${(o.evidence[0]?.snip ?? '').replace(/\|/g, '/')} |`)].join('\n') + '\n')
  console.log(`wrote data/za-index-pub-year-cce-${stamp}.{md,json}`)
}
main().catch((e) => { console.error(e); process.exit(1) })
