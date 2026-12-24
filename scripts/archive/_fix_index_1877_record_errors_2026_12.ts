#!/usr/bin/env tsx
// One-off (2026-12-24): record errors in the Index 1877 import met while adding the missing authors,
// each read on the scan. Review version: data/index-1877-record-errors-2026-12-24.md.
// JSON backup before writing, one transaction, every touched record must still look as reviewed.
//   npx tsx --env-file=.env.local scripts/archive/_fix_index_1877_record_errors_2026_12.ts   # dry-run (read only)
//   … --apply                                                                                 # persist
// After --apply: refresh_all_materialized_views(), scripts/audit-integrity.ts, bust the printed pages.
import { existsSync, writeFileSync } from 'node:fs'
import { slugify } from '../../src/lib/imports/slugify'
import { newPgClient } from '../../src/lib/wikipedia/importer'
import { isApply } from '../lib/cli'

const APPLY = isApply()
const BACKUP = 'data/index-1877-record-errors-backup-2026-12-24.json'
const SOURCE = 13482
const WIKIPEDIA = 987
const SUFFIX = ' — All works'
const INCLUSION =
  'Listed in the Index Librorum Prohibitorum (Rome, 1877 edition, complete to 1876), the Catholic Church’s ' +
  'official catalogue of books Catholics were forbidden to read, print or keep. The Index was abolished in 1966.'
const TRID = 'Listed in the Tridentine Index (1564); still listed in the 1877 edition of the Index Librorum Prohibitorum.'
const CLEMENT = 'Listed in the Index of Clement VIII (1596); still listed in the 1877 edition of the Index Librorum Prohibitorum.'
const decree = (year: number) => `Prohibited by a decree of ${year}, as recorded in the Index Librorum Prohibitorum (Rome, 1877 edition).`
const describe = (year: number) => (year === 1564 ? TRID : year === 1596 ? CLEMENT : decree(year))

// Stored year differs from the page. `swap`: the only source was the Wikipedia list, which the page contradicts.
const REDATE = [
  { ban: 53615, book: 32147, from: 1596, to: 1564 }, // p.296 "Schroteisen Luc. Rubeaquen. 1. Cl. Ind. Trid."
  { ban: 52697, book: 31229, from: 1564, to: 1596 }, // p.223 "Mosellanus Ioan. 1. Cl. App." ("Ind. Trid." is Petrus)
  { ban: 52723, book: 31255, from: 1596, to: 1564 }, // p.225 brace "1. Cl. Ind. Trid."
  { ban: 5137, book: 6592, from: 1649, to: 1709, swap: true }, // p.152 "Et cetera eiusdem opera omnia. Decr. 4. Mart. 1709."
  { ban: 5143, book: 6598, from: 1761, to: 1827, swap: true }, // p.155 "…et cetera eiusdem opera omnia. Decr. 10. Sept. 1827."
]
// p.222 "Opera omnia. 1. Cl. App. Ind. Trid., et Decr. 16. Mart. 1621": only 1621 was stored.
const EARLIER_BAN = { book: 31220, author: 25687, year: 1596 }

