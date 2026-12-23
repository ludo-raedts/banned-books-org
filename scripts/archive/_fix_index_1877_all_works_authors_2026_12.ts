#!/usr/bin/env tsx
// One-off (2026-12-23): "All works" records from the Index 1877 import (source 13482) under
// the wrong author. Each one read on the scan, except nothing here rests on the OCR alone.
// Review version: data/index-1877-all-works-authors-2026-12-23.md.
//   rename: the author record only holds the wrong name → rename it, retitle the "All works" book.
//   move:   the author record also holds genuine books → new author for the one "All works" book.
//   split:  #31164 Pierre du Moulin carries the ban on an earlier Petrus Molinaeus.
//   merge:  Gerardus Hyperius and Andreas Hyperius are one man, listed twice.
//   delete: Caspar Ziegler "All works" has no entry in the Index.
// An old slug is kept as an alias unless it names a different real person.
// JSON backup before writing, one transaction, every record must still look as reviewed.
// NOT APPLIED (dry-run only, 2026-12-23).
//   npx tsx --env-file=.env.local scripts/archive/_fix_index_1877_all_works_authors_2026_12.ts   # dry-run (read only)
//   … --apply                                                                                     # persist
// After --apply: refresh_all_materialized_views(), scripts/audit-integrity.ts, bust the printed pages.
import { existsSync, writeFileSync } from 'node:fs'
import { slugify } from '../../src/lib/imports/slugify'
import { newPgClient } from '../../src/lib/wikipedia/importer'
import { isApply } from '../lib/cli'

const APPLY = isApply()
const BACKUP = 'data/index-1877-all-works-authors-backup-2026-12-23.json'
const SOURCE = 13482
const SUFFIX = ' — All works'
const BIO_FIELDS = ['bio', 'bio_source_url', 'bio_source_type', 'birth_year', 'death_year', 'birth_country', 'photo_url']

type Fix = { book: number; ban: number; author: number; from: string; to: string; alias?: false }

