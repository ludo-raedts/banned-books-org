#!/usr/bin/env tsx
// NULL first_published_year where it lies more than 50 years AFTER the book's earliest ban (any
// country/scope). Government bans can predate publication for real (samizdat, posthumous release),
// but never by half a century: a gap that large is a modern reprint / e-book / translation year
// stamped by the enrichment harvest (Vatican Index titles on "2023", Malayan periodicals on "2021",
// Spanish Inquisition-era titles on "1994"). NULL = unknown beats a known-wrong year.
// Rule shared with src/lib/enrich/pub-year-guard.ts (PUB_YEAR_CEILING_ANY_SQL), so enrich-ol-harvest
// will not write such a year back. Re-runnable; CSV backup before changing anything.
// Usage: npx tsx --env-file=.env.local scripts/fix-implausible-pub-years.ts [--apply]
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { PUB_YEAR_CEILING_ANY_SQL } from '../src/lib/enrich/pub-year-guard'
import { isApply } from './lib/cli'

const APPLY = isApply()
async function main() {
  const pg = newPgClient(); await pg.connect()
  const rows = (await pg.query(`
    with c as (${PUB_YEAR_CEILING_ANY_SQL})
    select b.id, b.slug, b.title, b.first_published_year as pub, c.ceiling - 50 as first_ban
    from books b join c on c.book_id = b.id
    where b.first_published_year > c.ceiling order by b.id`)).rows
  console.log(`${APPLY ? 'APPLY' : 'DRY-RUN'}: ${rows.length} books with a publication year >50 years after their first ban`)
  if (APPLY && rows.length) {
    const f = `data/implausible-pub-year-null-backup-${new Date().toISOString().slice(0, 10)}.csv`
    writeFileSync(f, ['id,slug,first_published_year,first_ban', ...rows.map((r) => `${r.id},${r.slug},${r.pub},${r.first_ban}`)].join('\n') + '\n')
    const res = await pg.query(`update books set first_published_year = null where id = any($1::bigint[])`, [rows.map((r) => r.id)])
    console.log(`nulled ${res.rowCount} (backup: ${f})`)
  }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
