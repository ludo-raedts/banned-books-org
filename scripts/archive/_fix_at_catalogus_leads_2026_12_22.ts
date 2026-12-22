#!/usr/bin/env tsx
// One-off (2026-12-22): record errors found while hand-checking the 1774 Catalogus links.
// Every correction was read on the page scan of the Index 1877 (archive.org, printed pages
// 16, 114, 210, 261). Two retitles, author fixes, four same-work book merges (old slugs stay
// as alias rows; bans and register links move). JSON backup before writing, one transaction.
//   npx tsx --env-file=.env.local scripts/archive/_fix_at_catalogus_leads_2026_12_22.ts          # dry-run (read only)
//   … --apply                 persist
//   … --putanismo             spell the title as the 1774 Catalogus does (Index scan: "puttanismo")
//   … --fix-contrat-year      VA ban of the Social Contract: 1762 → 1766 (decree of 16 June 1766)
//   … --fix-carlo             same OCR error on the neighbouring author "Carlo de' Fagri"
import { readFileSync, writeFileSync } from 'node:fs'
import type { Client } from 'pg'
import { newPgClient } from '../../src/lib/wikipedia/importer'
import { slugify } from '../../src/lib/imports/slugify'
import { isApply, hasFlag } from '../lib/cli'

const APPLY = isApply()
const ANONYMOUS = 33
const INDEX_1877_SOURCE = 13482
const MATCHES = 'data/at-catalogus-1774/matches-2026-12-22.json'
const BACKUP = 'data/at-catalogus-leads-backup-2026-12-22.json'

const putanismo = hasFlag('putanismo') ? 'putanismo' : 'puttanismo'
const RETITLES = [
  {
    id: 31702,
    from: 'il-puritanismo-romano-ovvero-conclave-generale-delle-puttane-della-corte-una',
    slug: `il-${putanismo}-romano-ovvero-conclave-generale-delle-puttane-della-corte-una`,
    title: `Il ${putanismo} romano, ovvero conclave generale delle puttane della corte. Una cum opusculo inscripto: Dialogo tra Pasquino e Marforio sopra l'istesso soggetto`,
  },
  {
    id: 31067,
    from: 'locorum-atque-sermonum-tum-novorum-tum-selectorum-atque-memorabilium-centuriae',
    slug: 'jocorum-atque-seriorum-tum-novorum-tum-selectorum-atque-memorabilium-centuriae',
    title: 'Jocorum, atque seriorum tum novorum, tum selectorum, atque memorabilium centuriae aliquot',
  },
]

const AUTHOR_RENAMES = [
  { id: 24321, from: 'hoxonat-fagri', name: 'Honoré Fabri' },
  { id: 23001, from: 'richard-asperlin', name: 'Richard Arsdekin' },
  ...(hasFlag('fix-carlo') ? [{ id: 24322, from: 'carlo-de-fagri', name: "Carlo de' Fabri" }] : []),
]

// keep ← drop. `fold`: a ban of the dropped row that records the same event as one the keeper
// already has, under another year or scope. `take`: keeper columns overwritten from the dropped row.
const MERGES: { keep: number; drop: number; fold?: { from: number; into: number }; native?: string; take?: string[] }[] = [
  { keep: 604, drop: 6236, fold: { from: 4743, into: 659 }, native: 'Du contrat social' },
  {
    keep: 921, drop: 16416, fold: { from: 29095, into: 1024 }, native: 'Dictionnaire philosophique',
    // #921 carries a Candide edition: its blurb, ISBN and Open Library work are all Candide.
    take: ['description_book', 'description_source_url', 'description_source_type', 'isbn13', 'openlibrary_work_id', 'cover_url'],
  },
  { keep: 577, drop: 11933 },
  { keep: 16418, drop: 28467 },
]

const FILL_IF_NULL = ['isbn13', 'original_language', 'first_published_year', 'description_book', 'description_ban',
  'openlibrary_work_id', 'cover_url', 'gutenberg_id', 'censorship_context', 'inclusion_rationale', 'extended_context']

const counts: Record<string, number> = {}
let pg: Client

/** Count the rows a step touches; with --apply run it and insist on the same number. */
async function step(label: string, countSql: string, writeSql: string, countArgs: unknown[], writeArgs = countArgs) {
  const n = Number((await pg.query(countSql, countArgs)).rows[0].n)
  counts[label] = (counts[label] ?? 0) + n
  if (!APPLY) return
  const r = await pg.query(writeSql, writeArgs)
  if (r.rowCount !== n) throw new Error(`${label}: expected ${n} rows, touched ${r.rowCount}`)
}

const rows = async (sql: string, args: unknown[]) => (await pg.query(sql, args)).rows
const one = async (sql: string, args: unknown[]) => (await rows(sql, args))[0]

async function slugFree(table: 'books' | 'authors', slug: string) {
  const alias = table === 'books' ? 'book_slug_aliases' : 'author_slug_aliases'
  const hit = await one(`select 1 from ${table} where slug = $1 union all select 1 from ${alias} where slug = $1`, [slug])
  if (hit) throw new Error(`slug already taken: ${slug}`)
}