// Combined or misread names: the record keeps one person under the right name.
const RENAME = [
  { book: 31255, author: 25723, from: 'Raphael Musaeus; Simon Musaeus; Andreas Musculus; Wolfgang Musculus', to: 'Raphael Musaeus' },
  { book: 31504, author: 25972, from: 'Hieronymus Peristerius; Wolfgang Peristerius', to: 'Hieronymus Peristerius' }, // p.246
  { book: 30273, author: 24741, from: 'Valentin Heiland; Philipp Heilbrunner', to: 'Valentin Heiland' }, // p.145
  // p.333 prints "Vehus Hieron. / Vehus Math."; Hieronymus Vehus was added earlier today.
  { book: 32651, author: 27119, from: 'Hieronymus Venus; Matthaeus Venus', to: 'Matthaeus Vehus' },
  { book: 30034, author: 24502, from: 'Ioannes Ganca(e)us', to: 'Johannes Garcaeus' }, // p.127 "Garcaeus Ioan."
]
// The other persons from the combined records (Wolfgang Musculus already has his own, #31258).
const SPLIT_OFF = [
  { name: 'Simon Musaeus', year: 1564 },
  { name: 'Andreas Musculus', year: 1564 },
  { name: 'Wolfgang Peristerius', year: 1596 },
  { name: 'Philipp Heilbrunner', year: 1596 },
]
// Stored under Cornelius Jansen, but the page names someone else.
const REATTRIBUTE = [
  { book: 30499, from: 24967, to: 'Humilis Romanus' }, // p.164 "Jansenii Augustin. Utrum sit damnandus … Humilis Romanus."
  { book: 30502, from: 24967, to: 'Philippus Jansenius' }, // p.164 "Jansenius Philipp. Vyterste devoiren…"
]
// The person already has an author record; the stray one is removed.
const MOVE = [
  { book: 6661, from: 4820, fromName: 'Afred Loisy', to: 10259, toName: 'Alfred Loisy' },
  { book: 29392, from: 23860, fromName: 'S. Abydenus Corallus (Ulrich Hutten)', to: 24888, toName: 'Ulrich von Hutten' }, // p.77, p.156
]
// The Index lists one man under two names: one record stays.
const MERGE = [
  { keepBook: 30656, keepAuthor: 25124, book: 32551, author: 27019, name: 'Hortensius Tranquillus' }, // p.175, p.326
  { keepBook: 32806, keepAuthor: 27274, book: 28657, author: 23125, name: 'Basilius of Groningen (Wessel Gansfort)' }, // p.24, p.344
]
// p.328 "Tricassus Patric. Mantuan. Chiromantia. — Expositio in Chiromantiam. App. Ind. Trid.": two titles, not all works.
const TRICASSUS = { book: 32573, author: 27041, name: 'Patricius Tricassus', title: 'Chiromantia', second: 'Expositio in Chiromantiam', year: 1596 }
// Older "All works" records without the flag that marks them as author-level bans.
const FLAG = [6525, 6529, 6548, 6553, 6589, 6592, 6598, 6636, 6638, 6644, 6661, 6666, 6671, 6678]

