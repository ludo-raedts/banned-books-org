// One-off (2026-12-26): "We list N titles" after removing doubtful rows. --apply to write.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const FILE = 'data/country-descriptions-v2-2026-12-26.json'
const EDITS: [string, string, string][] = [
  ['PK', '21', '20'], ['MY', '3,010', '3,009'], ['NZ', '210', '209'], ['CN', '60', '59'],
  ['ES', '78', '77'], ['PH', '12', '11'], ['ZA', '3,313', '3,312'],
  ['ET', 'five', 'four'],
]

const ONLY = process.argv.find((a) => a.startsWith('--only='))?.slice(7)

async function main() {
  const t: Record<string, string> = JSON.parse(readFileSync(FILE, 'utf8'))
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin')
  for (const [c, from, to] of EDITS.filter((e) => !ONLY || e[0] === ONLY)) {
    const old = t[c]
    t[c] = old.replace(`We list ${from} titles`, `We list ${to} titles`)
    if (t[c] === old) throw new Error(`${c}: sentence not found`)
    const u = await pg.query('update countries set description=$3 where code=$1 and description=$2', [c, old, t[c]])
    if (u.rowCount !== 1) throw new Error(`${c}: ${u.rowCount} rows`)
  }
  console.log('countries', EDITS.filter((e) => !ONLY || e[0] === ONLY).length)
  if (isApply()) { writeFileSync(FILE, JSON.stringify(t, null, 1)); await pg.query('commit') } else await pg.query('rollback')
  await pg.end()
  if (isApply()) await bustPaths(EDITS.filter((e) => !ONLY || e[0] === ONLY).map(([c]) => `/countries/${c.toLowerCase()}`))
}
main().catch((e) => { console.error(e); process.exit(1) })