const bookAlias = (slug: string, bookId: number) => step(
  'book_slug_aliases inserted',
  `select 1 - count(*) n from book_slug_aliases where slug = $1`,
  `insert into book_slug_aliases (slug, book_id, source) values ($1, $2, 'legacy_slug') on conflict do nothing`,
  [slug], [slug, bookId],
)
const authorAlias = (slug: string, authorId: number) => step(
  'author_slug_aliases inserted',
  `select 1 - count(*) n from author_slug_aliases where slug = $1`,
  `insert into author_slug_aliases (slug, author_id, source) values ($1, $2, 'merge') on conflict do nothing`,
  [slug], [slug, authorId],
)

async function snapshot() {
  const bookIds = [...RETITLES.map((r) => r.id), 29853, 28533, ...MERGES.flatMap((m) => [m.keep, m.drop])]
  const authorIds = [...AUTHOR_RENAMES.map((a) => a.id), 26170]
  const q = async (sql: string, ids: number[]) => rows(sql, [ids])
  return {
    books: await q(`select * from books where id = any($1)`, bookIds),
    book_authors: await q(`select * from book_authors where book_id = any($1)`, bookIds),
    authors: await q(`select * from authors where id = any($1)`, authorIds),
    bans: await q(`select * from bans where book_id = any($1)`, bookIds),
    ban_source_links: await q(`select l.* from ban_source_links l join bans b on b.id = l.ban_id where b.book_id = any($1)`, bookIds),
    ban_reason_links: await q(`select l.* from ban_reason_links l join bans b on b.id = l.ban_id where b.book_id = any($1)`, bookIds),
    register_entries: await q(`select id, matched_book_id from register_entries where matched_book_id = any($1)`, bookIds),
  }
}

async function retitle() {
  for (const r of RETITLES) {
    const b = await one(`select slug, title from books where id = $1`, [r.id])
    if (b?.title === r.title) { console.log(`= #${r.id} already retitled`); continue }
    if (b?.slug !== r.from) throw new Error(`#${r.id}: expected slug ${r.from}, found ${b?.slug}`)
    await slugFree('books', r.slug)
    console.log(`~ #${r.id} "${b.title.slice(0, 60)}…" → "${r.title.slice(0, 60)}…"\n    ${r.from}\n  → ${r.slug}`)
    await step('books retitled', `select count(*) n from books where id = $1`,
      `update books set title = $2, slug = $3 where id = $1`, [r.id], [r.id, r.title, r.slug])
    await bookAlias(r.from, r.id)
  }
}

async function fixAuthors() {
  for (const a of AUTHOR_RENAMES) {
    const cur = await one(`select slug, display_name from authors where id = $1`, [a.id])
    if (cur?.display_name === a.name) { console.log(`= author #${a.id} already fixed`); continue }
    if (cur?.slug !== a.from) throw new Error(`author #${a.id}: expected ${a.from}, found ${cur?.slug}`)
    const slug = slugify(a.name)
    await slugFree('authors', slug)
    console.log(`~ author #${a.id} "${cur.display_name}" → "${a.name}" (${a.from} → ${slug})`)
    await step('authors renamed', `select count(*) n from authors where id = $1`,
      `update authors set display_name = $2, slug = $3 where id = $1`, [a.id], [a.id, a.name, slug])
    await authorAlias(a.from, a.id)
  }
  // "Purvey, seu Purvejus Ioan." is its own first-class entry, printed just above the anonymous satire.
  const purvey = await one(`select slug from authors where id = 26170`, [])
  if (!purvey) { console.log('= Joan Purvey already removed'); return }
  const others = await one(`select count(*) n from book_authors where author_id = 26170 and book_id <> 31702`, [])
  if (Number(others.n)) throw new Error('Joan Purvey has other books')
  console.log('~ #31702: author Joan Purvey → Anonymous; remove the now empty author row')
  await step('book_authors re-pointed', `select count(*) n from book_authors where author_id = 26170`,
    `update book_authors set author_id = ${ANONYMOUS} where author_id = 26170`, [])
  await step('authors deleted', `select count(*) n from authors where id = 26170`, `delete from authors where id = 26170`, [])
  await authorAlias(purvey.slug, ANONYMOUS)
}

