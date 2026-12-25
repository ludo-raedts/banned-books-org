// One-off (2026-12-25): applies data/ban-year-research-2026-12-25.json (109 bans whose year was only
// the publication year). Confirmed rows get the year and a source that names the book; the rest get
// no year and a "Source needed" text, which keeps them out of page headlines. --apply to write.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

type R = { ban_id: number; slug: string; country: string; verdict: 'confirmed' | 'not_found' | 'refuted'; year: number | null; action_type?: string; note: string; source_url?: string; source_title?: string; source_publisher?: string }
const BOILERPLATE = 'because its political content, criticism of authority, or association with dissident ideas'
const CONTEXT_CLEAR = [1052, 4877, 5877, 5957]

async function main() {
  const res: R[] = JSON.parse(readFileSync('data/ban-year-research-2026-12-25.json', 'utf8'))
  const queue: { ban_id: number; year_now: number | null }[] = JSON.parse(readFileSync('data/ban-year-research-queue-2026-12-25.json', 'utf8'))
  const was = new Map(queue.map((x) => [x.ban_id, x.year_now]))
  const pg = newPgClient(); await pg.connect()
  const q = async (sql: string, p: unknown[] = []) => (await pg.query(sql, p)).rows
  const ids = res.map((r) => r.ban_id)
  const backup = {
    bans: await q('select * from bans where id = any($1)', [ids]),
    links: await q('select * from ban_source_links where ban_id = any($1)', [ids]),
    books: await q(`select id, slug, description_ban, censorship_context from books where id in (select book_id from bans where id = any($1)) or description_ban like $2`, [ids, `%${BOILERPLATE}%`]),
  }
  await q('begin')
  const n = { confirmed: 0, sourceNeeded: 0, collision: 0, banTexts: 0, contexts: 0, boilerplate: 0 }
  for (const r of res) {
    const ban = backup.bans.find((b) => Number(b.id) === r.ban_id)
    if (!ban) { console.log('missing', r.ban_id); continue }
    // 1129 repeats the KDN gazette row 25422 (MY 2009) for the same book.
    if (r.ban_id === 1129) { await q('delete from bans where id=$1', [1129]); }
    const confirmed = r.verdict === 'confirmed' && !!r.source_url
    const year = confirmed ? r.year : null
    const keepText = r.ban_id === 990
    const text = confirmed ? r.note : keepText ? ban.description : ban.description?.startsWith('Source needed') ? ban.description : `Source needed: ${r.note || 'no source found that records this ban in this country.'}`
    if (r.ban_id === 1129) {
      const [b] = await q(`update books set description_ban=null where id=$1 and description_ban like '%2008%' returning id`, [ban.book_id])
      if (b) n.banTexts++
      continue
    }
    await q('savepoint s')
    try {
      await q('update bans set year_started=$2, description=$3, confidence=$4, action_type=$5, status=$6 where id=$1', [
        r.ban_id, year, text, confirmed ? 'reported' : 'unverified',
        confirmed && r.action_type ? r.action_type : ban.action_type,
        r.verdict === 'refuted' ? 'unclear' : ban.status,
      ])
    } catch (e) {
      await q('rollback to savepoint s'); n.collision++; console.log('collision', r.ban_id, r.slug, (e as Error).message.slice(0, 80)); continue
    }
    if (confirmed) {
      const url = r.source_url!, name = `${r.source_publisher}: ${r.source_title}`
      const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at, verification_status) values ($1,$2,$3,now(),'unverified') on conflict (source_url) do update set source_url=excluded.source_url returning id`, [name, url, url.includes('wikipedia.org') ? 'wikipedia' : 'web'])
      await q('insert into ban_source_links (ban_id, source_id, locator) values ($1,$2,$3) on conflict do nothing', [r.ban_id, s.id, null])
      await q(`delete from ban_source_links where ban_id=$1 and source_id <> $2 and source_id in (select id from ban_sources where source_url like 'https://en.wikipedia.org/wiki/List_of_books_banned_by_governments%')`, [r.ban_id, s.id])
      n.confirmed++
    } else n.sourceNeeded++
    // Book-level texts that state the publication year as the ban year.
    const old = was.get(r.ban_id)
    const book = backup.books.find((b) => String(b.id) === String(ban.book_id))
    if (book && old && year !== old && ![1100, 1101].includes(r.ban_id) && book.description_ban?.includes(String(old))) {
      n.banTexts += (await pg.query('update books set description_ban=null where id=$1 and description_ban is not null', [book.id])).rowCount ?? 0
    }
    if (book && CONTEXT_CLEAR.includes(r.ban_id)) {
      n.contexts += (await pg.query('update books set censorship_context=null where id=$1 and censorship_context is not null and censorship_context_status is distinct from \'source_verified\'', [book.id])).rowCount ?? 0
    }
  }
  n.boilerplate = (await pg.query('update books set description_ban=null where description_ban like $1', [`%${BOILERPLATE}%`])).rowCount ?? 0
  console.log(n)
  if (isApply()) {
    writeFileSync('data/ban-year-research-backup-2026-12-25.json', JSON.stringify(backup, null, 1))
    await q('commit'); console.log('applied')
  } else await q('rollback')
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
