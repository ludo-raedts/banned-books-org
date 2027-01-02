/**
 * Turkey — TYB Freedom to Publish reports 2013–2025 + Susma24.
 * Thin reader over data/turkey-bans-2027-01-02.json (build-turkey-2027-stage0.py)
 * → shared commit-lib, match-before-create via matchExistingBook + author check.
 * An existing TR ban with the same action within one year only gets the new sources.
 * Dry-run by default; --apply writes. Idempotent.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { matchExistingBook } from '../src/lib/imports/verifier'
import { slugify } from '../src/lib/imports/slugify'
import { commitParsedRow, commitNewBanForBook } from '../src/lib/imports/review-commit'
import { isApply } from './lib/cli'

const APPLY = isApply()
const RATIONALE = 'Subject of a censorship measure in Turkey, as reported by the Turkish Publishers Association or Susma24.'
type Src = { name: string; url: string; type: string }
type Ev = { year: number; action_type: 'banned' | 'restricted'; scope_slug: string; ban_status: 'active' | 'historical'; year_ended: number | null; reason_slug: string; description: string; sources: Src[] }
type Row = { idx: number; title: string; printed_title: string; original_language: string; translated: boolean; authors: string[]; pin_book_id: number | null; events: Ev[] }

const surname = (a: string) => slugify(a).split('-').pop() ?? ''

async function main() {
  const rows: Row[] = JSON.parse(readFileSync('data/turkey-bans-2027-01-02.json', 'utf8')).rows
  const pg = newPgClient()
  await pg.connect()
  const n = { create: 0, attachBook: 0, newBan: 0, sourceOnly: 0, hold: 0 }
  const held: unknown[] = []
  const touched: number[] = []
  const authorsOf = async (id: number) => (await pg.query('select a.display_name from book_authors ba join authors a on a.id = ba.author_id where ba.book_id = $1', [id])).rows.map((r) => r.display_name as string)

  for (const r of rows) {
    const extra = r.translated && r.title !== r.printed_title ? ` The Turkish edition is titled “${r.printed_title}”.` : ''
    const mine = new Set(r.authors.map(surname))
    let bookId: number | null = r.pin_book_id
    let slugOverride: string | null = null
    if (!bookId) {
      const found = await matchExistingBook({ title: r.title, englishTitle: null })
      // Different volume numbers are different books, however similar the titles.
      const digits = (t: string) => (t.match(/\d+/g) ?? []).join(",")
      const hit = found && digits((await pg.query("select title from books where id = $1", [found.id])).rows[0].title) === digits(r.title) ? found : null
      if (hit) {
        const theirs = await authorsOf(hit.id)
        if (theirs.some((a) => mine.has(surname(a)))) bookId = hit.id
        else {
          // Same title, different author: a namesake if the slug is identical, otherwise a fuzzy miss.
          const same = await pg.query('select 1 from books where slug = $1', [slugify(r.title)])
          if (same.rowCount) slugOverride = `${slugify(r.title)}-${slugify(r.authors[0])}`
          console.log(`  NAMESAKE ${r.title} (${r.authors.join(', ')}) ≠ #${hit.id} (${theirs.join(', ')})`)
        }
      }
    }
    if (!bookId) {
      // Books by the same author already in the catalogue: a person has to judge these.
      const near = await pg.query(
        `select b.id, b.title, a.display_name from books b join book_authors ba on ba.book_id = b.id join authors a on a.id = ba.author_id
         where a.slug = any($1)`, [r.authors.map((a) => slugify(a))])
      if (near.rowCount) console.log(`  REVIEW  ${r.title} (${r.authors[0]}) — same author has: ${near.rows.slice(0, 25).map((x) => `#${x.id} ${x.title}`).join(' | ')}`)
      const taken = await pg.query('select 1 from books where slug = $1', [slugOverride ?? slugify(r.title)])
      if (taken.rowCount && !slugOverride) slugOverride = `${slugify(r.title)}-${slugify(r.authors[0])}`
      if (!slugify(r.title)) { n.hold++; held.push({ title: r.title, why: 'empty slug' }); continue }
    }

    const events = [...r.events]
    if (!bookId) {
      const first = events.shift()!
      console.log(`  CREATE  ${r.title} — ${r.authors.join(', ')} [${first.year} ${first.action_type}]`)
      n.create++; n.newBan++
      if (APPLY) {
        const res = await commitParsedRow({
          title: r.title, slug_override: slugOverride, original_language: r.original_language, authors: r.authors,
          year: first.year, country_code: 'TR', scope_slug: first.scope_slug, action_type: first.action_type,
          ban_status: first.ban_status, reason_slug: first.reason_slug, description_ban: first.description + extra,
          inclusion_rationale: RATIONALE, source_name: first.sources[0].name, source_url: first.sources[0].url, source_type: first.sources[0].type,
        }, pg)
        bookId = res.book_id
        await finish(res.ban_ids[0], first)
      }
    } else {
      console.log(`  ATTACH  ${r.title} — ${r.authors.join(', ')} → #${bookId}`)
      n.attachBook++
    }
    for (const e of events) {
      const existing = bookId ? await pg.query(
        `select id, year_started from bans where book_id = $1 and country_code = 'TR' and action_type = $2 and abs(year_started - $3) <= 1
         and (scope_id = (select id from scopes where slug = $4) or (action_type = 'restricted' and scope_id in (select id from scopes where slug in ('government','retail')))) order by abs(year_started - $3) limit 1`, [bookId, e.action_type, e.year, e.scope_slug]) : { rows: [] }
      if (existing.rows.length) {
        console.log(`     +sources on ban #${existing.rows[0].id} (${existing.rows[0].year_started})`)
        n.sourceOnly++
        if (APPLY) await linkSources(existing.rows[0].id, e.sources)
        continue
      }
      n.newBan++
      if (APPLY && bookId) {
        const res = await commitNewBanForBook({
          book_id: bookId, country_code: 'TR', scope_slug: e.scope_slug, action_type: e.action_type, ban_status: e.ban_status,
          year: e.year, reason_slug: e.reason_slug, description_ban: e.description + extra,
          source_name: e.sources[0].name, source_url: e.sources[0].url, source_type: e.sources[0].type,
        }, pg)
        await finish(res.ban_id, e)
      }
    }
    if (bookId) touched.push(bookId)
  }

  async function linkSources(banId: number, sources: Src[]) {
    for (const s of sources) {
      const id = (await pg.query(
        `insert into ban_sources (source_name, source_url, source_type, verification_status, accessed_at)
         values ($1, $2, $3, 'unverified', now()) on conflict (source_url) do update set accessed_at = now() returning id`,
        [s.name, s.url, s.type])).rows[0].id
      await pg.query('insert into ban_source_links (ban_id, source_id) values ($1, $2) on conflict do nothing', [banId, id])
    }
  }
  async function finish(banId: number, e: Ev) {
    if (e.year_ended) await pg.query('update bans set year_ended = $2 where id = $1', [banId, e.year_ended])
    await linkSources(banId, e.sources)
  }

  console.log('\n', APPLY ? 'APPLIED' : 'DRY-RUN', n)
  if (APPLY) writeFileSync('data/turkey-2027-book-ids.json', JSON.stringify(touched))
  if (held.length) console.log(held)
  await pg.end()
}
main()