async function foldBan(from: number, into: number) {
  const b = await one(`select year_ended from bans where id = $1`, [from])
  console.log(`  ban #${from} folded into #${into} (same event)`)
  await step('ban_source_links copied',
    `select count(*) n from ban_source_links s where ban_id = $1 and not exists (select 1 from ban_source_links t where t.ban_id = $2 and t.source_id = s.source_id)`,
    `insert into ban_source_links (ban_id, source_id, locator) select $2, source_id, locator from ban_source_links where ban_id = $1 on conflict do nothing`,
    [from, into])
  await step('ban_reason_links copied',
    `select count(*) n from ban_reason_links s where ban_id = $1 and not exists (select 1 from ban_reason_links t where t.ban_id = $2 and t.reason_id = s.reason_id)`,
    `insert into ban_reason_links (ban_id, reason_id, basis) select $2, reason_id, basis from ban_reason_links where ban_id = $1 on conflict do nothing`,
    [from, into])
  if (b.year_ended != null) {
    await step('bans end year filled', `select count(*) n from bans where id = $1 and year_ended is null`,
      `update bans set year_ended = $2 where id = $1 and year_ended is null`, [into], [into, b.year_ended])
  }
  await step('bans deleted (folded)', `select count(*) n from bans where id = $1`, `delete from bans where id = $1`, [from])
}

async function merge(m: (typeof MERGES)[number]) {
  const keep = await one(`select * from books where id = $1`, [m.keep])
  const drop = await one(`select * from books where id = $1`, [m.drop])
  if (!keep) throw new Error(`keeper #${m.keep} missing`)
  if (!drop) { console.log(`= #${m.drop} already merged`); return }
  console.log(`> ${drop.slug} (#${m.drop}) → ${keep.slug} (#${m.keep})`)

  const set: Record<string, unknown> = {}
  for (const f of FILL_IF_NULL) if (keep[f] == null && drop[f] != null) set[f] = drop[f]
  for (const f of m.take ?? []) set[f] = drop[f]
  if (m.native) set.title_native = m.native

  if (m.fold) await foldBan(m.fold.from, m.fold.into)
  const skip = m.fold?.from ?? 0
  await step('bans moved', `select count(*) n from bans where book_id = $1 and id <> $2`,
    `update bans set book_id = $3 where book_id = $1 and id <> $2`, [m.drop, skip], [m.drop, skip, m.keep])
  await step('register_entries moved', `select count(*) n from register_entries where matched_book_id = $1`,
    `update register_entries set matched_book_id = $2 where matched_book_id = $1`, [m.drop], [m.drop, m.keep])
  await step('book_slug_aliases re-pointed', `select count(*) n from book_slug_aliases where book_id = $1`,
    `update book_slug_aliases set book_id = $2 where book_id = $1`, [m.drop], [m.drop, m.keep])
  await step('books deleted', `select count(*) n from books where id = $1`, `delete from books where id = $1`, [m.drop])
  await bookAlias(drop.slug, m.keep)

  // After the delete: isbn13 is unique.
  const cols = Object.keys(set)
  if (cols.length) {
    console.log(`  keeper columns set: ${cols.join(', ')}`)
    await step('books keeper updated', `select count(*) n from books where id = $1`,
      `update books set ${cols.map((c, i) => `${c} = $${i + 2}`).join(', ')} where id = $1`, [m.keep], [m.keep, ...cols.map((c) => set[c])])
  }
}

async function fixContratYear() {
  console.log('~ ban #659 (VA, Social Contract): 1762 → 1766, cite Index 1877')
  await step('bans redated', `select count(*) n from bans where id = 659 and year_started = 1762`,
    `update bans set year_started = 1766, description = 'Prohibited by a decree of 1766, as recorded in the Index Librorum Prohibitorum (Rome, 1877 edition).' where id = 659 and year_started = 1762`, [])
  await step('ban_source_links added (Index 1877)', `select 1 - count(*) n from ban_source_links where ban_id = 659 and source_id = ${INDEX_1877_SOURCE}`,
    `insert into ban_source_links (ban_id, source_id) values (659, ${INDEX_1877_SOURCE}) on conflict do nothing`, [])
}

async function main() {
  pg = newPgClient()
  await pg.connect()
  console.log(APPLY ? 'APPLY' : 'DRY-RUN (read only)')
  await pg.query(APPLY ? 'begin' : 'begin read only')
  try {
    const before = await snapshot()
    if (APPLY) writeFileSync(BACKUP, JSON.stringify(before, null, 1))
    await retitle()
    await fixAuthors()
    for (const m of MERGES) await merge(m)
    if (hasFlag('fix-contrat-year')) await fixContratYear()
    await pg.query(APPLY ? 'commit' : 'rollback')
  } catch (e) {
    await pg.query('rollback')
    throw e
  } finally {
    await pg.end()
  }
  console.log('\nRows:')
  for (const [k, v] of Object.entries(counts)) console.log(`  ${String(v).padStart(3)}  ${k}`)

  // The 1774 link importer resolves books by slug.
  let matches = readFileSync(MATCHES, 'utf8')
  let replaced = 0
  for (const r of RETITLES) {
    const hits = matches.split(`"${r.from}"`).length - 1
    replaced += hits
    matches = matches.split(`"${r.from}"`).join(`"${r.slug}"`)
  }
  console.log(`  ${String(replaced).padStart(3)}  slugs to update in ${MATCHES}`)
  if (APPLY && replaced) writeFileSync(MATCHES, matches)
}

main().catch((e) => { console.error(e.message ?? e); process.exit(1) })