// `alias: false` = the old slug names someone else, so it must not redirect to the new name.
const RENAMES: Fix[] = [
  { book: 28641, ban: 50104, author: 23108, from: 'Ros. Baronius', to: 'Robert Baron' }, // p.23
  { book: 28687, ban: 50150, author: 23154, from: 'Bartholdus Besoldus', to: 'Balthasar Bebel' }, // p.26
  { book: 28923, ban: 50386, author: 23391, from: 'Hugo de Brouwer', to: 'Hugh Broughton' }, // p.41
  { book: 29037, ban: 50500, author: 23505, from: 'Dominicus Caramuel', to: 'Iulius Dominicus Caramanius' }, // p.49
  { book: 29130, ban: 50593, author: 23598, from: 'Bartu. Causse, seu Caussagus', to: 'Bartholomaeus Causse' }, // p.57
  { book: 29151, ban: 50614, author: 23619, from: 'Antonio Rodolfo Cavalieri', to: 'Antoine-Rodolphe Chevallier' }, // p.59
  { book: 29218, ban: 50681, author: 23686, from: 'Claudus Taurinensis', to: 'Claudius of Turin' }, // p.64
  { book: 29628, ban: 51092, author: 24096, from: 'De = ah ciusdem', to: 'Marco Antonio de Dominis' }, // p.96
  { book: 30025, ban: 51491, author: 24493, from: 'Nicolaus Gallaeus', to: 'Nicolas des Gallars' }, // p.126
  { book: 30468, ban: 51935, author: 24936, from: 'Ignatius Philotheus Tripolitanus', to: 'Irenaeus Philotheus Tripolitanus' }, // p.161
  { book: 30528, ban: 51995, author: 24996, from: 'Charles de Joinville', to: 'Charles de Jonvillers' }, // p.165
  { book: 30546, ban: 52013, author: 25014, from: 'Julius Caesar', to: 'Giulio Cesare Pascali', alias: false }, // p.167
  { book: 30641, ban: 52108, author: 25109, from: 'Nicolaus Lambert', to: 'John Lambert' }, // p.174
  { book: 30983, ban: 52450, author: 25451, from: 'Marcus EpuÒÙesinus', to: 'Marcus Ephesinus' }, // p.203
  { book: 31092, ban: 52559, author: 25560, from: "Menandrino de' Marsi", to: 'Marsilius of Padua' }, // p.213
  { book: 31217, ban: 52685, author: 25685, from: 'Mortis Martin', to: 'Martin Morlin' }, // p.222
  { book: 31243, ban: 52711, author: 25711, from: 'Johannes Musaeus', to: 'Iohannes Muchkius', alias: false }, // p.224
  { book: 31289, ban: 52757, author: 25757, from: 'Franciscus Bassanen', to: 'Francesco Negri' }, // p.227
  { book: 31395, ban: 52863, author: 25862, from: 'Johann Oswald', to: 'Johann Adam Osiander' }, // p.238
  { book: 31482, ban: 52950, author: 25950, from: 'Leonardus Rubeaquensis', to: 'Leonardus Pellicanus' }, // p.245
  { book: 31575, ban: 53043, author: 26043, from: 'Philipp Pinckheimer', to: 'Willibald Pirckheimer' }, // p.253
  { book: 31944, ban: 53412, author: 26412, from: 'RoccaBella Tom', to: 'Thomas Roccabella' }, // p.280
  { book: 32599, ban: 54067, author: 27067, from: 'Nicolaus Anglus', to: 'Nicholas Udall' }, // p.329
]
// The old author stays (it has genuine books); neither old slug is aliased.
const MOVES: Fix[] = [
  { book: 31187, ban: 52655, author: 25655, from: 'Arnold Montanus', to: 'Arnoldus Montanerius' }, // p.221
  { book: 31666, ban: 53134, author: 22990, from: 'Antoine Arnauld', to: 'Antonius Probus' }, // p.259
  { book: 32059, ban: 53527, author: 26527, from: 'Richard Simon', to: 'Richard Sampson' }, // p.288
]
// p.219 prints two entries: "Molinaeus Petr. 1. Cl. Ind. Trid." and Du Moulin's Opera omnia (1624, 1757).
const SPLIT = { book: 31164, ban: 52631, keepBan: 52632, author: 25632, to: 'Petrus Molinaeus' }
// p.130 "Gerardus Andr. Hyperius", p.156 "Hyperius Andr., qui et Andr. Gerardus".
const MERGE = { book: 30071, ban: 51537, author: 24539, keepBook: 30425, keepBan: 51892, keepAuthor: 24893 }
// p.349: the "App. Ind. Trid." belongs to the brace Zanchius / Zander / Zangerus.
const DELETE = { book: 32877, ban: 54345, author: 27343 }

type Op = { label: string; sql: string; args: () => unknown[]; rows: number; returning?: (id: number) => void }

