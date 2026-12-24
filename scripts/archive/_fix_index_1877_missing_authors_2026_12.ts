#!/usr/bin/env tsx
// One-off (2026-12-24): first-class ("1. Cl.") and "Opera omnia" author entries that the
// Index 1877 import (source 13482) left out. Found by reading all 350 pages of the scan;
// the OCR text loses the braces that group several names under one mark.
// Review version: data/index-1877-missing-authors-2026-12-24.md (input: the .json next to it).
// Also applies a few record fixes met on the way (see FIXES below).
// JSON backup before writing, one transaction, every touched record must still look as reviewed.
//   npx tsx --env-file=.env.local scripts/archive/_fix_index_1877_missing_authors_2026_12.ts   # dry-run (read only)
//   … --apply                                                                                   # persist
// After --apply: refresh_all_materialized_views(), scripts/audit-integrity.ts, bust the printed pages.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { slugify } from '../../src/lib/imports/slugify'
import { newPgClient } from '../../src/lib/wikipedia/importer'
import { isApply } from '../lib/cli'

const APPLY = isApply()
const INPUT = 'data/index-1877-missing-authors-2026-12-24.json'
const BACKUP = 'data/index-1877-missing-authors-backup-2026-12-24.json'
const SOURCE = 13482
const SUFFIX = ' — All works'
const INCLUSION =
  'Listed in the Index Librorum Prohibitorum (Rome, 1877 edition, complete to 1876), the Catholic Church’s ' +
  'official catalogue of books Catholics were forbidden to read, print or keep. The Index was abolished in 1966.'

type Entry = { page: number; printed: string; mark: 'trid' | 'app' | 'omnia'; year: number; name: string; author_id?: number }

const TRID = (until = '') => `Listed in the Tridentine Index (1564)${until}; still listed in the 1877 edition of the Index Librorum Prohibitorum.`
const CLEMENT = 'Listed in the Index of Clement VIII (1596); still listed in the 1877 edition of the Index Librorum Prohibitorum.'
const decree = (year: number, until = '') => `Prohibited${until} by a decree of ${year}, as recorded in the Index Librorum Prohibitorum (Rome, 1877 edition).`
const describe = (e: Entry) => (e.mark === 'trid' ? TRID() : e.mark === 'app' ? CLEMENT : decree(e.year))

// Records met while matching, each read on the scan.
const FIXES = {
  // Stored as "All works", but the page prints one title and no first-class mark.
  titles: [
    { book: 30539, author: 25007, title: 'Institutiones theologicae ad usum seminariorum' }, // p.166, Juenin, donec corrig. 1708
    { book: 30544, author: 25012, title: 'Manuductio ad theologiam moralem' }, // p.166, Julianus, donec corrig. 1707
    { book: 30501, author: 24967, title: 'Augustinus' }, // p.164, Jansen
  ],
  // p.164 prints "Bulla Urb. VIII. 6. Mart. 1641., et Decr. 23. Apr. 1654."; only 1654 was stored.
  augustinus: { book: 30501, year: 1641 },
  // p.295 prints two lines: "Scholtz Georg. 1. Cl. App." and "Schonbornerus Georg. Politicorum libri VII. Decr. 18. Iul. 1680."
  scholtz: { book: 32133, ban: 53601, author: 26601, name: 'Georg Scholtz', newAuthor: 'Georg Schönborner', newTitle: 'Politicorum libri VII', newYear: 1680 },
  // p.77 prints "Coptis Cristian. Ind. Trid." with no "1. Cl.": a single listing, not all works of a person.
  coptis: { book: 29389, author: 23857, anonymous: 33, title: 'Coptis Cristian' },
  // p.40: "Brentius Ioan. 1. Cl. Ind. Trid." (father) and "Brentius Ioan. Filius. 1. Cl. App." (son, in the input list).
  brentius: { book: 28897, ban: 50360, author: 23365 },
  // Since the author fix of 2026-12-24 this old slug forwards to Helfric Ulrich Hunnius, who was
  // once misstored as Aegidius. Aegidius has an entry of his own (p.155), so the slug returns to him.
  reclaim: { slug: 'aegidius-hunnius-all-works', from: 30416 },
  // Misread names: p.304 prints "Sleidanus Ioan.", p.60 "Charke Guil.". No alias: the old slugs
  // name other people (see `reclaim` for why that matters).
  renames: [
    { book: 32261, author: 26729, from: 'Johannes Stephanus', to: 'Johannes Sleidanus' },
    { book: 29161, author: 23629, from: 'William Clarke', to: 'William Charke' },
  ],
}

