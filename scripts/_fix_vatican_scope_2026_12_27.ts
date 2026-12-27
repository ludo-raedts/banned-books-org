// Moves the Vatican (country_code VA) ban rows from scope 'government' to 'church'.
// The Index is a church prohibition. Dry-run by default; --apply writes.
// Proposal: docs/drafts/vatican-scope-proposal-2026-12-27.md
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = () => q(`select s.slug, count(*)::int bans, count(distinct b.book_id)::int books
    from bans b join scopes s on s.id = b.scope_id where b.country_code = 'VA' group by 1 order by 1`)
  const scopeBooks = () => q(`select s.slug, count(distinct b.book_id)::int books
    from bans b join scopes s on s.id = b.scope_id where s.slug in ('church','government') group by 1 order by 1`)

  await q('begin')
  console.log('before VA', await tally())
  console.log('before scopes', await scopeBooks())
  const [ids] = await q(`select (select id from scopes where slug='government') gov, (select id from scopes where slug='church') church`)
  const backup = await q(`select id, scope_id from bans where country_code='VA' and scope_id=$1 order by id for update`, [ids.gov])
  const res = await pg.query(`update bans set scope_id=$2 where country_code='VA' and scope_id=$1`, [ids.gov, ids.church])
  console.log('updated', res.rowCount, 'backup rows', backup.length)
  if (res.rowCount !== backup.length) throw new Error('row count differs from backup')
  console.log('after VA', await tally())
  console.log('after scopes', await scopeBooks())

  if (isApply()) {
    writeFileSync('data/vatican-scope-backup-2026-12-27.json', JSON.stringify(backup))
    await q('commit')
    await q('select refresh_all_materialized_views()')
    console.log('committed, materialized views refreshed')
  } else {
    await q('rollback')
    console.log('DRY-RUN — nothing written')
  }
  await pg.end()
  // Only the pages that show scope or Vatican totals; the ~5,500 book pages expire normally.
  if (isApply()) await bustPaths(['/scope/church', '/scope/government', '/countries/VA', '/countries', '/'])
}
main().catch((e) => { console.error(e); process.exit(1) })
