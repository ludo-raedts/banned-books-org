#!/usr/bin/env tsx
// One-off (2026-12-23): ban data in the Index 1877 import that the page scan contradicts —
// badly split rows (a neighbour's decree year, author or title), imprint years and OCR digits
// read as the decree year, a Guerrazzi duplicate and a Conring ban filed under Conradus.
// Every value was read on the scan; the list is data/index-1877-split-rows-2026-12-23.json
// (review version: the .md next to it).
// JSON backup before writing, one transaction, every step must touch exactly the planned rows.
// APPLIED 2026-12-23 (backup data/index-1877-split-rows-backup-2026-12-23.json). Do not run again.
//   npx tsx --env-file=.env.local scripts/archive/_fix_index_1877_split_rows_2026_12.ts   # dry-run (read only)
//   … --apply                                                                             # persist
// After --apply: refresh_all_materialized_views(), scripts/audit-integrity.ts, bust the changed pages.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../../src/lib/wikipedia/importer'
import { slugify } from '../../src/lib/imports/slugify'
import { isApply } from '../lib/cli'

const APPLY = isApply()
const INPUT = 'data/index-1877-split-rows-2026-12-23.json'
const BACKUP = 'data/index-1877-split-rows-backup-2026-12-23.json'
const SOURCE_1877 = 13482
// The Guerrazzi duplicate: the 1877 record is merged into the 1938 one, which has the fuller title.
const DUP = { book: 28550, ban: 50013, author: 23018, keepBook: 33103, keepBan: 54734, keepAuthor: 24673, year: 1837 }
// Conring's ban sits on the Conradus record.
const CONRING = { from: 29353, ban: 50817, author: 23821, title: 'Hermann Conring — All works' }

type Input = {
  years: { book_id: number; ban_id: number; from: { year: number; action: string }; to: { year: number; action: string; basis: 'decree' | 'trid' }; page: number }[]
  clem_xi: { book_id: number; ban_id: number; from: { year: number; action: string } }[]
  delete_bans: { book_id: number; ban_id: number; year: number }[]
  titles: { book_id: number; from: string; to: string }[]
  author_renames: { author_id: number; from: string; to: string }[]
  author_moves: { books: number[]; from_id: number; from: string; to: string }[]
  all_works_retitles: { book_id: number; to: string }[]
}
/** `args` is evaluated at apply time so that ids of just-inserted rows resolve. */
type Op = { label: string; sql: string; args: () => unknown[]; rows: number }

const ops: Op[] = []
const add = (label: string, sql: string, args: unknown[] | (() => unknown[]), rows = 1) => {
  if (rows) ops.push({ label, sql, args: typeof args === 'function' ? args : () => args, rows })
}

function slugBase(title: string): string {
  const s = slugify(title)
  if (s.length <= 80) return s
  const cut = s.slice(0, 80)
  return cut.slice(0, cut.lastIndexOf('-') > 40 ? cut.lastIndexOf('-') : 80)
}

/** Same wording as scripts/archive/import-index-1877.ts. */
function describe(year: number, action: string, basis: 'decree' | 'trid'): string {
  const until = action === 'restricted' ? ' until corrected (donec corrigatur)' : ''
  return basis === 'trid'
    ? `Listed in the Tridentine Index (1564)${until}; still listed in the 1877 edition of the Index Librorum Prohibitorum.`
    : `Prohibited${until} by a decree of ${year}, as recorded in the Index Librorum Prohibitorum (Rome, 1877 edition).`
}
const CLEM_XI = 'Listed in an appendix to the Index of Clement XI, as recorded in the Index Librorum Prohibitorum (Rome, 1877 edition).'

