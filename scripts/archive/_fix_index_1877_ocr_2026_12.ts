#!/usr/bin/env tsx
// One-off (2026-12-22): author names that the OCR of the Index 1877 (or the parsing of it)
// got wrong. Every name was read on the page scan; the list is data/index-1877-ocr-renames.json
// (review version: data/index-1877-ocr-misreadings-2026-12-22.md).
// Renames authors, moves single books that sat under the wrong head entry, merges records that
// are one person, and retitles their "— All works" records. Old slugs stay as alias rows.
// JSON backup before writing, one transaction, every step must touch exactly the planned rows.
// APPLIED 2026-12-22 (backup data/index-1877-ocr-backup-2026-12-22.json). Do not run again.
//   npx tsx --env-file=.env.local scripts/archive/_fix_index_1877_ocr_2026_12.ts   # dry-run (read only)
//   … --apply                                                                      # persist
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../../src/lib/wikipedia/importer'
import { slugify } from '../../src/lib/imports/slugify'
import { isApply } from '../lib/cli'

const APPLY = isApply()
const ANONYMOUS = 33
const INPUT = 'data/index-1877-ocr-renames.json'
const BACKUP = 'data/index-1877-ocr-backup-2026-12-22.json'
const MATCHES = 'data/at-catalogus-1774/matches-2026-12-22.json'
// Fields that describe the person the record was wrongly taken for.
const PROFILE_FIELDS = ['birth_year', 'death_year', 'birth_month', 'birth_day', 'birth_country', 'bio', 'bio_source_type',
  'bio_source_url', 'photo_url', 'wikidata_id', 'openlibrary_author_id', 'website_url']

type Input = {
  renames: { id: number; from: string; to: string; page: number; kind: string }[]
  reassign: { book: number; from: number; fromName: string; to: string; page: number | null; why: string }[]
  merges: { from: number; into: number }[]
  clearProfile: number[]
  retitles: { book: number; title: string; why: string }[]
}
type Author = { id: number; slug: string; name: string; books: Set<number> }
type Book = { id: number; slug: string; title: string; blanket: boolean }
type Ban = { id: number; book_id: number; key: string }
/** `args` is evaluated at apply time so that ids of just-inserted authors resolve. */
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

