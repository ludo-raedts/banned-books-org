// One-off (2026-12-26): reword the 160 "Source needed" ban notes to "Unconfirmed: ...". --apply to write.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

async function main() {
  const rows: { ban_id: string; slug: string; old: string; new: string }[] = JSON.parse(readFileSync('data/unconfirmed-wording-proposal-2026-12-26.json', 'utf8'))
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin')
  for (const r of rows) {
    const u = await pg.query('update bans set description=$1 where id=$2 and description=$3', [r.new, r.ban_id, r.old])
    if (u.rowCount !== 1) throw new Error(`ban ${r.ban_id}: ${u.rowCount} rows`)
  }
  const left = (await pg.query("select count(*) filter (where description ilike 'source needed%')::int old, count(*) filter (where description like 'Unconfirmed:%')::int new from bans")).rows[0]
  const paths = (await pg.query('select distinct k.slug, lower(b.country_code) c from bans b join books k on k.id=b.book_id where b.id = any($1)', [rows.map((r) => r.ban_id)])).rows
  console.log(rows.length, left)
  if (isApply()) {
    writeFileSync('data/unconfirmed-wording-backup-2026-12-26.json', JSON.stringify(rows.map((r) => ({ ban_id: r.ban_id, description: r.old }))))
    await pg.query('commit')
  } else await pg.query('rollback')
  await pg.end()
  if (isApply()) await bustPaths([...new Set(paths.flatMap((p) => [`/books/${p.slug}`, `/countries/${p.c}`]))])
}
main().catch((e) => { console.error(e); process.exit(1) })
