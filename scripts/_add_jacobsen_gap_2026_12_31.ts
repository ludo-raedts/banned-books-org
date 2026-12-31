// South African bans that the first Jacobsens import missed, for books already in the catalogue:
// docs/drafts/censorship-lists/jacobsens-gap-2026-12-31.md (action 'za_ban_toevoegen').
// Three titles held twice are merged first. A year is stored only where the index allows an estimate.
// Dry-run by default (rolls back); --apply writes.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Cand = { book_id: number; index_list_number: string | null; inferred_year: number | null; action: string }
const SOURCE_URL = 'https://digitalarchives.ru.ac.za/s/cory/item/14918'
// [keeper, duplicate]
const MERGES: [number, number][] = [[16512, 10964], [16506, 10986], [10647, 16264]]
// Entries that prohibit one edition only; said in the record so it is not read as every edition.
const EDITION: Record<number, string> = {
  89: 'The entry names the Quick Reader edition published by Royce Publishers, Chicago.',
  117: 'The entry names the Little, Brown edition.',
  770: 'The entry names the Signet Books edition, no. 1117.',
  6199: 'The entry names the Signet Books edition, no. 917.',
  7263: 'The entry names the Monogram Books soft-cover edition.',
  9218: 'The entry excepts the novel when it appears in an omnibus volume with other works by Chandler.',
  11523: 'The entry names the hard-cover English version published by Calder and Boyars.',
  35926: 'The entry names the English translation, Diary of a Chambermaid (Avon, T-94).',
}
const BASE = 'which compiled the South African prohibitions published in the Government Gazette.'

async function main() {
  const file = JSON.parse(readFileSync('data/source-research/jacobsen-gap-candidates.json', 'utf8'))
  const all: Cand[] = Array.isArray(file) ? file : (file.candidates ?? file.records)
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = async () => (await q(`select (select count(*)::int from bans) bans, (select count(*)::int from books) books`))[0]
  const slugs: string[] = []
  await q('begin')
  try {
    console.log('before', await tally())
    const dupIds = MERGES.map((m) => m[1])
    const backup = {
      books: await q(`select * from books where id = any($1)`, [MERGES.flat()]),
      book_authors: await q(`select * from book_authors where book_id = any($1)`, [dupIds]),
      bans: await q(`select * from bans where book_id = any($1)`, [dupIds]),
    }
    for (const [keep, drop] of MERGES) {
      const [k] = await q(`select title, slug from books where id = $1`, [keep])
      const [d] = await q(`select title, slug, isbn13 from books where id = $1`, [drop])
      if (!k || !d) throw new Error(`merge pair missing: ${keep}/${drop}`)
      const norm = (t: string) => t.toLowerCase().replace(/^(the|a) /, '').replace(/[^a-z0-9]/g, '')
      if (norm(k.title) !== norm(d.title)) throw new Error(`titles differ: ${k.title} / ${d.title}`)
      if ((await q(`select 1 from bans a join bans b on b.country_code = a.country_code and b.book_id = $2 where a.book_id = $1`, [keep, drop])).length) throw new Error(`same country on both: ${k.title}`)
      await q(`update bans set book_id = $1 where book_id = $2`, [keep, drop])
      await q(`update book_slug_aliases set book_id = $1 where book_id = $2`, [keep, drop])
      await q(`delete from books where id = $1`, [drop])
      await q(`insert into book_slug_aliases (slug, book_id, source) values ($1,$2,'legacy_slug') on conflict (slug) do nothing`, [d.slug, keep])
      if (d.isbn13) await q(`update books set isbn13 = $1 where id = $2 and isbn13 is null`, [d.isbn13, keep])
      slugs.push(d.slug, k.slug)
    }

    const [source] = await q(`select id from ban_sources where source_url = $1`, [SOURCE_URL])
    if (!source) throw new Error('source row missing')
    const remap = new Map(MERGES.map(([k, d]) => [d, k]))
    const books = new Map<number, Cand>()
    for (const c of all.filter((c) => c.action === 'za_ban_toevoegen')) {
      const id = remap.get(c.book_id) ?? c.book_id
      if (!books.has(id) || (c.inferred_year && !books.get(id)!.inferred_year)) books.set(id, c)
    }
    let added = 0
    for (const [id, c] of books) {
      if ((await q(`select 1 from bans where book_id = $1 and country_code = 'ZA'`, [id])).length) { console.log('already has ZA, skipped', id); continue }
      const listed = `Listed in Jacobsens’ Index of Objectionable Literature, ${BASE}`
      const dated = c.inferred_year
        ? id === 16254
          ? 'The entry refers to Government Notice 195 of 1954.'
          : `The index gives no date; the year is estimated from the position of list ${c.index_list_number} in the numbered sequence.`
        : 'The index gives no date.'
      const text = [listed, dated, EDITION[id]].filter(Boolean).join(' ')
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, year_started, description, confidence)
        values ($1,'ZA',4,'banned','historical',$2,$3,'reported') returning id`, [id, c.inferred_year, text])
      await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, source.id])
      const r = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = 'other' returning reason_id`, [ban.id])
      if (r.length !== 1) throw new Error('reason missing')
      added++
    }
    for (const r of await q(`select slug from books where id = any($1)`, [[...books.keys()]])) slugs.push(r.slug)
    console.log('merged', MERGES.length, 'added', added, 'after', await tally())
    if (isApply()) writeFileSync('data/jacobsen-gap-backup-2026-12-31.json', JSON.stringify(backup, null, 1))
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await bustPaths([...new Set(slugs)].map((s) => `/books/${s}`).concat('/countries/za'))
}
main().catch((e) => { console.error(e); process.exit(1) })