async function main() {
  const input: Input = JSON.parse(readFileSync(INPUT, 'utf8'))
  const pg = newPgClient()
  await pg.connect()
  await pg.query(APPLY ? 'begin' : 'begin read only')
  const rows = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const count = async (sql: string, args: unknown[] = []) => Number((await rows(`select count(*) n from (${sql}) x`, args))[0].n)

  try {
    const problems: string[] = []
    const slugChanges: [string, string][] = []
    const changedBooks = new Set<number>()

    // ── load ────────────────────────────────────────────────────────────────
    const banIds = [...input.years, ...input.clem_xi, ...input.delete_bans].map((x) => x.ban_id).concat(DUP.ban, DUP.keepBan, CONRING.ban)
    const bans = new Map((await rows(
      `select id, book_id, country_code, year_started, action_type, scope_id, region, institution from bans where id = any($1)`, [banIds]))
      .map((b) => [Number(b.id), b]))
    const bookIds = [...new Set([
      ...input.years.map((x) => x.book_id), ...input.clem_xi.map((x) => x.book_id), ...input.delete_bans.map((x) => x.book_id),
      ...input.titles.map((x) => x.book_id), ...input.author_moves.flatMap((x) => x.books), ...input.all_works_retitles.map((x) => x.book_id),
      DUP.book, DUP.keepBook, CONRING.from,
    ])]
    const books = new Map((await rows(`select * from books where id = any($1)`, [bookIds])).map((b) => [Number(b.id), b]))
    const authorIds = [...input.author_renames.map((x) => x.author_id), ...input.author_moves.map((x) => x.from_id), DUP.author, DUP.keepAuthor, CONRING.author]
    const authors = new Map((await rows(`select id, slug, display_name from authors where id = any($1)`, [authorIds])).map((a) => [Number(a.id), a]))
    const booksOf = async (author: number) => (await rows(`select book_id from book_authors where author_id = $1`, [author])).map((x) => Number(x.book_id))

    const expectBan = (x: { book_id: number; ban_id: number }, year: number, action?: string) => {
      const b = bans.get(x.ban_id)
      if (!b) problems.push(`ban #${x.ban_id} is gone`)
      else if (Number(b.book_id) !== x.book_id || Number(b.year_started) !== year || (action && b.action_type !== action) || b.country_code !== 'VA')
        problems.push(`ban #${x.ban_id}: expected book ${x.book_id} VA ${year} ${action ?? ''}, found book ${b.book_id} ${b.country_code} ${b.year_started} ${b.action_type}`)
    }
    for (const x of input.years) expectBan(x, x.from.year, x.from.action)
    for (const x of input.clem_xi) expectBan(x, x.from.year, x.from.action)
    for (const x of input.delete_bans) expectBan(x, x.year)
    for (const x of input.titles) if (books.get(x.book_id)?.title !== x.from) problems.push(`book #${x.book_id}: title is not "${x.from}"`)
    for (const x of input.author_renames) if (authors.get(x.author_id)?.display_name !== x.from) problems.push(`author #${x.author_id} is not "${x.from}"`)
    for (const x of input.author_moves) {
      const own = await booksOf(x.from_id)
      for (const b of x.books) if (!own.includes(b)) problems.push(`book #${b} is not on author #${x.from_id} "${x.from}"`)
    }
    expectBan({ book_id: DUP.book, ban_id: DUP.ban }, DUP.year, 'banned')
    expectBan({ book_id: DUP.keepBook, ban_id: DUP.keepBan }, 1887, 'banned')
    expectBan({ book_id: CONRING.from, ban_id: CONRING.ban }, 1757, 'banned')
    if (problems.length) throw new Error(`input does not match the database (already applied?):\n  ${problems.join('\n  ')}`)

    // A new year must not collide with another ban of the same book (bans_unique_per_scope).
    const leaving = new Set([...input.delete_bans.map((x) => x.ban_id), DUP.ban])
    for (const x of [...input.years.map((y) => ({ ...y, year: y.to.year })), ...input.clem_xi.map((y) => ({ ...y, year: null })), { book_id: DUP.keepBook, ban_id: DUP.keepBan, year: DUP.year }]) {
      const b = bans.get(x.ban_id)!
      const twins = (await rows(
        `select id from bans where book_id = $1 and id <> $2 and country_code = 'VA' and year_started is not distinct from $3
            and scope_id = $4 and region is not distinct from $5 and institution is not distinct from $6`,
        [x.book_id, x.ban_id, x.year, b.scope_id, b.region, b.institution])).filter((t) => !leaving.has(Number(t.id)))
      if (twins.length) problems.push(`book #${x.book_id}: already has a VA ${x.year} ban (#${twins[0].id})`)
    }
    if (problems.length) throw new Error(`ban collisions:\n  ${problems.join('\n  ')}`)

    const slugOwners = async (slug: string) => (await rows(
      `select id from books where slug = $1 union select book_id from book_slug_aliases where slug = $1`, [slug])).map((x) => Number(x.id))
    const authorSlugTaken = async (slug: string) => (await count(
      `select 1 from authors where slug = $1 union all select 1 from author_slug_aliases where slug = $1`, [slug])) > 0

    // ── bans that go first, so that the new years are free ──────────────────
    for (const x of input.delete_bans) {
      for (const t of ['ban_source_links', 'ban_reason_links'])
        add(`${t} deleted`, `delete from ${t} where ban_id = $1`, [x.ban_id], await count(`select 1 from ${t} where ban_id = $1`, [x.ban_id]))
      add('bans deleted (not in print)', `delete from bans where id = $1`, [x.ban_id])
      changedBooks.add(x.book_id)
    }

    // ── years, actions, descriptions ────────────────────────────────────────
    for (const x of input.years) {
      add('bans corrected (year/action)', `update bans set year_started = $2, action_type = $3, description = $4 where id = $1`,
        [x.ban_id, x.to.year, x.to.action, describe(x.to.year, x.to.action, x.to.basis)])
      changedBooks.add(x.book_id)
    }
    for (const x of input.clem_xi) {
      add('bans corrected (Index of Clement XI)', `update bans set year_started = null, description = $2 where id = $1`, [x.ban_id, CLEM_XI])
      changedBooks.add(x.book_id)
    }

    // ── Guerrazzi: one book, one ban of 1837, both sources ──────────────────
    const dup = books.get(DUP.book)!
    if ((await booksOf(DUP.author)).join() !== String(DUP.book)) throw new Error('F. di Firenze has other books than the duplicate')
    const sources = await count(
      `select 1 from ban_source_links s where ban_id = $1 and not exists (select 1 from ban_source_links t where t.ban_id = $2 and t.source_id = s.source_id)`, [DUP.ban, DUP.keepBan])
    add('ban_source_links moved', `insert into ban_source_links (ban_id, source_id, locator) select $2, source_id, locator from ban_source_links where ban_id = $1 on conflict do nothing`, [DUP.ban, DUP.keepBan], sources)
    for (const t of ['ban_source_links', 'ban_reason_links'])
      add(`${t} deleted`, `delete from ${t} where ban_id = $1`, [DUP.ban], await count(`select 1 from ${t} where ban_id = $1`, [DUP.ban]))
    add('bans deleted (duplicate)', `delete from bans where id = $1`, [DUP.ban])
    add('bans corrected (year/action)', `update bans set year_started = $2, description = $3 where id = $1`, [DUP.keepBan, DUP.year, describe(DUP.year, 'banned', 'decree')])
    add('books rationale updated', `update books set inclusion_rationale = $2 where id = $1`, [DUP.keepBook, dup.inclusion_rationale])
    for (const t of ['register_entries'])
      add(`${t} moved`, `update ${t} set matched_book_id = $2 where matched_book_id = $1`, [DUP.book, DUP.keepBook], await count(`select 1 from ${t} where matched_book_id = $1`, [DUP.book]))
    add('book_slug_aliases re-pointed', `update book_slug_aliases set book_id = $2 where book_id = $1`, [DUP.book, DUP.keepBook],
      await count(`select 1 from book_slug_aliases where book_id = $1`, [DUP.book]))
    add('book_authors removed', `delete from book_authors where book_id = $1`, [DUP.book])
    add('books deleted (duplicate)', `delete from books where id = $1`, [DUP.book])
    add('book_slug_aliases inserted', `insert into book_slug_aliases (slug, book_id, source) values ($1, $2, 'legacy_slug')`, [dup.slug, DUP.keepBook])
    const firenze = authors.get(DUP.author)!
    add('author_slug_aliases re-pointed', `update author_slug_aliases set author_id = $2 where author_id = $1`, [DUP.author, DUP.keepAuthor],
      await count(`select 1 from author_slug_aliases where author_id = $1`, [DUP.author]))
    add('authors deleted (no books left)', `delete from authors where id = $1`, [DUP.author])
    add('author_slug_aliases inserted', `insert into author_slug_aliases (slug, author_id, source) values ($1, $2, 'merge')`, [firenze.slug, DUP.keepAuthor])
    slugChanges.push([dup.slug, books.get(DUP.keepBook)!.slug])
    changedBooks.add(DUP.keepBook)

    // ── Conring: his own "All works" record ─────────────────────────────────
    const conradus = books.get(CONRING.from)!
    const conringSlug = slugify(CONRING.title)
    if ((await slugOwners(conringSlug)).some((id) => id !== CONRING.from)) throw new Error(`slug ${conringSlug} is taken`)
    let conringBook = 0
    add('book_slug_aliases deleted (slug reused)', `delete from book_slug_aliases where slug = $1`, [conringSlug],
      await count(`select 1 from book_slug_aliases where slug = $1`, [conringSlug]))
    ops.push({
      label: 'books created (all works)',
      sql: `insert into books (title, slug, inclusion_rationale, warning_level, is_blanket_works) values ($1, $2, $3, $4, true) returning id`,
      args: () => [CONRING.title, conringSlug, conradus.inclusion_rationale, conradus.warning_level], rows: 1,
    })
    add('book_authors inserted', `insert into book_authors (book_id, author_id) values ($1, $2)`, () => [conringBook, CONRING.author])
    add('bans moved to the right author', `update bans set book_id = $2 where id = $1`, () => [CONRING.ban, conringBook])
    changedBooks.add(CONRING.from)

    // ── titles ──────────────────────────────────────────────────────────────
    const retitle = async (label: string, id: number, title: string) => {
      const b = books.get(id)!
      let slug = slugBase(title)
      if ((await slugOwners(slug)).some((o) => o !== id)) slug = `${slug}-${id}`
      add(label, `update books set title = $2, slug = $3 where id = $1`, [id, title, slug])
      changedBooks.add(id)
      if (slug === b.slug) return
      add('book_slug_aliases inserted', `insert into book_slug_aliases (slug, book_id, source) values ($1, $2, 'legacy_slug')`, [b.slug, id],
        (await count(`select 1 from book_slug_aliases where slug = $1`, [b.slug])) ? 0 : 1)
      slugChanges.push([b.slug, slug])
    }
    for (const x of input.titles) await retitle('books retitled', x.book_id, x.to)
    for (const x of input.all_works_retitles) await retitle('books retitled (all works)', x.book_id, x.to)

    // ── authors ─────────────────────────────────────────────────────────────
    const addAlias = (slug: string, author: number | (() => number)) =>
      add('author_slug_aliases inserted', `insert into author_slug_aliases (slug, author_id, source) values ($1, $2, 'merge')`,
        () => [slug, typeof author === 'function' ? author() : author])
    for (const x of input.author_renames) {
      const slug = slugify(x.to), old = authors.get(x.author_id)!.slug
      if (await authorSlugTaken(slug)) { problems.push(`author slug ${slug} is taken`); continue }
      add('authors renamed', `update authors set display_name = $2, slug = $3 where id = $1`, [x.author_id, x.to, slug])
      addAlias(old, x.author_id)
      for (const b of await booksOf(x.author_id)) changedBooks.add(b)
    }
    const newAuthorIds: number[] = []
    for (const [i, x] of input.author_moves.entries()) {
      const slug = slugify(x.to)
      if (await authorSlugTaken(slug)) { problems.push(`author slug ${slug} is taken`); continue }
      ops.push({ label: `authors created`, sql: `insert into authors (slug, display_name) values ($1, $2) returning id`, args: () => [slug, x.to], rows: 1 })
      const target = ops[ops.length - 1]
      target.label = `authors created#${i}`
      for (const b of x.books) {
        add('book_authors re-pointed', `update book_authors set author_id = $3 where book_id = $1 and author_id = $2`, () => [b, x.from_id, newAuthorIds[i]])
        changedBooks.add(b)
      }
      // A record left without books goes away; its slug is not aliased, because it named someone else.
      if ((await booksOf(x.from_id)).every((b) => x.books.includes(b)))
        add('authors deleted (no books left)', `delete from authors where id = $1`, [x.from_id])
    }
    if (problems.length) throw new Error(`name collisions:\n  ${problems.join('\n  ')}`)

    // ── report / apply ──────────────────────────────────────────────────────
    const counts = new Map<string, number>()
    for (const op of ops) counts.set(op.label.split('#')[0], (counts.get(op.label.split('#')[0]) ?? 0) + op.rows)
    console.log(APPLY ? 'APPLY' : 'DRY-RUN (read only)')
    console.log(`books with a change: ${changedBooks.size} existing + 1 new`)
    for (const [label, n] of counts) console.log(`  ${String(n).padStart(4)}  ${label}`)

    if (!APPLY) {
      // Parse-check every statement against the live schema without executing it.
      for (const [i, sql] of [...new Set(ops.map((o) => o.sql))].entries()) {
        await pg.query(`prepare dry_${i} as ${sql}`)
        await pg.query(`deallocate dry_${i}`)
      }
      await pg.query('rollback')
      return
    }

    if (existsSync(BACKUP)) throw new Error(`${BACKUP} exists — was this applied already?`)
    const touchedBans = [...banIds]
    const touchedAuthors = authorIds
    writeFileSync(BACKUP, JSON.stringify({
      authors: await rows(`select * from authors where id = any($1)`, [touchedAuthors]),
      book_authors: await rows(`select * from book_authors where book_id = any($1)`, [bookIds]),
      books: await rows(`select * from books where id = any($1)`, [bookIds]),
      bans: await rows(`select * from bans where id = any($1)`, [touchedBans]),
      ban_source_links: await rows(`select * from ban_source_links where ban_id = any($1)`, [touchedBans]),
      ban_reason_links: await rows(`select * from ban_reason_links where ban_id = any($1)`, [touchedBans]),
      book_slug_aliases: await rows(`select * from book_slug_aliases where book_id = any($1)`, [bookIds]),
      author_slug_aliases: await rows(`select * from author_slug_aliases where author_id = any($1)`, [touchedAuthors]),
    }, null, 1))

    for (const op of ops) {
      const res = await pg.query(op.sql, op.args())
      if (res.rowCount !== op.rows) throw new Error(`${op.label}: expected ${op.rows} row(s), got ${res.rowCount} — rolling back`)
      if (op.label === 'books created (all works)') conringBook = Number(res.rows[0].id)
      if (op.label.startsWith('authors created#')) newAuthorIds[Number(op.label.split('#')[1])] = Number(res.rows[0].id)
    }
    await pg.query('commit')
    console.log(`applied; backup in ${BACKUP}; new Conring book #${conringBook}; slug changes: ${slugChanges.length}`)
  } catch (e) {
    await pg.query('rollback')
    throw e
  } finally {
    await pg.end()
  }
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1) })
