#!/usr/bin/env tsx
// Null first_published_year on South African Index (Jacobsens, Customs Act 1955)
// books whose stored publication year is more than 10 years AFTER the ban year.
// The ban year is anchored on the Gazette list number (1956-1982); a stored year
// of 2011-2024 on a 1958 pulp title is a modern reprint/e-book year (or a
// namesake OL work) stamped by the enrichment harvest, not the first edition.
// NULL = "unknown" beats a known-wrong year (same rule as
// fix-provably-wrong-pub-years.ts). ZA Index rows = country ZA, created 2026-12-14.
//
// Re-runnable. Writes a CSV backup before changing anything.
// Usage: npx tsx --env-file=.env.local scripts/fix-za-index-pub-years.ts [--apply]
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const APPLY = isApply()
const GAP = 10

async function main() {
  const pg = newPgClient(); await pg.connect()
  const rows = (await pg.query(`
    select b.id, b.slug, b.title, b.first_published_year as pub, min(n.year_started) as ban,
           b.isbn13, b.openlibrary_work_id as wid
    from bans n join books b on b.id = n.book_id
    where n.country_code = 'ZA' and n.created_at::date = '2026-12-14'
      and n.year_started is not null and b.first_published_year > n.year_started + $1
    group by b.id order by b.id`, [GAP])).rows
  console.log(`${APPLY ? 'APPLY' : 'DRY-RUN'}: ${rows.length} ZA Index books with pub year > ban year + ${GAP}`)
  for (const r of rows.slice(0, 15)) console.log(`  #${r.id} ${r.title}: pub ${r.pub}, ZA ban ${r.ban}`)
  if (APPLY && rows.length) {
    const stamp = new Date().toISOString().slice(0, 10)
    const f = `data/za-index-pub-year-null-backup-${stamp}.csv`
    writeFileSync(f, ['id,slug,first_published_year,za_ban_year,isbn13,work_id',
      ...rows.map(r => `${r.id},${r.slug},${r.pub},${r.ban},${r.isbn13 ?? ''},${r.wid ?? ''}`)].join('\n') + '\n')
    const res = await pg.query(`update books set first_published_year = null where id = any($1::bigint[])`, [rows.map(r => r.id)])
    console.log(`nulled ${res.rowCount} (backup: ${f})`)
  }
  await pg.end()
}
main().catch(e => { console.error(e); process.exit(1) })
