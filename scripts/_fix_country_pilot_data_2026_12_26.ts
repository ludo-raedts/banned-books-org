// One-off (2026-12-26): data errors found while rewriting the country texts. --apply to write.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const RETAIL_NOT_BAN = [13106, 29815, 652, 4756] // RU: retailer/website removals or seizures, no ban
const DELETE_BANS = [29167, 600, 1093] // CN Alice 1911 (the ban was 1931); AU Spycatcher (published there); LB Persepolis (film only)
const MERGES = [{ keep: 6226, drop: 789 }, { keep: 6248, drop: 6679 }]
const IRAN_ARTICLE = 'Book censorship in Iran (Wikipedia)' // gives no years at all

async function main() {
  const pg = newPgClient(); await pg.connect()
  const q = async (sql: string, p: unknown[] = []) => (await pg.query(sql, p)).rows
  const iran = await q(`select b.id, b.book_id from bans b where country_code='IR' and year_started=1979`)
  const iranIds = iran.map((r) => r.id)
  const articleBooks = (await q(`select distinct b.book_id from bans b join ban_source_links l on l.ban_id=b.id join ban_sources s on s.id=l.source_id where b.id=any($1) and s.source_name=$2 and (select count(*) from bans x where x.book_id=b.book_id)=1`, [iranIds, IRAN_ARTICLE])).map((r) => r.book_id)
  const bookIds = [...new Set([...iran.map((r) => r.book_id), ...MERGES.flatMap((m) => [m.keep, m.drop])])]
  const banIds = [...iranIds, ...RETAIL_NOT_BAN, ...DELETE_BANS, 29585, 4876, 13108, 4732, 5036]
  const backup = {
    bans: await q('select * from bans where id=any($1) or book_id=any($2)', [banIds, MERGES.flatMap((m) => [m.keep, m.drop])]),
    books: await q('select * from books where id=any($1)', [bookIds]),
    book_authors: await q('select * from book_authors where book_id=any($1)', [MERGES.map((m) => m.drop)]),
    links: await q('select l.* from ban_source_links l join bans b on b.id=l.ban_id where b.id=any($1) or b.book_id=any($2)', [banIds, MERGES.map((m) => m.drop)]),
    reasons: await q('select l.* from ban_reason_links l join bans b on b.id=l.ban_id where b.id=any($1) or b.book_id=any($2)', [banIds, MERGES.map((m) => m.drop)]),
  }
  console.log({ iran1979: iranIds.length, iranTextBooks: articleBooks.length, retail: RETAIL_NOT_BAN.length, deleted: DELETE_BANS.length + 1, merges: MERGES.length })
  if (isApply()) {
    writeFileSync('data/country-pilot-data-backup-2026-12-26.json', JSON.stringify(backup, null, 1))
    await q('begin')
    await q('update bans set year_started=null where id=any($1)', [iranIds])
    await q(`update ban_reason_links set basis='inferred' where ban_id=any($1)`, [iranIds])
    await q(`update books set description_ban=null where id=any($1) and description_ban like '%1979%' and description_ban_status is distinct from 'source_verified'`, [articleBooks])
    await q(`update books set censorship_context=null where id=any($1) and censorship_context like '%1979%' and censorship_context_status is distinct from 'source_verified'`, [articleBooks])
    await q(`update bans set description=$2, confidence='unverified' where id=$1`, [29585, 'Source needed: the Wikipedia article cited does not list this book as banned in Iran.'])
    await q(`update bans set description=$2, confidence='unverified', year_started=null where id=$1`, [4876, 'Source needed: only the Wikipedia list says it was banned, with a citation marked as failing verification.'])
    await q(`update bans set description=$2, actor=$3 where id=$1`, [13108, "The bookseller Ranjit Udeshi was prosecuted under section 292 of the Indian Penal Code for selling an unexpurgated copy of Lady Chatterley's Lover, found in his shop in December 1959. The Supreme Court upheld the conviction on 19 August 1964.", 'Supreme Court of India'])
    await q(`update bans set action_type='restricted' where id=any($1)`, [RETAIL_NOT_BAN])
    await q('insert into ban_source_links (ban_id, source_id, locator) select 4732, source_id, locator from ban_source_links where ban_id=5036 on conflict do nothing')
    await q('delete from bans where id=any($1)', [[...DELETE_BANS, 5036]])
    for (const { keep, drop } of MERGES) {
      const [d] = await q('select slug from books where id=$1', [drop])
      // AU 1957 exists on both Sade rows: drop the duplicate before moving the rest.
      await q('delete from bans x where x.book_id=$2 and exists (select 1 from bans k where k.book_id=$1 and k.country_code=x.country_code and k.year_started is not distinct from x.year_started)', [keep, drop])
      await q('update bans set book_id=$1 where book_id=$2', [keep, drop])
      await q('delete from books where id=$1', [drop])
      await q(`insert into book_slug_aliases (slug, book_id, source) values ($1,$2,'merge') on conflict do nothing`, [d.slug, keep])
    }
    await q('commit')
    console.log('applied')
  }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
