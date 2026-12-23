#!/usr/bin/env tsx
// One-off (2026-12-23): three errors in the Index 1877 import, read on the scan.
// Review version: data/index-1877-three-findings-2026-12-23.md.
//   #30290 Assertio septem sacramentorum (p. 146): the Index permits it → remove book and ban.
//   #29913 Ferus, commentaries (p. 118): excepted in named editions → restricted, text rewritten.
//   #28987 Quaresimale (p. 46): by Salvatore Cadana, not Damiano Caccini → author and slug.
// JSON backup before writing, one transaction, every record must still look as reviewed.
// APPLIED 2026-12-23. Do not run again.
//   npx tsx --env-file=.env.local scripts/archive/_fix_index_1877_three_findings_2026_12.ts   # dry-run (read only)
//   … --apply                                                                                  # persist
// After --apply: refresh_all_materialized_views(), scripts/audit-integrity.ts, bust the printed pages.
import { existsSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../../src/lib/wikipedia/importer'
import { isApply } from '../lib/cli'

const APPLY = isApply()
const BACKUP = 'data/index-1877-three-findings-backup-2026-12-23.json'

const ASSERTIO = { book: 30290, ban: 51757, slug: 'assertio-septem-sacramentorum-adversus-lutherum' }
const FERUS = {
  book: 29913, ban: 51377,
  from: 'Listed in the Tridentine Index (1564); still listed in the 1877 edition of the Index Librorum Prohibitorum.',
  to: 'All works of Johann Ferus are prohibited until corrected (Appendix to the Tridentine Index); the Index excepts these commentaries in the Rome edition and the Examen ordinandorum as printed after 1587. Still listed so in the 1877 edition of the Index Librorum Prohibitorum.',
}
const CADANA = {
  book: 28987, oldAuthor: 23453, oldSlug: 'quaresimale-caccini', newSlug: 'quaresimale-cadana',
  author: 'Salvatore Cadana', authorSlug: 'salvatore-cadana',
}
const BOOKS = [ASSERTIO.book, FERUS.book, CADANA.book]

type Op = { label: string; sql: string; args: unknown[] }

async function main() {
  const pg = newPgClient()
  await pg.connect()
  await pg.query(APPLY ? 'begin' : 'begin read only')
  const rows = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows

  try {
    const books = await rows(`select id, slug, title from books where id = any($1) order by id`, [BOOKS])
    const bans = await rows(`select * from bans where book_id = any($1) order by id`, [BOOKS])
    const bookAuthors = await rows(`select * from book_authors where book_id = any($1) order by book_id`, [BOOKS])
    const banIds = bans.map((b) => b.id)
    const sourceLinks = await rows(`select * from ban_source_links where ban_id = any($1)`, [banIds])
    const reasonLinks = await rows(`select * from ban_reason_links where ban_id = any($1)`, [banIds])

    const problems: string[] = []
    const check = (ok: boolean, what: string) => { if (!ok) problems.push(what) }
    const slugOf = (id: number) => books.find((b) => Number(b.id) === id)?.slug
    const bansOf = (id: number) => bans.filter((b) => Number(b.book_id) === id)
    const authorsOf = (id: number) => bookAuthors.filter((a) => Number(a.book_id) === id).map((a) => Number(a.author_id))

    check(slugOf(ASSERTIO.book) === ASSERTIO.slug, '#30290 slug changed or book gone')
    check(bansOf(ASSERTIO.book).length === 1 && Number(bansOf(ASSERTIO.book)[0].id) === ASSERTIO.ban, '#30290 has other bans')
    const ferus = bansOf(FERUS.book)
    // _fix_index_1877_clement_2026_12.ts may have moved this ban to 1596 first.
    const froms = [FERUS.from, FERUS.from.replace('Tridentine Index (1564)', 'Index of Clement VIII (1596)')]
    check(ferus.length === 1 && Number(ferus[0].id) === FERUS.ban && ferus[0].action_type === 'banned'
      && froms.includes(ferus[0].description), '#29913 ban is not as reviewed')
    check(slugOf(CADANA.book) === CADANA.oldSlug, '#28987 slug changed')
    check(authorsOf(CADANA.book).join() === String(CADANA.oldAuthor), '#28987 authors changed')
    check((await rows(`select 1 from authors where slug = $1 union all select 1 from author_slug_aliases where slug = $1`, [CADANA.authorSlug])).length === 0, `author slug ${CADANA.authorSlug} is taken`)
    check((await rows(`select 1 from books where slug = $1 union all select 1 from book_slug_aliases where slug = $1`, [CADANA.newSlug])).length === 0, `book slug ${CADANA.newSlug} is taken`)

    // Anything else hanging off the book that is about to go would be cascaded silently.
    const refs = await rows(
      `select c.conrelid::regclass::text t, a.attname col from pg_constraint c
         join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
        where c.contype = 'f' and c.confrelid = 'books'::regclass`)
    for (const r of refs.filter((r) => !['bans', 'book_authors'].includes(r.t))) {
      const n = (await rows(`select 1 from ${r.t} where ${r.col} = $1`, [ASSERTIO.book])).length
      check(n === 0, `#30290 has ${n} rows in ${r.t}`)
    }
    if (problems.length) throw new Error(`${problems.length} mismatches:\n  ${problems.join('\n  ')}`)

    const ops: Op[] = [
      { label: 'ban_reason_links deleted', sql: `delete from ban_reason_links where ban_id = $1`, args: [ASSERTIO.ban] },
      { label: 'ban_source_links deleted', sql: `delete from ban_source_links where ban_id = $1`, args: [ASSERTIO.ban] },
      { label: 'bans deleted', sql: `delete from bans where id = $1`, args: [ASSERTIO.ban] },
      { label: 'book_authors deleted', sql: `delete from book_authors where book_id = $1`, args: [ASSERTIO.book] },
      { label: 'books deleted', sql: `delete from books where id = $1`, args: [ASSERTIO.book] },
      { label: 'bans updated (Ferus)', sql: `update bans set action_type = 'restricted', description = $2 where id = $1`, args: [FERUS.ban, FERUS.to] },
      { label: 'authors inserted', sql: `insert into authors (slug, display_name) values ($1, $2)`, args: [CADANA.authorSlug, CADANA.author] },
      { label: 'book_authors updated', sql: `update book_authors set author_id = (select id from authors where slug = $3) where book_id = $1 and author_id = $2`, args: [CADANA.book, CADANA.oldAuthor, CADANA.authorSlug] },
      { label: 'books updated (slug)', sql: `update books set slug = $2 where id = $1`, args: [CADANA.book, CADANA.newSlug] },
      { label: 'book_slug_aliases inserted', sql: `insert into book_slug_aliases (slug, book_id, source) values ($1, $2, 'legacy_slug')`, args: [CADANA.oldSlug, CADANA.book] },
    ]

    for (const [i, op] of ops.entries()) {
      if (APPLY) continue
      await pg.query(`prepare dry_${i} as ${op.sql}`)
      await pg.query(`deallocate dry_${i}`)
    }
    for (const op of ops) console.log(`    1  ${op.label}`)
    const totals = (await rows(`select (select count(*) from books)::int books, (select count(*) from bans)::int bans, (select count(*) from authors)::int authors`))[0]
    console.log(`now: books ${totals.books}, bans ${totals.bans}, authors ${totals.authors}`)

    const authorSlugs = (await rows(`select distinct a.slug from book_authors ba join authors a on a.id = ba.author_id where ba.book_id = any($1)`, [BOOKS])).map((r) => `/authors/${r.slug}`)
    const pages = [...books.map((b) => `/books/${b.slug}`), `/books/${CADANA.newSlug}`, ...authorSlugs, `/authors/${CADANA.authorSlug}`, '/countries/va']
    console.log(`pages to bust:\n  ${pages.join('\n  ')}`)

    if (!APPLY) {
      await pg.query('rollback')
      console.log('\nDry-run: nothing written. Add --apply to persist.')
      return
    }

    if (existsSync(BACKUP)) throw new Error(`${BACKUP} already exists`)
    const fullBooks = await rows(`select to_jsonb(b) - 'embedding' as b from books b where id = any($1)`, [BOOKS])
    writeFileSync(BACKUP, JSON.stringify({ books: fullBooks.map((r) => r.b), bans, bookAuthors, sourceLinks, reasonLinks }, null, 1))
    for (const op of ops) {
      const r = await pg.query(op.sql, op.args)
      if (r.rowCount !== 1) throw new Error(`${op.label}: ${r.rowCount} rows`)
    }
    await pg.query('commit')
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