async function main() {
  const pg = newPgClient()
  await pg.connect()
  await pg.query(APPLY ? 'begin' : 'begin read only')
  const rows = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows

  try {
    const problems: string[] = []
    const check = (ok: boolean, what: string) => { if (!ok) problems.push(what) }

    const [ref] = await rows(`select (select id from scopes where slug = 'government') scope, (select id from reasons where slug = 'religious') reason,
      (select count(*) from ban_sources where id in ($1, $2))::int sources`, [SOURCE, WIKIPEDIA])
    check(!!ref.scope && !!ref.reason && ref.sources === 2, 'scope, reason or source row missing')

    const bookIds = [...new Set([...REDATE.map((f) => f.book), EARLIER_BAN.book, ...RENAME.map((f) => f.book),
      ...REATTRIBUTE.map((f) => f.book), ...MOVE.map((f) => f.book), ...MERGE.flatMap((f) => [f.keepBook, f.book]), TRICASSUS.book, ...FLAG])]
    const books = (await rows(`select to_jsonb(b) - 'embedding' as b from books b where id = any($1)`, [bookIds])).map((r) => r.b)
    const bookAuthors = await rows(`select * from book_authors where book_id = any($1)`, [bookIds])
    const deletedAuthors = [...MOVE.map((f) => f.from), ...MERGE.map((f) => f.author)]
    const authorIds = [...new Set([...bookAuthors.map((r) => Number(r.author_id)), ...MOVE.map((f) => f.to), ...MERGE.map((f) => f.keepAuthor), ...deletedAuthors])]
    const authors = await rows(`select * from authors where id = any($1)`, [authorIds])
    const bans = await rows(`select * from bans where book_id = any($1)`, [bookIds])
    const links = await rows(`select * from ban_source_links where ban_id = any($1)`, [bans.map((b) => b.id)])
    const bookAliases = await rows(`select * from book_slug_aliases where book_id = any($1)`, [bookIds])
    const authorAliases = await rows(`select * from author_slug_aliases where author_id = any($1)`, [authorIds])

    const book = (id: number) => books.find((b) => Number(b.id) === id)
    const author = (id: number) => authors.find((a) => Number(a.id) === id)
    const banOf = (bookId: number) => bans.filter((b) => Number(b.book_id) === bookId)
    const authorOf = (bookId: number) => bookAuthors.filter((x) => Number(x.book_id) === bookId).map((x) => Number(x.author_id)).join()
    const isAll = (bookId: number, authorId: number, name: string) => {
      check(!!book(bookId) && book(bookId).title === name + SUFFIX, `#${bookId} is no longer "${name}${SUFFIX}"`)
      check(author(authorId)?.display_name === name, `author ${authorId} is no longer "${name}"`)
      check(authorOf(bookId) === String(authorId), `#${bookId} authors changed`)
    }

    for (const f of REDATE) {
      check(banOf(f.book).length === 1 && Number(banOf(f.book)[0]?.id) === f.ban && banOf(f.book)[0]?.year_started === f.from, `ban ${f.ban} changed`)
      if (f.swap) check(links.filter((l) => Number(l.ban_id) === f.ban).map((l) => Number(l.source_id)).join() === String(WIKIPEDIA), `ban ${f.ban} sources changed`)
    }
    check(banOf(EARLIER_BAN.book).map((b) => b.year_started).join() === '1621' && authorOf(EARLIER_BAN.book) === String(EARLIER_BAN.author), 'Mornay record changed')
    for (const f of RENAME) isAll(f.book, f.author, f.from)
    for (const f of REATTRIBUTE) check(authorOf(f.book) === String(f.from), `#${f.book} authors changed`)
    for (const f of MOVE) {
      isAll(f.book, f.from, f.fromName)
      check(author(f.to)?.display_name === f.toName, `author ${f.to} is no longer "${f.toName}"`)
    }
    for (const f of MERGE) {
      isAll(f.book, f.author, f.name)
      check(authorOf(f.keepBook) === String(f.keepAuthor), `#${f.keepBook} authors changed`)
      const [dup, keep] = [banOf(f.book), banOf(f.keepBook)]
      check(dup.length === 1 && keep.length === 1 && dup[0].year_started === keep[0].year_started && dup[0].action_type === keep[0].action_type,
        `#${f.book} and #${f.keepBook} no longer carry the same single ban`)
    }
    isAll(TRICASSUS.book, TRICASSUS.author, TRICASSUS.name)
    for (const id of FLAG) check(!!book(id) && book(id).title.endsWith(SUFFIX) && !book(id).is_blanket_works, `#${id} is no longer an unflagged All-works record`)

    // Nothing else may hang on a record that goes away, and a renamed or removed author carries no biography.
    const refsTo = async (table: 'books' | 'authors', id: number, handled: string[]) => {
      const fks = await rows(`select c.conrelid::regclass::text t, a.attname col from pg_constraint c
        join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1] where c.contype = 'f' and c.confrelid = $1::regclass`, [table])
      for (const r of fks.filter((r) => !handled.includes(r.t))) {
        const [{ n }] = await rows(`select count(*)::int n from ${r.t} where ${r.col} = $1`, [id])
        check(n === 0, `${table} ${id} has ${n} rows in ${r.t}.${r.col}`)
      }
    }
    for (const f of MERGE) await refsTo('books', f.book, ['bans', 'book_authors', 'book_slug_aliases'])
    for (const id of deletedAuthors) {
      await refsTo('authors', id, ['book_authors', 'author_slug_aliases'])
      const [{ n }] = await rows(`select count(*)::int n from book_authors where author_id = $1`, [id])
      check(n === 1, `author ${id} has ${n} books`)
    }
    for (const id of [...deletedAuthors, ...RENAME.map((f) => f.author)]) {
      for (const col of ['bio', 'birth_year', 'death_year', 'photo_url']) check(author(id)?.[col] == null, `author ${id} now has ${col}`)
    }

    if (problems.length) throw new Error(`${problems.length} mismatches:\n  ${problems.join('\n  ')}`)

    // --- plan ----------------------------------------------------------------
    type BookUpdate = { id: number; title: string; slug: string; blanket: boolean; lang: string | null }
    const updates = new Map<number, BookUpdate>()
    const update = (id: number, change: Partial<BookUpdate>) => {
      const b = book(id)
      updates.set(id, { ...(updates.get(id) ?? { id, title: b.title, slug: b.slug, blanket: b.is_blanket_works, lang: b.original_language }), ...change })
    }
    const retitle = (id: number, title: string, more: Partial<BookUpdate> = {}) => update(id, { title, slug: slugify(title), ...more })
    for (const f of RENAME) retitle(f.book, f.to + SUFFIX)
    for (const f of MOVE) retitle(f.book, f.toName + SUFFIX)
    retitle(TRICASSUS.book, TRICASSUS.title, { blanket: false, lang: 'la' })
    for (const id of FLAG) update(id, { blanket: true })

    const newAuthors = [...SPLIT_OFF.map((f) => f.name), ...REATTRIBUTE.map((f) => f.to)].map((n) => ({ slug: slugify(n), display_name: n }))
    const newBooks = [
      ...SPLIT_OFF.map((f) => ({ slug: slugify(f.name + SUFFIX), title: f.name + SUFFIX, blanket: true, lang: null as string | null, author_slug: slugify(f.name) as string | null, author_id: null as number | null, year: f.year })),
      { slug: slugify(TRICASSUS.second), title: TRICASSUS.second, blanket: false, lang: 'la', author_slug: null, author_id: TRICASSUS.author, year: TRICASSUS.year },
    ]
    const newBans = [
      ...newBooks.map((b) => ({ book_slug: b.slug as string | null, book_id: null as number | null, year: b.year, description: describe(b.year) })),
      { book_slug: null, book_id: EARLIER_BAN.book, year: EARLIER_BAN.year, description: CLEMENT },
    ]
    const redates = REDATE.map((f) => ({ id: f.ban, year: f.to, description: describe(f.to) }))
    const swapped = REDATE.filter((f) => f.swap).map((f) => f.ban)
    const renamedAuthors = RENAME.map((f) => ({ id: f.author, name: f.to, slug: slugify(f.to) }))

    // An old slug keeps working: a renamed row, a removed author, a merged record.
    const newBookAliases = [
      ...[...updates.values()].filter((u) => u.slug !== book(u.id).slug).map((u) => ({ slug: book(u.id).slug, book_id: u.id })),
      ...MERGE.map((f) => ({ slug: book(f.book).slug, book_id: f.keepBook })),
    ]
    const newAuthorAliases = [
      ...renamedAuthors.map((u) => ({ slug: author(u.id).slug, author_id: u.id })),
      ...MOVE.map((f) => ({ slug: author(f.from).slug, author_id: f.to })),
      ...MERGE.map((f) => ({ slug: author(f.author).slug, author_id: f.keepAuthor })),
    ]
    const movedBookAliases = bookAliases.filter((a) => MERGE.some((f) => f.book === Number(a.book_id))).length
    const movedAuthorAliases = authorAliases.filter((a) => deletedAuthors.includes(Number(a.author_id))).length

    // Slugs that are new: unique within the plan and free in table + alias table.
    const bookSlugs = [...newBooks.map((b) => b.slug), ...[...updates.values()].filter((u) => u.slug !== book(u.id).slug).map((u) => u.slug)]
    const authorSlugs = [...newAuthors.map((a) => a.slug), ...renamedAuthors.map((a) => a.slug)]
    for (const [kind, list] of [['author', authorSlugs], ['book', bookSlugs]] as const) {
      list.forEach((s, i) => check(!!s && list.indexOf(s) === i, `${kind} slug "${s}" empty or planned twice`))
      const taken = await rows(`select slug from ${kind}s where slug = any($1) union select slug from ${kind}_slug_aliases where slug = any($1)`, [list])
      for (const t of taken) check(false, `${kind} slug ${t.slug} is taken`)
    }
    if (problems.length) throw new Error(`${problems.length} mismatches:\n  ${problems.join('\n  ')}`)

    // --- statements -----------------------------------------------------------
    const json = JSON.stringify
    const ids = { authors: [] as number[], books: [] as number[], bans: [] as number[] }
    const moves = [...MOVE.map((f) => ({ book_id: f.book, from_id: f.from, to_id: f.to as number | null, to_slug: null as string | null })),
      ...REATTRIBUTE.map((f) => ({ book_id: f.book, from_id: f.from, to_id: null, to_slug: slugify(f.to) }))]
    type Op = { label: string; rows: number; sql: string; args: () => unknown[]; created?: keyof typeof ids }
    const ops: Op[] = [
      { label: 'bans redated', rows: redates.length, args: () => [json(redates)],
        sql: `update bans b set year_started = t.year, description = t.description
              from jsonb_to_recordset($1::jsonb) as t(id bigint, year smallint, description text) where b.id = t.id` },
      { label: 'ban_source_links removed (Wikipedia, Hobbes + Hume)', rows: swapped.length, args: () => [swapped, WIKIPEDIA],
        sql: `delete from ban_source_links where ban_id = any($1::bigint[]) and source_id = $2` },
      { label: 'ban_source_links added (1877, Hobbes + Hume)', rows: swapped.length, args: () => [swapped, SOURCE],
        sql: `insert into ban_source_links (ban_id, source_id) select unnest($1::bigint[]), $2` },
      { label: 'authors inserted', rows: newAuthors.length, created: 'authors', args: () => [json(newAuthors)],
        sql: `insert into authors (slug, display_name) select slug, display_name from jsonb_to_recordset($1::jsonb) as t(slug text, display_name text) returning id` },
      { label: 'authors renamed', rows: renamedAuthors.length, args: () => [json(renamedAuthors)],
        sql: `update authors a set display_name = t.name, slug = t.slug from jsonb_to_recordset($1::jsonb) as t(id bigint, name text, slug text) where a.id = t.id` },
      { label: 'books updated (retitled and/or flagged as All works)', rows: updates.size, args: () => [json([...updates.values()])],
        sql: `update books b set title = t.title, slug = t.slug, is_blanket_works = t.blanket, original_language = t.lang
              from jsonb_to_recordset($1::jsonb) as t(id bigint, title text, slug text, blanket boolean, lang text) where b.id = t.id` },
      { label: 'books inserted', rows: newBooks.length, created: 'books', args: () => [json(newBooks), INCLUSION],
        sql: `insert into books (title, slug, inclusion_rationale, ai_drafted, is_blanket_works, original_language)
              select title, slug, $2, false, blanket, lang from jsonb_to_recordset($1::jsonb) as t(title text, slug text, blanket boolean, lang text) returning id` },
      { label: 'book_authors inserted', rows: newBooks.length, args: () => [json(newBooks)],
        sql: `insert into book_authors (book_id, author_id) select b.id, coalesce(t.author_id, a.id)
              from jsonb_to_recordset($1::jsonb) as t(slug text, author_slug text, author_id bigint)
              join books b on b.slug = t.slug left join authors a on a.slug = t.author_slug` },
      { label: 'book_authors re-pointed', rows: moves.length, args: () => [json(moves)],
        sql: `update book_authors x set author_id = coalesce(t.to_id, (select id from authors where slug = t.to_slug))
              from jsonb_to_recordset($1::jsonb) as t(book_id bigint, from_id bigint, to_id bigint, to_slug text)
              where x.book_id = t.book_id and x.author_id = t.from_id` },
      { label: 'bans inserted', rows: newBans.length, created: 'bans', args: () => [json(newBans), ref.scope],
        sql: `insert into bans (book_id, country_code, scope_id, action_type, status, year_started, description)
              select coalesce(t.book_id, b.id), 'VA', $2, 'banned', 'historical', t.year, t.description
              from jsonb_to_recordset($1::jsonb) as t(book_slug text, book_id bigint, year smallint, description text)
              left join books b on b.slug = t.book_slug returning id` },
      { label: 'ban_source_links inserted', rows: newBans.length, args: () => [ids.bans, SOURCE],
        sql: `insert into ban_source_links (ban_id, source_id) select unnest($1::bigint[]), $2` },
      { label: 'ban_reason_links inserted', rows: newBans.length, args: () => [ids.bans, ref.reason],
        sql: `insert into ban_reason_links (ban_id, reason_id) select unnest($1::bigint[]), $2` },
      { label: 'book_slug_aliases re-pointed', rows: movedBookAliases, args: () => [json(MERGE)],
        sql: `update book_slug_aliases a set book_id = t."keepBook" from jsonb_to_recordset($1::jsonb) as t("keepBook" bigint, book bigint) where a.book_id = t.book` },
      { label: 'author_slug_aliases re-pointed', rows: movedAuthorAliases,
        args: () => [json([...MOVE.map((f) => ({ from_id: f.from, to_id: f.to })), ...MERGE.map((f) => ({ from_id: f.author, to_id: f.keepAuthor }))])],
        sql: `update author_slug_aliases a set author_id = t.to_id from jsonb_to_recordset($1::jsonb) as t(from_id bigint, to_id bigint) where a.author_id = t.from_id` },
      // Cascades take the duplicate's ban, links and book_authors row.
      { label: 'books deleted (duplicates, with their bans)', rows: MERGE.length, args: () => [MERGE.map((f) => f.book)],
        sql: `delete from books where id = any($1::bigint[])` },
      { label: 'authors deleted', rows: deletedAuthors.length, args: () => [deletedAuthors], sql: `delete from authors where id = any($1::bigint[])` },
      { label: 'book_slug_aliases inserted', rows: newBookAliases.length, args: () => [json(newBookAliases)],
        sql: `insert into book_slug_aliases (slug, book_id, source) select slug, book_id, 'legacy_slug' from jsonb_to_recordset($1::jsonb) as t(slug text, book_id bigint)` },
      { label: 'author_slug_aliases inserted', rows: newAuthorAliases.length, args: () => [json(newAuthorAliases)],
        sql: `insert into author_slug_aliases (slug, author_id, source) select slug, author_id, 'merge' from jsonb_to_recordset($1::jsonb) as t(slug text, author_id bigint)` },
    ].filter((op) => op.rows > 0) as Op[]

    console.log(APPLY ? 'APPLY' : 'DRY-RUN (read only)')
    for (const op of ops) console.log(`  ${String(op.rows).padStart(4)}  ${op.label}`)
    const totals = (await rows(`select (select count(*) from books)::int books, (select count(*) from bans)::int bans,
      (select count(*) from authors)::int authors, (select count(*) from bans where country_code = 'VA')::int va_bans,
      (select count(*) from author_slug_aliases)::int author_aliases, (select count(*) from book_slug_aliases)::int book_aliases`))[0]
    console.log(`now: ${Object.entries(totals).map(([k, v]) => `${k} ${v}`).join(', ')}`)
    const pages = [
      '/countries/va', '/countries', '/stats', '/',
      ...bookIds.flatMap((id) => [`/books/${book(id).slug}`, `/books/${updates.get(id)?.slug ?? book(id).slug}`]),
      ...authors.map((a) => `/authors/${a.slug}`),
      ...renamedAuthors.map((a) => `/authors/${a.slug}`),
    ]
    console.log(`pages to bust:\n  ${[...new Set(pages)].join('\n  ')}`)

    if (!APPLY) {
      // Parse-check every statement against the live schema without executing it.
      for (const [i, op] of ops.entries()) {
        await pg.query(`prepare dry_${i} as ${op.sql}`)
        await pg.query(`deallocate dry_${i}`)
      }
      await pg.query('rollback')
      console.log('\nDry-run: nothing written. Add --apply to persist.')
      return
    }

    if (existsSync(BACKUP)) throw new Error(`${BACKUP} exists — was this applied already?`)
    const backup = {
      books, authors, bans, book_authors: bookAuthors, ban_source_links: links,
      ban_reason_links: await rows(`select * from ban_reason_links where ban_id = any($1)`, [bans.map((b) => b.id)]),
      book_slug_aliases: bookAliases, author_slug_aliases: authorAliases, created: ids,
    }
    writeFileSync(BACKUP, JSON.stringify(backup, null, 1))

    for (const op of ops) {
      const res = await pg.query(op.sql, op.args())
      if (res.rowCount !== op.rows) throw new Error(`${op.label}: expected ${op.rows} row(s), got ${res.rowCount} — rolling back`)
      if (op.created) ids[op.created].push(...res.rows.map((r) => Number(r.id)))
    }
    await pg.query('commit')
    writeFileSync(BACKUP, JSON.stringify(backup, null, 1))
    console.log(`\nApplied. Backup: ${BACKUP}`)
  } catch (e) {
    await pg.query('rollback')
    throw e
  } finally {
    await pg.end()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
