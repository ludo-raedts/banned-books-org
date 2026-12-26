// One-off (2026-12-26): drop "For N of them we have no source yet." from country texts (owner's call:
// every title came from a recorded mention; the flag stays on the ban rows). --apply to write.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const FILE = 'data/country-descriptions-v2-2026-12-26.json'
const RE = / For [\w,]+ of them we have no source yet\./g

async function main() {
  const t: Record<string, string> = JSON.parse(readFileSync(FILE, 'utf8'))
  const pg = newPgClient(); await pg.connect()
  const rows = (await pg.query('select code, description from countries where description ~ $1', ['of them we have no source yet'])).rows
  console.log('countries:', rows.length)
  if (isApply()) {
    await pg.query('begin')
    for (const r of rows) {
      const next = r.description.replace(RE, '')
      const u = await pg.query('update countries set description=$2 where code=$1 and description=$3', [r.code, next, r.description])
      if (u.rowCount !== 1) throw new Error(r.code)
      t[r.code] = next
    }
    await pg.query('commit')
    writeFileSync(FILE, JSON.stringify(t, null, 1))
  }
  const left = (await pg.query("select count(*)::int n from countries where description ilike '%no source%'")).rows[0].n
  console.log('left with "no source":', left)
  await pg.end()
  if (isApply()) await bustPaths(rows.map((r) => `/countries/${r.code.toLowerCase()}`))
}
main().catch((e) => { console.error(e); process.exit(1) })
