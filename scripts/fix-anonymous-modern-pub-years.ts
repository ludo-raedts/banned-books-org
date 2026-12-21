#!/usr/bin/env tsx
// NULL first_published_year on books credited ONLY to "Anonymous" / "Various Authors" whose stored year is
// ≥1995 and more than 10 years after the earliest ban. These are periodicals and generic one-word titles
// (Men Only, Club International, Hello, Gallery, Brut…) banned in MY/FR/IE; the stored year comes from a
// namesake or a modern edition found by title search, so it says nothing about the banned item.
// Translations of named authors (Ma Jian, Dowlatabadi…) are NOT touched: there the year is the English
// edition while the ban hit the original — real granularity noise, not an error.
// Re-runnable; CSV backup first. Usage: npx tsx --env-file=.env.local scripts/fix-anonymous-modern-pub-years.ts [--apply]
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const APPLY = isApply()
async function main() {
  const pg = newPgClient(); await pg.connect()
  const rows = (await pg.query(`
    select b.id, b.slug, b.title, b.first_published_year as pub, min(n.year_started) as ban, b.isbn13, b.openlibrary_work_id as wid
    from books b join bans n on n.book_id = b.id
    where n.year_started is not null and b.first_published_year is not null
    group by b.id
    having b.first_published_year > min(n.year_started) + 10 and b.first_published_year >= 1995
      and exists (select 1 from book_authors ba where ba.book_id = b.id)
      and not exists (select 1 from book_authors ba join authors a on a.id = ba.author_id
                      where ba.book_id = b.id and a.display_name !~* '^(anonymous|various authors?|unknown)$')
    order by b.id`)).rows
  console.log(`${APPLY ? 'APPLY' : 'DRY-RUN'}: ${rows.length} anonymous-author books with a modern year >10y after the ban`)
  if (APPLY && rows.length) {
    const f = `data/anonymous-pub-year-null-backup-${new Date().toISOString().slice(0, 10)}.csv`
    writeFileSync(f, ['id,slug,first_published_year,first_ban,isbn13,work_id', ...rows.map((r) => `${r.id},${r.slug},${r.pub},${r.ban},${r.isbn13 ?? ''},${r.wid ?? ''}`)].join('\n') + '\n')
    const res = await pg.query(`update books set first_published_year = null where id = any($1::bigint[])`, [rows.map((r) => r.id)])
    console.log(`nulled ${res.rowCount} (backup: ${f})`)
  }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