async function main() {
  const pg = newPgClient()
  await pg.connect()
  await pg.query(APPLY ? 'begin' : 'begin read only')
  const rows = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const count = async (sql: string, args: unknown[] = []) => (await rows(sql, args)).length

  try {
    const single = [...RENAMES, ...MOVES]
    const bookIds = [...single.map((f) => f.book), SPLIT.book, MERGE.book, MERGE.keepBook, DELETE.book]
    const authorIds = [...single.map((f) => f.author), SPLIT.author, MERGE.author, MERGE.keepAuthor, DELETE.author]

    const books = await rows(`select id, slug, title, is_blanket_works, inclusion_rationale, warning_level from books where id = any($1)`, [bookIds])
    const bans = await rows(`select * from bans where book_id = any($1)`, [bookIds])
    const banIds = bans.map((b) => b.id)
    const authors = await rows(`select * from authors where id = any($1)`, [authorIds])
    const bookAuthors = await rows(`select * from book_authors where book_id = any($1) or author_id = any($2)`, [bookIds, authorIds])
    const sourced = new Set((await rows(`select ban_id from ban_source_links where source_id = $1 and ban_id = any($2)`, [SOURCE, banIds])).map((r) => Number(r.ban_id)))

    const problems: string[] = []
    const check = (ok: boolean, what: string) => { if (!ok) problems.push(what) }
    const book = (id: number) => books.find((b) => Number(b.id) === id)
    const author = (id: number) => authors.find((a) => Number(a.id) === id)
    const bansOf = (id: number) => bans.filter((b) => Number(b.book_id) === id).map((b) => Number(b.id)).sort()
    const authorsOf = (id: number) => bookAuthors.filter((a) => Number(a.book_id) === id).map((a) => Number(a.author_id))
    const booksOf = (id: number) => bookAuthors.filter((a) => Number(a.author_id) === id).map((a) => Number(a.book_id))

    const asReviewed = (bookId: number, authorId: number, banList: number[]) => {
      const b = book(bookId)
      check(!!b && b.is_blanket_works, `#${bookId} gone or no longer an All-works record`)
      check(authorsOf(bookId).join() === String(authorId), `#${bookId} authors changed`)
      check(bansOf(bookId).join() === [...banList].sort().join(), `#${bookId} bans changed`)
      for (const id of banList) check(sourced.has(id), `ban ${id} not linked to source ${SOURCE}`)
    }
    for (const f of single) {
      asReviewed(f.book, f.author, [f.ban])
      check(author(f.author)?.display_name === f.from, `author ${f.author} is no longer "${f.from}"`)
      check(book(f.book)?.title === f.from + SUFFIX, `#${f.book} title changed`)
    }
    for (const f of RENAMES) for (const col of BIO_FIELDS) check(author(f.author)?.[col] == null, `author ${f.author} now has ${col} of the old name`)
    asReviewed(SPLIT.book, SPLIT.author, [SPLIT.ban, SPLIT.keepBan])
    asReviewed(MERGE.book, MERGE.author, [MERGE.ban])
    asReviewed(MERGE.keepBook, MERGE.keepAuthor, [MERGE.keepBan])
    check(booksOf(MERGE.author).join() === String(MERGE.book), 'the merged Hyperius author has other books')
    asReviewed(DELETE.book, DELETE.author, [DELETE.ban])
    check(booksOf(DELETE.author).length > 1, 'Caspar Ziegler would be left without books')

    // Slugs: free in both the table and its alias table.
    const newAuthorNames = [...RENAMES, ...MOVES].map((f) => f.to).concat(SPLIT.to)
    for (const name of newAuthorNames) {
      const s = slugify(name), bs = slugify(name + SUFFIX)
      check((await count(`select 1 from authors where slug = $1 union all select 1 from author_slug_aliases where slug = $1`, [s])) === 0, `author slug ${s} is taken`)
      check((await count(`select 1 from books where slug = $1 union all select 1 from book_slug_aliases where slug = $1`, [bs])) === 0, `book slug ${bs} is taken`)
    }

    // Rows that would be cascaded or orphaned silently by a delete.
    const refsTo = async (table: string, id: number, handled: string[]) => {
      const fks = await rows(
        `select c.conrelid::regclass::text t, a.attname col from pg_constraint c
           join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
          where c.contype = 'f' and c.confrelid = $1::regclass`, [table])
      for (const r of fks.filter((r) => !handled.includes(r.t))) {
        const n = await count(`select 1 from ${r.t} where ${r.col} = $1`, [id])
        check(n === 0, `${table} ${id} has ${n} rows in ${r.t}.${r.col}`)
      }
    }
    await refsTo('books', MERGE.book, ['bans', 'book_authors', 'book_slug_aliases'])
    await refsTo('books', DELETE.book, ['bans', 'book_authors'])
    await refsTo('authors', MERGE.author, ['book_authors', 'author_slug_aliases'])
    for (const ban of [MERGE.ban, DELETE.ban]) await refsTo('bans', ban, ['ban_source_links', 'ban_reason_links'])

    if (problems.length) throw new Error(`${problems.length} mismatches:\n  ${problems.join('\n  ')}`)

    const ops: Op[] = []
    const slugChanges: string[] = []
    const add = (label: string, sql: string, args: unknown[] | (() => unknown[]), n = 1, returning?: (id: number) => void) => {
      if (n > 0) ops.push({ label, sql, args: typeof args === 'function' ? args : () => args, rows: n, returning })
    }
    const retitle = (f: Fix, keepOld: boolean) => {
      const title = f.to + SUFFIX, slug = slugify(title), old = book(f.book)!.slug
      add('books retitled', `update books set title = $2, slug = $3 where id = $1`, [f.book, title, slug])
      if (keepOld) add('book_slug_aliases inserted', `insert into book_slug_aliases (slug, book_id, source) values ($1, $2, 'legacy_slug')`, [old, f.book])
      slugChanges.push(`/books/${old}`, `/books/${slug}`)
    }

    for (const f of RENAMES) {
      const slug = slugify(f.to), old = author(f.author)!.slug
      add('authors renamed', `update authors set display_name = $2, slug = $3 where id = $1`, [f.author, f.to, slug])
      if (f.alias !== false) add('author_slug_aliases inserted', `insert into author_slug_aliases (slug, author_id, source) values ($1, $2, 'merge')`, [old, f.author])
      retitle(f, f.alias !== false)
      slugChanges.push(`/authors/${old}`, `/authors/${slug}`)
      for (const b of booksOf(f.author)) if (b !== f.book) slugChanges.push(`/books/${(await rows(`select slug from books where id = $1`, [b]))[0].slug}`)
    }

    for (const f of MOVES) {
      let id = 0
      add('authors created', `insert into authors (slug, display_name) values ($1, $2) returning id`, [slugify(f.to), f.to], 1, (x) => { id = x })
      add('book_authors re-pointed', `update book_authors set author_id = $3 where book_id = $1 and author_id = $2`, () => [f.book, f.author, id])
      retitle(f, false)
      slugChanges.push(`/authors/${author(f.author)!.slug}`, `/authors/${slugify(f.to)}`)
    }

    {
      let authorId = 0, bookId = 0
      const src = book(SPLIT.book)!
      const title = SPLIT.to + SUFFIX
      add('authors created', `insert into authors (slug, display_name) values ($1, $2) returning id`, [slugify(SPLIT.to), SPLIT.to], 1, (x) => { authorId = x })
      add('books created', `insert into books (title, slug, inclusion_rationale, warning_level, is_blanket_works) values ($1, $2, $3, $4, true) returning id`,
        [title, slugify(title), src.inclusion_rationale, src.warning_level], 1, (x) => { bookId = x })
      add('book_authors inserted', `insert into book_authors (book_id, author_id) values ($1, $2)`, () => [bookId, authorId])
      add('bans moved', `update bans set book_id = $2 where id = $1`, () => [SPLIT.ban, bookId])
      slugChanges.push(`/books/${src.slug}`, `/books/${slugify(title)}`, `/authors/${author(SPLIT.author)!.slug}`, `/authors/${slugify(SPLIT.to)}`)
    }

    const dropBan = async (ban: number, what: string) => {
      add('ban_reason_links deleted', `delete from ban_reason_links where ban_id = $1`, [ban], await count(`select 1 from ban_reason_links where ban_id = $1`, [ban]))
      add('ban_source_links deleted', `delete from ban_source_links where ban_id = $1`, [ban], await count(`select 1 from ban_source_links where ban_id = $1`, [ban]))
      add(`bans deleted (${what})`, `delete from bans where id = $1`, [ban])
    }

    {
      const dup = book(MERGE.book)!, keep = book(MERGE.keepBook)!
      const old = author(MERGE.author)!.slug
      await dropBan(MERGE.ban, 'duplicate')
      add('book_slug_aliases re-pointed', `update book_slug_aliases set book_id = $2 where book_id = $1`, [MERGE.book, MERGE.keepBook],
        await count(`select 1 from book_slug_aliases where book_id = $1`, [MERGE.book]))
      add('book_authors deleted', `delete from book_authors where book_id = $1`, [MERGE.book])
      add('books deleted (duplicate)', `delete from books where id = $1`, [MERGE.book])
      add('book_slug_aliases inserted', `insert into book_slug_aliases (slug, book_id, source) values ($1, $2, 'legacy_slug')`, [dup.slug, MERGE.keepBook])
      add('author_slug_aliases re-pointed', `update author_slug_aliases set author_id = $2 where author_id = $1`, [MERGE.author, MERGE.keepAuthor],
        await count(`select 1 from author_slug_aliases where author_id = $1`, [MERGE.author]))
      add('authors deleted (merged)', `delete from authors where id = $1`, [MERGE.author])
      add('author_slug_aliases inserted', `insert into author_slug_aliases (slug, author_id, source) values ($1, $2, 'merge')`, [old, MERGE.keepAuthor])
      slugChanges.push(`/books/${dup.slug}`, `/books/${keep.slug}`, `/authors/${old}`, `/authors/${author(MERGE.keepAuthor)!.slug}`)
    }

    {
      await dropBan(DELETE.ban, 'no such entry')
      add('book_authors deleted', `delete from book_authors where book_id = $1`, [DELETE.book])
      add('books deleted (no such entry)', `delete from books where id = $1`, [DELETE.book])
      slugChanges.push(`/books/${book(DELETE.book)!.slug}`, `/authors/${author(DELETE.author)!.slug}`)
    }

    const counts = new Map<string, number>()
    for (const op of ops) counts.set(op.label, (counts.get(op.label) ?? 0) + op.rows)
    console.log(APPLY ? 'APPLY' : 'DRY-RUN (read only)')
    for (const [label, n] of counts) console.log(`  ${String(n).padStart(4)}  ${label}`)
    const totals = (await rows(`select (select count(*) from books)::int books, (select count(*) from bans)::int bans,
      (select count(*) from authors)::int authors, (select count(*) from author_slug_aliases)::int author_aliases,
      (select count(*) from book_slug_aliases)::int book_aliases`))[0]
    console.log(`now: ${Object.entries(totals).map(([k, v]) => `${k} ${v}`).join(', ')}`)
    console.log(`pages to bust:\n  ${[...new Set([...slugChanges, '/countries/va'])].join('\n  ')}`)

    if (!APPLY) {
      // Parse-check every statement against the live schema without executing it.
      for (const [i, sql] of [...new Set(ops.map((o) => o.sql))].entries()) {
        await pg.query(`prepare dry_${i} as ${sql}`)
        await pg.query(`deallocate dry_${i}`)
      }
      await pg.query('rollback')
      console.log('\nDry-run: nothing written. Add --apply to persist.')
      return
    }

    if (existsSync(BACKUP)) throw new Error(`${BACKUP} exists — was this applied already?`)
    const backup = {
      books: (await rows(`select to_jsonb(b) - 'embedding' as b from books b where id = any($1)`, [bookIds])).map((r) => r.b),
      authors, bans, book_authors: bookAuthors,
      ban_source_links: await rows(`select * from ban_source_links where ban_id = any($1)`, [banIds]),
      ban_reason_links: await rows(`select * from ban_reason_links where ban_id = any($1)`, [banIds]),
      book_slug_aliases: await rows(`select * from book_slug_aliases where book_id = any($1)`, [bookIds]),
      author_slug_aliases: await rows(`select * from author_slug_aliases where author_id = any($1)`, [authorIds]),
      created: [] as { label: string; id: number }[],
    }
    writeFileSync(BACKUP, JSON.stringify(backup, null, 1))

    for (const op of ops) {
      const res = await pg.query(op.sql, op.args())
      if (res.rowCount !== op.rows) throw new Error(`${op.label}: expected ${op.rows} row(s), got ${res.rowCount} — rolling back`)
      if (op.returning) {
        const id = Number(res.rows[0].id)
        op.returning(id)
        backup.created.push({ label: op.label, id })
      }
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
