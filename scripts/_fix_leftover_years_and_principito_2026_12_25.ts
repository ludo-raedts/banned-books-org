// One-off (2026-12-25): seven publication years that were reprint years, and the duplicate
// Little Prince row (same work, same Argentine dictatorship ban). --apply to write.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const YEARS: Record<number, number> = { 18551: 1937, 7875: 1986, 6428: 1974, 9462: 2001, 10974: 1904, 23341: 1849, 8125: 1958 }
const KEEP = 1656, DROP = 13828, KEEP_BAN = 27473, OLD_BAN = 1813

async function main() {
  const pg = newPgClient(); await pg.connect()
  const q = async (sql: string, p: unknown[] = []) => (await pg.query(sql, p)).rows
  const backup = {
    books: await q('select * from books where id = any($1)', [[...Object.keys(YEARS).map(Number), KEEP, DROP]]),
    bans: await q('select * from bans where book_id = any($1)', [[KEEP, DROP]]),
    links: await q('select * from ban_source_links where ban_id = any($1)', [[KEEP_BAN, OLD_BAN]]),
    reasons: await q('select * from ban_reason_links where ban_id = any($1)', [[KEEP_BAN, OLD_BAN]]),
  }
  const slugs = backup.books.filter((b) => [KEEP, DROP].includes(Number(b.id))).map((b) => [Number(b.id), b.slug])
  console.log('books', backup.books.map((b) => `${b.id} ${b.slug} ${b.first_published_year}`), 'bans', backup.bans.length, slugs)
  if (isApply()) {
    writeFileSync('data/leftover-years-principito-backup-2026-12-25.json', JSON.stringify(backup, null, 1))
    const dropSlug = backup.books.find((b) => Number(b.id) === DROP)!.slug
    await q('begin')
    for (const [id, y] of Object.entries(YEARS)) await q('update books set first_published_year=$2 where id=$1', [id, y])
    await q('insert into ban_reason_links (ban_id, reason_id) select $1, reason_id from ban_reason_links where ban_id=$2 on conflict do nothing', [KEEP_BAN, OLD_BAN])
    await q('delete from bans where id=$1', [OLD_BAN])
    await q('update bans set book_id=$2 where id=$1', [KEEP_BAN, KEEP])
    await q('delete from books where id=$1', [DROP])
    await q('insert into book_slug_aliases (slug, book_id, source) values ($1,$2,$3) on conflict do nothing', [dropSlug, KEEP, 'merge'])
    await q('commit')
    console.log('applied')
  }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