async function main() {
  const input: Input = JSON.parse(readFileSync(INPUT, 'utf8'))
  const pg = newPgClient()
  await pg.connect()
  await pg.query(APPLY ? 'begin' : 'begin read only')
  const rows = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows

  try {
    // ── load ─────────────────────────────────────────────────────────────────
    const mergedFrom = new Set(input.merges.map((m) => m.from))
    const renames = input.renames.filter((r) => !mergedFrom.has(r.id))
    const targetNames = [...renames.map((r) => r.to), ...input.reassign.map((r) => r.to)]
    const newSlugs = [...new Set(targetNames.map(slugify))]
    const ids = [...new Set([
      ...input.renames.map((r) => r.id), ...input.reassign.map((r) => r.from),
      ...input.merges.flatMap((m) => [m.from, m.into]), ...input.clearProfile, ANONYMOUS,
    ])]

    const authors = new Map<number, Author>()
    for (const a of await rows(`select id, slug, display_name from authors where id = any($1) or slug = any($2)`, [ids, newSlugs]))
      authors.set(Number(a.id), { id: Number(a.id), slug: a.slug, name: a.display_name, books: new Set() })
    const books = new Map<number, Book>()
    for (const x of await rows(
      `select ba.author_id, b.id, b.slug, b.title, b.is_blanket_works from book_authors ba join books b on b.id = ba.book_id
        where ba.author_id = any($1)`, [[...authors.keys()].filter((id) => id !== ANONYMOUS)])) {
      // A few older "All works" records lack is_blanket_works; the title says what they are.
      books.set(Number(x.id), { id: Number(x.id), slug: x.slug, title: x.title, blanket: x.is_blanket_works || x.title.endsWith(' — All works') })
      authors.get(Number(x.author_id))!.books.add(Number(x.id))
    }

    // ── check the input against the database ────────────────────────────────
    const problems: string[] = []
    for (const r of input.renames) {
      const a = authors.get(r.id)
      if (!a) problems.push(`author #${r.id} "${r.from}" is gone`)
      else if (a.name !== r.from) problems.push(`author #${r.id}: expected "${r.from}", found "${a.name}"`)
    }
    for (const r of input.reassign)
      if (!authors.get(r.from)?.books.has(r.book)) problems.push(`book #${r.book} is not on author #${r.from} "${r.fromName}"`)
    if (problems.length) throw new Error(`input does not match the database (already applied?):\n  ${problems.join('\n  ')}`)

    const bySlug = () => new Map([...authors.values()].map((a) => [a.slug, a]))
    const authorAliases = new Set((await rows(`select slug from author_slug_aliases`)).map((x) => x.slug))
    const oldSlugs = new Map([...authors.values()].map((a) => [a.id, a.slug]))
    const touched = new Set<number>()   // authors whose "All works" record may need a new title
    const newAuthors: { slug: string; name: string; id?: number; key: number }[] = []
    const realId = (key: number) => (key > 0 ? key : newAuthors.find((n) => n.key === key)!.id!)

    // ── renames ─────────────────────────────────────────────────────────────
    const leaving = new Set([...renames.map((r) => r.id), ...mergedFrom])
    const planned = new Map<string, number>()
    for (const r of renames) {
      const slug = slugify(r.to)
      if (!slug) { problems.push(`#${r.id}: "${r.to}" has no slug`); continue }
      const holder = bySlug().get(slug)
      if (planned.has(slug)) problems.push(`#${r.id} and #${planned.get(slug)} both become "${slug}" — add a merge`)
      else if (slug !== authors.get(r.id)!.slug && holder && holder.id !== r.id) {
        problems.push(leaving.has(holder.id)
          ? `#${r.id}: slug "${slug}" is the current slug of #${holder.id}, which also changes — order by hand`
          : `#${r.id} "${r.from}" → "${r.to}": slug "${slug}" belongs to #${holder.id} "${holder.name}" — add a merge`)
      } else if (authorAliases.has(slug)) problems.push(`#${r.id}: slug "${slug}" is an alias of another author`)
      planned.set(slug, r.id)
    }
    if (problems.length) throw new Error(`name collisions:\n  ${problems.join('\n  ')}`)

    for (const r of renames) {
      const a = authors.get(r.id)!
      const slug = slugify(r.to)
      add('authors renamed', `update authors set display_name = $2, slug = $3 where id = $1`, [r.id, r.to, slug])
      a.name = r.to
      a.slug = slug
      touched.add(r.id)
    }

    // ── books that sat under the wrong head entry ───────────────────────────
    for (const r of input.reassign) {
      let target = r.to === 'Anonymous' ? authors.get(ANONYMOUS)! : bySlug().get(slugify(r.to))
      if (!target) {
        const n = { slug: slugify(r.to), name: r.to, key: -(newAuthors.length + 1) }
        if (authorAliases.has(n.slug)) throw new Error(`new author slug ${n.slug} is an alias`)
        newAuthors.push(n)
        target = { id: n.key, slug: n.slug, name: n.name, books: new Set() }
        authors.set(n.key, target)
        add('authors created', `insert into authors (slug, display_name) values ($1, $2) returning id`, [n.slug, n.name])
      }
      const to = target.id
      if (target.books.has(r.book)) add('book_authors removed', `delete from book_authors where book_id = $1 and author_id = $2`, [r.book, r.from])
      else add('book_authors re-pointed', `update book_authors set author_id = $3 where book_id = $1 and author_id = $2`, () => [r.book, r.from, realId(to)])
      authors.get(r.from)!.books.delete(r.book)
      target.books.add(r.book)
      if (to !== ANONYMOUS) touched.add(to)
    }

    // ── records that are one person ─────────────────────────────────────────
    const aliasRows: { slug: string; author: number }[] = []
    for (const m of input.merges) {
      const from = authors.get(m.from), into = authors.get(m.into)
      if (!from || !into) throw new Error(`merge ${m.from} → ${m.into}: author missing`)
      for (const book of from.books) {
        if (into.books.has(book)) add('book_authors removed', `delete from book_authors where book_id = $1 and author_id = $2`, [book, m.from])
        else add('book_authors re-pointed', `update book_authors set author_id = $3 where book_id = $1 and author_id = $2`, [book, m.from, m.into])
        into.books.add(book)
      }
      from.books.clear()
      add('author_slug_aliases re-pointed', `update author_slug_aliases set author_id = $2 where author_id = $1`, [m.from, m.into],
        Number((await rows(`select count(*) n from author_slug_aliases where author_id = $1`, [m.from]))[0].n))
      add('authors deleted (merged)', `delete from authors where id = $1`, [m.from])
      authors.delete(m.from)
      aliasRows.push({ slug: from.slug, author: m.into })
      touched.add(m.into)
    }

    // ── records left without a book ─────────────────────────────────────────
    for (const id of new Set(input.reassign.map((r) => r.from))) {
      const a = authors.get(id)
      if (!a || a.books.size) continue
      add('authors deleted (no books left)', `delete from authors where id = $1`, [id])
      authors.delete(id)
    }

    // ── slug aliases for renamed and merged authors ─────────────────────────
    for (const r of renames) {
      const old = oldSlugs.get(r.id)!
      if (old !== slugify(r.to)) aliasRows.push({ slug: old, author: r.id })
    }
    const liveSlugs = bySlug()
    let aliasSkipped = 0
    for (const x of aliasRows) {
      if (liveSlugs.has(x.slug) || authorAliases.has(x.slug)) { aliasSkipped++; continue }
      authorAliases.add(x.slug)
      add('author_slug_aliases inserted', `insert into author_slug_aliases (slug, author_id, source) values ($1, $2, 'merge')`, [x.slug, x.author])
    }

    // ── "— All works" records: one per author, titled after them ────────────
    const bookSlugOwner = async (slug: string) => (await rows(
      `select id from books where slug = $1 union select book_id from book_slug_aliases where slug = $1`, [slug])).map((x) => Number(x.id))
    const bans = new Map<number, Ban[]>()
    for (const x of await rows(
      `select id, book_id, concat_ws('|', country_code, year_started, scope_id, region, institution) key from bans where book_id = any($1)`,
      [[...books.values()].filter((b) => b.blanket).map((b) => b.id)]))
      bans.set(Number(x.book_id), [...(bans.get(Number(x.book_id)) ?? []), { id: Number(x.id), book_id: Number(x.book_id), key: x.key }])

    const slugChanges: [string, string][] = []
    const takenBookSlugs = new Set<string>()
    for (const key of touched) {
      const a = authors.get(key)
      if (!a) continue
      const own = [...a.books].map((id) => books.get(id)!).filter((b) => b.blanket)
      if (!own.length) continue
      const title = `${a.name} — All works`
      let slug = slugBase(title)
      own.sort((x, y) => Number(y.slug === slug) - Number(x.slug === slug) || x.id - y.id)
      const [keep, ...drop] = own

      for (const d of drop) {
        for (const ban of bans.get(d.id) ?? []) {
          const twin = (bans.get(keep.id) ?? []).find((t) => t.key === ban.key)
          if (!twin) {
            add('bans moved (all-works merge)', `update bans set book_id = $2 where id = $1`, [ban.id, keep.id])
            bans.set(keep.id, [...(bans.get(keep.id) ?? []), ban])
            continue
          }
          for (const [table, col, cols] of [['ban_source_links', 'source_id', 'source_id, locator'], ['ban_reason_links', 'reason_id', 'reason_id, basis']]) {
            const n = Number((await rows(`select count(*) n from ${table} s where ban_id = $1 and not exists (select 1 from ${table} t where t.ban_id = $2 and t.${col} = s.${col})`, [ban.id, twin.id]))[0].n)
            add(`${table} copied`, `insert into ${table} (ban_id, ${cols}) select $2, ${cols} from ${table} where ban_id = $1 on conflict do nothing`, [ban.id, twin.id], n)
          }
          add('bans deleted (same event)', `delete from bans where id = $1`, [ban.id])
        }
        add('register_entries moved', `update register_entries set matched_book_id = $2 where matched_book_id = $1`, [d.id, keep.id],
          Number((await rows(`select count(*) n from register_entries where matched_book_id = $1`, [d.id]))[0].n))
        add('book_slug_aliases re-pointed', `update book_slug_aliases set book_id = $2 where book_id = $1`, [d.id, keep.id],
          Number((await rows(`select count(*) n from book_slug_aliases where book_id = $1`, [d.id]))[0].n))
        add('books deleted (all-works merge)', `delete from books where id = $1`, [d.id])
        add('book_slug_aliases inserted', `insert into book_slug_aliases (slug, book_id, source) values ($1, $2, 'legacy_slug')`, [d.slug, keep.id])
        slugChanges.push([d.slug, slug])
      }

      if (keep.title === title) continue
      const owners = (await bookSlugOwner(slug)).filter((id) => id !== keep.id && !drop.some((d) => d.id === id))
      if (owners.length || takenBookSlugs.has(slug)) slug = `${slug}-${keep.id}`
      takenBookSlugs.add(slug)
      add('books retitled (all works)', `update books set title = $2, slug = $3 where id = $1`, [keep.id, title, slug])
      if (slug !== keep.slug) {
        add('book_slug_aliases inserted', `insert into book_slug_aliases (slug, book_id, source) values ($1, $2, 'legacy_slug')`, [keep.slug, keep.id],
          (await rows(`select 1 from book_slug_aliases where slug = $1`, [keep.slug])).length ? 0 : 1)
        slugChanges.push([keep.slug, slug])
      }
    }

    // ── books whose title was read as the author name ───────────────────────
    for (const r of input.retitles) {
      const b = books.get(r.book)
      if (!b) throw new Error(`retitle: book #${r.book} is not among the loaded books`)
      const slug = slugBase(r.title)
      if ((await bookSlugOwner(slug)).some((id) => id !== b.id)) throw new Error(`retitle #${b.id}: slug ${slug} is taken`)
      add('books retitled (title was read as author)', `update books set title = $2, slug = $3, is_blanket_works = false where id = $1`, [b.id, r.title, slug])
      if (slug !== b.slug) {
        add('book_slug_aliases inserted', `insert into book_slug_aliases (slug, book_id, source) values ($1, $2, 'legacy_slug')`, [b.slug, b.id])
        slugChanges.push([b.slug, slug])
      }
    }

    // ── profiles that belong to someone else ────────────────────────────────
    for (const id of input.clearProfile)
      add('author profiles cleared', `update authors set ${PROFILE_FIELDS.map((f) => `${f} = null`).join(', ')}, social_links = default, photo_v2_checked_at = now() where id = $1`, [id])

    // ── report / apply ──────────────────────────────────────────────────────
    const counts = new Map<string, number>()
    for (const op of ops) counts.set(op.label, (counts.get(op.label) ?? 0) + op.rows)
    console.log(APPLY ? 'APPLY' : 'DRY-RUN (read only)')
    console.log(`input: ${input.renames.length} renames (${mergedFrom.size} of them end in a merge), ${input.reassign.length} books moved, ${input.merges.length} author merges`)
    console.log('\nRows:')
    for (const [k, v] of counts) console.log(`  ${String(v).padStart(5)}  ${k}`)
    console.log(`  ${String(aliasSkipped).padStart(5)}  aliases not needed (slug still in use)`)
    if (newAuthors.length) console.log(`\nNew authors: ${newAuthors.map((n) => n.name).join('; ')}`)

    if (!APPLY) {
      // PREPARE parses each write statement against the schema without running it.
      const statements = [...new Set(ops.map((op) => op.sql))]
      for (const [i, sql] of statements.entries()) await pg.query(`prepare dry_${i} as ${sql}; deallocate dry_${i}`)
      console.log(`\n${statements.length} write statements parse against the schema. Nothing was written.`)
      await pg.query('rollback')
      return
    }

    const all = [...ids, ...[...authors.keys()].filter((id) => id > 0)]
    const bookIds = [...books.keys()]
    writeFileSync(BACKUP, JSON.stringify({
      authors: await rows(`select * from authors where id = any($1)`, [all]),
      book_authors: await rows(`select * from book_authors where book_id = any($1)`, [bookIds]),
      books: await rows(`select * from books where id = any($1)`, [bookIds]),
      bans: await rows(`select * from bans where book_id = any($1)`, [bookIds]),
      ban_source_links: await rows(`select l.* from ban_source_links l join bans b on b.id = l.ban_id where b.book_id = any($1)`, [bookIds]),
      ban_reason_links: await rows(`select l.* from ban_reason_links l join bans b on b.id = l.ban_id where b.book_id = any($1)`, [bookIds]),
      register_entries: await rows(`select id, matched_book_id from register_entries where matched_book_id = any($1)`, [bookIds]),
    }))
    for (const op of ops) {
      const r = await pg.query(op.sql, op.args())
      if (r.rowCount !== op.rows) throw new Error(`${op.label}: expected ${op.rows} rows, touched ${r.rowCount}`)
      if (op.label === 'authors created') newAuthors.find((n) => n.slug === op.args()[0])!.id = Number(r.rows[0].id)
    }
    await pg.query('commit')

    // The 1774 link importer resolves books by slug.
    if (existsSync(MATCHES)) {
      let text = readFileSync(MATCHES, 'utf8')
      for (const [from, to] of slugChanges) text = text.split(`"${from}"`).join(`"${to}"`)
      writeFileSync(MATCHES, text)
    }
    console.log(`\nBackup: ${BACKUP}. Next: audit-integrity.ts, refresh materialized views, bust-changed-since.ts.`)
  } catch (e) {
    await pg.query('rollback')
    throw e
  } finally {
    await pg.end()
  }
}

main().catch((e) => { console.error(e.message ?? e); process.exit(1) })
