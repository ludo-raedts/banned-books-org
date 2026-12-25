// One-off (2026-12-25): country texts fact-checked in the content audit; backup first. --apply to write.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

async function main() {
  const next: Record<string, { description: string }> = JSON.parse(readFileSync('data/country-descriptions-2026-12-25.json', 'utf8'))
  const pg = newPgClient(); await pg.connect()
  const rows = (await pg.query('select code, description from countries where code = any($1)', [Object.keys(next)])).rows
  for (const r of rows) {
    const n = next[r.code].description
    console.log(r.code, r.description?.length, '->', n.length, n.length < 120 ? `SHORT: ${n}` : '')
  }
  console.log(`${rows.length} of ${Object.keys(next).length} found`)
  if (isApply()) {
    writeFileSync('data/country-descriptions-backup-2026-12-25.json', JSON.stringify(rows, null, 1))
    await pg.query('begin')
    for (const r of rows) await pg.query('update countries set description=$2 where code=$1', [r.code, next[r.code].description])
    await pg.query('commit')
    console.log('applied')
  }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
