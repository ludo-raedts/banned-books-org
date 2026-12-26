// One-off (2026-12-26): a namesake attribution and duplicate titles found while rewriting country texts. --apply to write.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

// NZ "Little Sister Club 2" (banned for sexualising minors) carried Ann M. Martin and the blurb of her children's book.
const NAMESAKE = 7532
// [keep, drop] book ids: same work entered twice (transliteration or second title).
const MERGES: [number, number][] = [
  [16991, 40465], [16846, 40466], [16989, 40467], [16985, 40468], [16990, 40469], [16986, 40470],
  [16992, 40471], [16984, 40472], [16848, 40473], [16993, 40474], [16847, 40475],
  [16965, 16973], [16681, 40497], [16682, 40498], [1074, 6373], [6389, 40484], [706, 6230],
  [158, 861], [799, 603], [860, 16967],
]
// Books that ended up with two rows for the same country: keep the dated one.
const SAME_BOOK_BANS = [1077, 855]

async function main() {
  const pg = newPgClient(); await pg.connect()
  const q = async (sql: string, p: unknown[] = []) => (await pg.query(sql, p)).rows
  const all = [NAMESAKE, ...SAME_BOOK_BANS, ...MERGES.flat()]
  const backup = {
    books: await q('select * from books where id=any($1)', [all]),
    bans: await q('select * from bans where book_id=any($1)', [all]),
    book_authors: await q('select * from book_authors where book_id=any($1)', [all]),
    links: await q('select l.* from ban_source_links l join bans b on b.id=l.ban_id where b.book_id=any($1)', [all]),
    reasons: await q('select l.* from ban_reason_links l join bans b on b.id=l.ban_id where b.book_id=any($1)', [all]),
  }
  if (backup.books.length !== all.length) throw new Error(`expected ${all.length} books, found ${backup.books.length}`)

  const fold = async (from: number, into: number) => {
    await q('insert into ban_source_links (ban_id, source_id, locator) select $1, source_id, locator from ban_source_links where ban_id=$2 on conflict do nothing', [into, from])
    await q('insert into ban_reason_links (ban_id, reason_id) select $1, reason_id from ban_reason_links where ban_id=$2 on conflict do nothing', [into, from])
    await q('delete from bans where id=$1', [from])
  }
  // Fold the duplicate ban rows per country on one book into the dated one.
  const dedupe = async (bookId: number) => {
    const dups = await q(`select d.id drop_id, k.id keep_id from bans d join lateral (select id from bans k where k.book_id=d.book_id and k.country_code=d.country_code order by (year_started is null), id limit 1) k on k.id<>d.id where d.book_id=$1`, [bookId])
    for (const { drop_id, keep_id } of dups) await fold(drop_id, keep_id)
    return dups.length
  }

  await q('begin')
  let dupBans = 0
  await q('delete from book_authors where book_id=$1', [NAMESAKE])
  await q(`update books set description_book=null, description_ban=null, censorship_context=null, cover_url=null, isbn13=null, bookshop_isbn13=null, openlibrary_work_id=null, first_published_year=null, genres='{}' where id=$1`, [NAMESAKE])
  await q('insert into book_authors (book_id, author_id) values ($1, 4391) on conflict do nothing', [NAMESAKE]) // "Unknown"
  for (const [keep, drop] of MERGES) {
    const [d] = await q('select slug from books where id=$1', [drop])
    // Fold a ban the kept book already has for that country; move the rest (unique per book/country/year).
    for (const x of await q('select id, country_code from bans where book_id=$1', [drop])) {
      const [k] = await q('select id from bans where book_id=$1 and country_code=$2 order by (year_started is null), id limit 1', [keep, x.country_code])
      if (k) { await fold(x.id, k.id); dupBans++ }
      else await q('update bans set book_id=$1 where id=$2', [keep, x.id])
    }
    await q('delete from books where id=$1', [drop])
    await q(`insert into book_slug_aliases (slug, book_id, source) values ($1,$2,'merge') on conflict do nothing`, [d.slug, keep])
  }
  for (const id of SAME_BOOK_BANS) dupBans += await dedupe(id)
  console.log({ merges: MERGES.length, duplicateBanRows: dupBans, namesake: 1 })
  if (isApply()) {
    writeFileSync('data/country-rollout-data-backup-2026-12-26.json', JSON.stringify(backup, null, 1))
    await q('commit'); console.log('applied')
  } else { await q('rollback'); console.log('rolled back') }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
