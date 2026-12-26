// French Interior Ministry orders against foreign publications were imported as
// orders under the 1949 youth-publications law. Wikipedia lists them under art. 14
// (abrogé) of the press law of 29 July 1881; the decree of 4 October 2004 repealed
// the 1939 text and the orders fell with it. Fixes the ban note and status.
// Dry run (rollback) unless --apply.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const WRONG = 'Article 14 of the Loi n° 49-956 du 16 juillet 1949 sur les publications destinées à la jeunesse'
const RIGHT = 'Article 14 of the press law of 29 July 1881 (foreign publications; repealed in 2004)'

async function main() {
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin')
  try {
    const { rows } = await pg.query(`select id, status, description from bans where country_code='FR' and description like '%' || $1 || '%'`, [WRONG])
    const upd = await pg.query(
      `update bans set description = replace(description, $1, $2), status = case when status='active' then 'historical' else status end
       where country_code='FR' and description like '%' || $1 || '%'`, [WRONG, RIGHT])
    if (upd.rowCount !== rows.length || rows.length !== 137) throw new Error(`expected 137, matched ${rows.length}, updated ${upd.rowCount}`)
    console.log({ notes: upd.rowCount, activeToHistorical: rows.filter((r) => r.status === 'active').length })
    if (isApply()) {
      writeFileSync('data/fr-art14-backup-2026-12-26.json', JSON.stringify(rows, null, 1))
      await pg.query('commit'); console.log('applied')
    } else { await pg.query('rollback'); console.log('rolled back') }
  } catch (e) { await pg.query('rollback'); throw e } finally { await pg.end() }
}
main().catch((e) => { console.error(e); process.exit(1) })