async function main() {
  const { add }: { add: Entry[] } = JSON.parse(readFileSync(INPUT, 'utf8'))
  const pg = newPgClient()
  await pg.connect()
  await pg.query(APPLY ? 'begin' : 'begin read only')
  const rows = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows

  try {
    const problems: string[] = []
    const check = (ok: boolean, what: string) => { if (!ok) problems.push(what) }

    // --- reference rows -------------------------------------------------------
    const [ref] = await rows(`select (select id from scopes where slug = 'government') scope, (select id from reasons where slug = 'religious') reason,
      (select count(*) from ban_sources where id = $1)::int source`, [SOURCE])
    check(!!ref.scope && !!ref.reason && ref.source === 1, 'scope, reason or source row missing')

    const fixBooks = [...FIXES.titles.map((f) => f.book), FIXES.scholtz.book, FIXES.coptis.book, FIXES.brentius.book, ...FIXES.renames.map((f) => f.book)]
    const fixAuthors = [...FIXES.titles.map((f) => f.author), FIXES.scholtz.author, FIXES.coptis.author, FIXES.brentius.author, ...FIXES.renames.map((f) => f.author)]
    const books = await rows(`select to_jsonb(b) - 'embedding' as b from books b where id = any($1)`, [fixBooks]).then((r) => r.map((x) => x.b))
    const bans = await rows(`select * from bans where book_id = any($1)`, [fixBooks])
    const authors = await rows(`select * from authors where id = any($1)`, [fixAuthors])
    const bookAuthors = await rows(`select * from book_authors where book_id = any($1) or author_id = any($2)`, [fixBooks, fixAuthors])
    const book = (id: number) => books.find((b) => Number(b.id) === id)
    const author = (id: number) => authors.find((a) => Number(a.id) === id)
    const banOf = (bookId: number) => bans.filter((b) => Number(b.book_id) === bookId)

    for (let i = 0; i < fixBooks.length; i++) {
      const id = fixBooks[i], authorId = fixAuthors[i], b = book(id)
      check(!!b && b.is_blanket_works && b.title === author(authorId)?.display_name + SUFFIX, `#${id} is no longer the reviewed All-works record`)
      check(bookAuthors.filter((x) => Number(x.book_id) === id).map((x) => Number(x.author_id)).join() === String(authorId), `#${id} authors changed`)
      check(banOf(id).length === 1, `#${id} no longer has exactly one ban`)
    }
    check(Number(banOf(FIXES.scholtz.book)[0]?.id) === FIXES.scholtz.ban && banOf(FIXES.scholtz.book)[0]?.year_started === 1680, 'Scholtz ban changed')
    check(Number(banOf(FIXES.brentius.book)[0]?.id) === FIXES.brentius.ban && banOf(FIXES.brentius.book)[0]?.year_started === 1596, 'Brentius ban changed')
    const reclaimed = await rows(`select * from book_slug_aliases where slug = $1`, [FIXES.reclaim.slug])
    check(Number(reclaimed[0]?.book_id) === FIXES.reclaim.from, `alias ${FIXES.reclaim.slug} no longer points at #${FIXES.reclaim.from}`)
    for (const f of FIXES.renames) check(author(f.author)?.display_name === f.from, `author ${f.author} is no longer "${f.from}"`)
    check(bookAuthors.filter((a) => Number(a.author_id) === FIXES.coptis.author).length === 1, 'the Coptis author has other books now')
    // A renamed or removed author must not take a biography of someone else along.
    for (const id of [FIXES.scholtz.author, FIXES.coptis.author, ...FIXES.renames.map((f) => f.author)]) {
      for (const col of ['bio', 'birth_year', 'death_year', 'photo_url']) check(author(id)?.[col] == null, `author ${id} now has ${col}`)
    }

    // --- plan ----------------------------------------------------------------
    type NewAuthor = { slug: string; display_name: string }
    type NewBook = { slug: string; title: string; blanket: boolean; lang: string | null; author_slug: string | null; author_id: number | null }
    type NewBan = { book_slug: string | null; book_id: number | null; year: number; action: string; description: string }
    const newAuthors: NewAuthor[] = []
    const newBooks: NewBook[] = []
    const newBans: NewBan[] = []

    const attachIds = add.flatMap((e) => (e.author_id ? [e.author_id] : []))
    const attachRows = await rows(`select a.id, a.slug, a.display_name,
        exists(select 1 from book_authors ba join books k on k.id = ba.book_id where ba.author_id = a.id and (k.is_blanket_works or k.title like '%— All works')) has_all
      from authors a where a.id = any($1)`, [attachIds])
    check(new Set(attachIds).size === attachIds.length, 'an existing author is attached twice')

    for (const e of add) {
      let authorSlug: string | null = null
      if (e.author_id) {
        const a = attachRows.find((r) => Number(r.id) === e.author_id)
        check(a?.display_name === e.name, `author ${e.author_id} is no longer "${e.name}"`)
        check(!a?.has_all, `${e.name} already has an All-works book`)
      } else {
        authorSlug = slugify(e.name)
        newAuthors.push({ slug: authorSlug, display_name: e.name })
      }
      const slug = slugify(e.name + SUFFIX)
      newBooks.push({ slug, title: e.name + SUFFIX, blanket: true, lang: null, author_slug: authorSlug, author_id: e.author_id ?? null })
      newBans.push({ book_slug: slug, book_id: null, year: e.year, action: 'banned', description: describe(e) })
    }

    // Schönborner's book, split off the Scholtz record.
    {
      const f = FIXES.scholtz, authorSlug = slugify(f.newAuthor), slug = slugify(f.newTitle)
      newAuthors.push({ slug: authorSlug, display_name: f.newAuthor })
      newBooks.push({ slug, title: f.newTitle, blanket: false, lang: 'la', author_slug: authorSlug, author_id: null })
      newBans.push({ book_slug: slug, book_id: null, year: f.newYear, action: 'banned', description: decree(f.newYear) })
    }
    newBans.push({ book_slug: null, book_id: FIXES.augustinus.book, year: FIXES.augustinus.year, action: 'banned', description: decree(FIXES.augustinus.year) })

    // Updates to existing records.
    type BookUpdate = { id: number; title: string; slug: string; blanket: boolean; lang: string | null; alias: boolean }
    type AuthorUpdate = { id: number; name: string; slug: string; alias: boolean }
    const bookUpdates: BookUpdate[] = []
    const authorUpdates: AuthorUpdate[] = []
    const rename = (authorId: number, bookId: number, name: string, alias: boolean) => {
      authorUpdates.push({ id: authorId, name, slug: slugify(name), alias })
      bookUpdates.push({ id: bookId, title: name + SUFFIX, slug: slugify(name + SUFFIX), blanket: true, lang: null, alias })
    }
    for (const f of FIXES.titles) bookUpdates.push({ id: f.book, title: f.title, slug: slugify(f.title), blanket: false, lang: 'la', alias: true })
    bookUpdates.push({ id: FIXES.coptis.book, title: FIXES.coptis.title, slug: slugify(FIXES.coptis.title), blanket: false, lang: null, alias: true })
    rename(FIXES.scholtz.author, FIXES.scholtz.book, FIXES.scholtz.name, true)
    for (const f of FIXES.renames) rename(f.author, f.book, f.to, false)
    const banUpdates = [
      { id: FIXES.scholtz.ban, year: 1596, description: CLEMENT },
      { id: FIXES.brentius.ban, year: 1564, description: TRID() },
    ]

    // --- slugs: unique within the plan and free in table + alias table --------
    const authorSlugs = [...newAuthors.map((a) => a.slug), ...authorUpdates.map((a) => a.slug)]
    const bookSlugs = [...newBooks.map((b) => b.slug), ...bookUpdates.map((b) => b.slug)]
    for (const [kind, list] of [['author', authorSlugs], ['book', bookSlugs]] as const) {
      list.forEach((s, i) => check(!!s && list.indexOf(s) === i, `${kind} slug "${s}" empty or planned twice`))
      const taken = await rows(`select slug from ${kind}s where slug = any($1) union select slug from ${kind}_slug_aliases where slug = any($1)`, [list])
      for (const t of taken.filter((x) => x.slug !== FIXES.reclaim.slug)) check(false, `${kind} slug ${t.slug} is taken`)
    }

    if (problems.length) throw new Error(`${problems.length} mismatches:\n  ${problems.join('\n  ')}`)

    // --- statements -----------------------------------------------------------
    const json = JSON.stringify
    const ids = { authors: [] as number[], books: [] as number[], bans: [] as number[] }
    const coptis = FIXES.coptis
    const oldAuthorSlug = (id: number) => author(id)!.slug as string
    type Op = { label: string; rows: number; sql: string; args: () => unknown[]; created?: keyof typeof ids }
    const ops: Op[] = [
      { label: 'authors inserted', rows: newAuthors.length, created: 'authors', args: () => [json(newAuthors)],
        sql: `insert into authors (slug, display_name) select slug, display_name from jsonb_to_recordset($1::jsonb) as t(slug text, display_name text) returning id` },
      { label: 'authors renamed', rows: authorUpdates.length, args: () => [json(authorUpdates)],
        sql: `update authors a set display_name = t.name, slug = t.slug from jsonb_to_recordset($1::jsonb) as t(id bigint, name text, slug text) where a.id = t.id` },
      { label: 'book_slug_aliases removed (Aegidius Hunnius)', rows: 1, args: () => [FIXES.reclaim.slug, FIXES.reclaim.from],
        sql: `delete from book_slug_aliases where slug = $1 and book_id = $2` },
      { label: 'books inserted', rows: newBooks.length, created: 'books', args: () => [json(newBooks), INCLUSION],
        sql: `insert into books (title, slug, inclusion_rationale, ai_drafted, is_blanket_works, original_language)
              select title, slug, $2, false, blanket, lang from jsonb_to_recordset($1::jsonb) as t(title text, slug text, blanket boolean, lang text) returning id` },
      { label: 'books retitled', rows: bookUpdates.length, args: () => [json(bookUpdates)],
        sql: `update books b set title = t.title, slug = t.slug, is_blanket_works = t.blanket, original_language = coalesce(t.lang, b.original_language)
              from jsonb_to_recordset($1::jsonb) as t(id bigint, title text, slug text, blanket boolean, lang text) where b.id = t.id` },
      { label: 'book_authors inserted', rows: newBooks.length, args: () => [json(newBooks)],
        sql: `insert into book_authors (book_id, author_id) select b.id, coalesce(t.author_id, a.id)
              from jsonb_to_recordset($1::jsonb) as t(slug text, author_slug text, author_id bigint)
              join books b on b.slug = t.slug left join authors a on a.slug = t.author_slug` },
      { label: 'book_authors re-pointed (Coptis → Anonymous)', rows: 1, args: () => [coptis.book, coptis.author, coptis.anonymous],
        sql: `update book_authors set author_id = $3 where book_id = $1 and author_id = $2` },
      { label: 'bans inserted', rows: newBans.length, created: 'bans', args: () => [json(newBans), ref.scope],
        sql: `insert into bans (book_id, country_code, scope_id, action_type, status, year_started, description)
              select coalesce(t.book_id, b.id), 'VA', $2, t.action, 'historical', t.year, t.description
              from jsonb_to_recordset($1::jsonb) as t(book_slug text, book_id bigint, year smallint, action text, description text)
              left join books b on b.slug = t.book_slug returning id` },
      { label: 'ban_source_links inserted', rows: newBans.length, args: () => [ids.bans, SOURCE],
        sql: `insert into ban_source_links (ban_id, source_id) select unnest($1::bigint[]), $2` },
      { label: 'ban_reason_links inserted', rows: newBans.length, args: () => [ids.bans, ref.reason],
        sql: `insert into ban_reason_links (ban_id, reason_id) select unnest($1::bigint[]), $2` },
      { label: 'bans redated (Scholtz, Brentius)', rows: banUpdates.length, args: () => [json(banUpdates)],
        sql: `update bans b set year_started = t.year, description = t.description
              from jsonb_to_recordset($1::jsonb) as t(id bigint, year smallint, description text) where b.id = t.id` },
      { label: 'authors deleted (Coptis)', rows: 1, args: () => [coptis.author], sql: `delete from authors where id = $1` },
      { label: 'book_slug_aliases inserted', rows: bookUpdates.filter((u) => u.alias).length,
        args: () => [json(bookUpdates.filter((u) => u.alias).map((u) => ({ slug: book(u.id)!.slug, book_id: u.id })))],
        sql: `insert into book_slug_aliases (slug, book_id, source) select slug, book_id, 'legacy_slug' from jsonb_to_recordset($1::jsonb) as t(slug text, book_id bigint)` },
      { label: 'author_slug_aliases inserted', rows: authorUpdates.filter((u) => u.alias).length,
        args: () => [json(authorUpdates.filter((u) => u.alias).map((u) => ({ slug: oldAuthorSlug(u.id), author_id: u.id })))],
        sql: `insert into author_slug_aliases (slug, author_id, source) select slug, author_id, 'merge' from jsonb_to_recordset($1::jsonb) as t(slug text, author_id bigint)` },
    ]

    console.log(APPLY ? 'APPLY' : 'DRY-RUN (read only)')
    for (const op of ops) console.log(`  ${String(op.rows).padStart(4)}  ${op.label}`)
    const totals = (await rows(`select (select count(*) from books)::int books, (select count(*) from bans)::int bans,
      (select count(*) from authors)::int authors, (select count(*) from bans where country_code = 'VA')::int va_bans,
      (select count(*) from author_slug_aliases)::int author_aliases, (select count(*) from book_slug_aliases)::int book_aliases`))[0]
    console.log(`now: ${Object.entries(totals).map(([k, v]) => `${k} ${v}`).join(', ')}`)
    // New pages need no bust; these existing ones change.
    const pages = [
      '/countries/va',
      `/books/${FIXES.reclaim.slug}`,
      ...attachRows.map((a) => `/authors/${a.slug}`),
      ...bookUpdates.flatMap((u) => [`/books/${book(u.id)!.slug}`, `/books/${u.slug}`]),
      ...authorUpdates.flatMap((u) => [`/authors/${oldAuthorSlug(u.id)}`, `/authors/${u.slug}`]),
      `/authors/${oldAuthorSlug(coptis.author)}`,
      `/authors/${oldAuthorSlug(FIXES.brentius.author)}`,
      `/books/${book(FIXES.brentius.book)!.slug}`,
      `/authors/${oldAuthorSlug(FIXES.titles[2].author)}`,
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
    const banIds = bans.map((b) => b.id)
    const backup = {
      books, authors, bans, book_authors: bookAuthors, book_slug_aliases_removed: reclaimed,
      ban_source_links: await rows(`select * from ban_source_links where ban_id = any($1)`, [banIds]),
      ban_reason_links: await rows(`select * from ban_reason_links where ban_id = any($1)`, [banIds]),
      created: ids,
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
