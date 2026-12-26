// One-off (2026-12-26): country texts that the record corrections made wrong. --apply to write.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const FILE = 'data/country-descriptions-v2-2026-12-26.json'
const EDITS: [string, string, string][] = [
  ['VE', 'We list three titles for Venezuela, dated from 1952 to 2005. The third, *Don Quixote* in 2005, rests only on a Wikipedia list that gives no details, and we have not been able to confirm it.', 'We list two titles for Venezuela, dated from 1952 to 1989.'],
  ['IL', 'We list 29 titles', 'We list 28 titles'],
  ['IL', " One 2012 entry, *The Color Purple*, was the author's own refusal of an Israeli edition and not a ban.", ''],
  ['SE', 'dated from 1884 to 2011', 'dated from 1884 to 2012'],
  ['SE', "and in 2011 a Stockholm cultural centre removed *Tintin in the Congo* from its children's section, which was not a national ban.", 'and in 2012 a youth library in Stockholm briefly took the Tintin albums off its shelves, which was not a national ban.'],
  ['CH', 'convicted two people for distributing *The Protocols of the Elders of Zion*.', 'convicted two people for distributing *The Protocols of the Elders of Zion*; they were acquitted on appeal in 1937.'],
  ['NZ', 'For one of them we have no source yet.', 'For two of them we have no source yet.'],
  ['PH', 'dated from 1887 to 2022.', 'dated from 1887 to 2022. For one of them we have no source yet.'],
  ['SA', 'For ten of them', 'For eleven of them'],
  ['BD', "The earliest date, 1924 for *Rangila Rasul*, predates the state of Bangladesh; the other dated bans run from 1988 to 2003, and several entries are undated.", 'The dated bans run from 1988 to 2003, and several entries are undated. For one of them we have no source yet.'],
  ['MW', "their ban year is unknown, and 1968 is a placeholder.", 'their ban year is unknown.'],
  ['AR', 'dated from 1959 to 1983.', 'the dated entries running from 1959 to 1979.'],
  ['AR', 'The catalogue often gives no date for an individual ban, so most entries dated 1976 should be read as belonging to the dictatorship period rather than to that year.', 'The catalogue often gives no date for an individual ban, so most of these entries carry no year.'],
  ['UY', 'We list three titles for Uruguay, all dated 1973:', 'We list three titles for Uruguay:'],
]

async function main() {
  const t: Record<string, string> = JSON.parse(readFileSync(FILE, 'utf8'))
  for (const [c, from, to] of EDITS) {
    if (!t[c].includes(from)) throw new Error(`${c}: not found: ${from}`)
    t[c] = t[c].replace(from, to)
  }
  const codes = [...new Set(EDITS.map((e) => e[0]))]
  for (const c of codes) console.log(c, '|', t[c].split('\n\n').pop())
  if (!isApply()) return
  writeFileSync(FILE, JSON.stringify(t, null, 1))
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin')
  for (const c of codes) await pg.query('update countries set description=$2 where code=$1', [c, t[c]])
  await pg.query('commit'); await pg.end(); console.log('applied', codes.length)
}
main().catch((e) => { console.error(e); process.exit(1) })
