// One-off: rows where the ban predates publication. Applies data/ban-year-proposal-2026-12-26.json.
// Every write checks the old value; a mismatch aborts the whole run. Dry run (rollback) unless --apply.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

type P = { ban_id: string; book_id: string; slug: string; old_pub: number; old_year: number; new_pub: number | null | 'keep' | 'ask'; new_year: number | null | 'keep' | 'ask' }

async function main() {
  const all: P[] = JSON.parse(readFileSync('data/ban-year-proposal-2026-12-26.json', 'utf8'))
  const todo = all.filter((p) => p.new_pub !== 'ask' && !(p.new_pub === 'keep' && p.new_year === 'keep'))
  const pg = newPgClient(); await pg.connect()
  const backup = todo.map(({ ban_id, book_id, old_pub, old_year }) => ({ ban_id, book_id, old_pub, old_year }))
  let pubs = 0, years = 0
  const done = new Set<string>()
  await pg.query('begin')
  try {
    for (const p of todo) {
      if (p.new_pub !== 'keep' && !done.has(String(p.book_id))) {
        const r = await pg.query('update books set first_published_year=$1 where id=$2 and first_published_year=$3', [p.new_pub, p.book_id, p.old_pub])
        if (r.rowCount !== 1) throw new Error(`book ${p.slug}: first_published_year is no longer ${p.old_pub}`)
        done.add(String(p.book_id)); pubs++
      }
      if (p.new_year !== 'keep') {
        const r = await pg.query('update bans set year_started=$1 where id=$2 and year_started=$3', [p.new_year, p.ban_id, p.old_year])
        if (r.rowCount !== 1) throw new Error(`ban ${p.ban_id} (${p.slug}): year_started is no longer ${p.old_year}`)
        years++
      }
    }
    console.log({ booksPubYear: pubs, banYears: years, leftAlone: all.length - todo.length })
    if (isApply()) {
      writeFileSync('data/ban-year-backup-2026-12-26.json', JSON.stringify(backup, null, 1))
      await pg.query('commit'); console.log('applied')
    } else { await pg.query('rollback'); console.log('rolled back') }
  } catch (e) { await pg.query('rollback'); throw e } finally { await pg.end() }
}
main().catch((e) => { console.error(e); process.exit(1) })
