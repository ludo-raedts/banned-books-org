// One-off (2026-12-26): country texts must count what the page lists, and say how many titles have no source yet. --apply to write.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const FILE = 'data/country-descriptions-v2-2026-12-26.json'
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const num = (n: number) => (n <= 12 ? WORDS[n] : n.toLocaleString('en'))

async function main() {
  const next: Record<string, string> = JSON.parse(readFileSync(FILE, 'utf8'))
  const pg = newPgClient(); await pg.connect()
  const rows = (await pg.query(`select country_code c, count(distinct book_id)::int listed,
    count(distinct book_id) filter (where coalesce(description,'') not ilike 'source needed%')::int sourced from bans group by 1`)).rows
  const by = Object.fromEntries(rows.map((r) => [r.c, r]))
  const changed: string[] = []
  for (const [code, text] of Object.entries(next)) {
    const { listed, sourced } = by[code]
    const missing = listed - sourced
    if (!missing || code === 'ER') continue
    const re = /(We list )([\d,]+|[a-z]+)( titles?)([^\n]*?\.)(?=\s|$)/
    if (!re.test(text)) throw new Error(`${code}: no count sentence`)
    next[code] = text.replace(re, (_, a, _n, t, rest) => `${a}${num(listed)}${t.replace(/s?$/, listed === 1 ? '' : 's')}${rest} For ${missing === 1 ? 'one of them' : `${num(missing)} of them`} we have no source yet.`)
    changed.push(`${code} ${sourced}→${listed}`)
  }
  console.log(changed.length, changed.join(', '))
  console.log(next.IR.split('\n\n').pop())
  if (isApply()) {
    writeFileSync(FILE, JSON.stringify(next, null, 1))
    await pg.query('begin')
    for (const code of changed.map((c) => c.split(' ')[0])) await pg.query('update countries set description=$2 where code=$1', [code, next[code]])
    await pg.query('commit'); console.log('applied')
  }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
