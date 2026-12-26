// Serials from the Malaysian gazette that are not books (verdicts in
// data/kdn-periodicals-check-2026-12-26.json). Deleting a book cascades to its
// bans and links; everything is backed up first. Dry run unless --apply.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

async function main() {
  const ids: number[] = JSON.parse(readFileSync('data/kdn-periodicals-delete-ids-2026-12-26.json', 'utf8'))
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin')
  try {
    const q = async (sql: string) => (await pg.query(sql, [ids])).rows
    if ((await q(`select 1 from bans where book_id=any($1::bigint[]) and country_code<>'MY'`)).length) throw new Error('a ban outside Malaysia')
    const backup = {
      books: await q('select * from books where id=any($1::bigint[])'),
      book_authors: await q('select * from book_authors where book_id=any($1::bigint[])'),
      bans: await q('select * from bans where book_id=any($1::bigint[])'),
      ban_source_links: await q('select l.* from ban_source_links l join bans n on n.id=l.ban_id where n.book_id=any($1::bigint[])'),
      ban_reason_links: await q('select l.* from ban_reason_links l join bans n on n.id=l.ban_id where n.book_id=any($1::bigint[])'),
    }
    const r = await pg.query('delete from books where id=any($1::bigint[])', [ids])
    if (r.rowCount !== ids.length) throw new Error(`deleted ${r.rowCount}, expected ${ids.length}`)
    console.log({ books: r.rowCount, bans: backup.bans.length })
    if (isApply()) {
      writeFileSync('data/kdn-periodicals-backup-2026-12-26.json', JSON.stringify(backup))
      await pg.query('commit'); console.log('applied')
    } else { await pg.query('rollback'); console.log('rolled back') }
  } catch (e) { await pg.query('rollback'); throw e } finally { await pg.end() }
}
main().catch((e) => { console.error(e); process.exit(1) })
