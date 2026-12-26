// One-off (2026-12-26): the country page renders Markdown and the dated footnote only after the release.
// --plain: readable text for the old code (no asterisks, footnote sentence appended). Default: the Markdown texts. --apply to write.
import { readFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const FOOTNOTE = 'Written in December 2026. The database keeps growing, so the numbers in this text may differ from the current figures.'

async function main() {
  const texts: Record<string, string> = JSON.parse(readFileSync('data/country-descriptions-v2-2026-12-26.json', 'utf8'))
  const plain = process.argv.includes('--plain')
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin')
  let n = 0
  for (const [code, text] of Object.entries(texts)) {
    const value = plain ? `${text.replace(/\*+/g, '')}\n\n${FOOTNOTE}` : text
    n += (await pg.query('update countries set description=$2 where code=$1', [code, value])).rowCount ?? 0
  }
  console.log({ plain, updated: n })
  await pg.query(isApply() ? 'commit' : 'rollback'); console.log(isApply() ? 'applied' : 'rolled back')
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
