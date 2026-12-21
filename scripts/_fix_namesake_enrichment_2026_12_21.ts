#!/usr/bin/env tsx
// One-off (2026-12-21): namesake / wrong-object residue found by eye in the
// enrich-new-2026-12-21 run (sample review of 63 covers + 68 bios).
//  • author 34999 "Khalil Gibran" = Khalil Gibran MUHAMMAD (b. 1972, historian) → the book
//    (The Madman…, #40455) belongs to Kahlil Gibran #702; fold 34999 into 702 + alias row
//  • authors 35105 Robert Olson (basketball coach Lute Olson), 35115 James Pearson (rock climber),
//    35151 Josef Fischer (German Jesuit cartographer), 35223 Josef Šusta (aquaculturist b. 1835):
//    bio/photo/dates belong to a namesake → cleared, check stamps set so enrichment does not refill
//  • author 35231 Edvard Valenta: death_year 1971 → 1978 (the stored bio says 1978)
//  • book 40448: cover is the ISIS flag (Wikimedia) → cover cleared; books 40550 (Midnight Express)
//    and 40552 (Durchs wilde Kurdistan): description is about the FILM → cleared
// JSON backup first. Usage: npx tsx --env-file=.env.local scripts/_fix_namesake_enrichment_2026_12_21.ts [--apply]
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const APPLY = isApply()
const CLEAR_AUTHORS = [35105, 35115, 35151, 35223]
const CLEAR_DESC_BOOKS = [40550, 40552]
const COVER_BOOK = 40448

async function main() {
  const pg = newPgClient(); await pg.connect()
  const authors = (await pg.query(`select * from authors where id = any($1::bigint[])`, [[34999, ...CLEAR_AUTHORS, 35231]])).rows
  const books = (await pg.query(`select id, cover_url, cover_checked_at, description_book, description_source_type, description_source_url from books where id = any($1::bigint[])`, [[COVER_BOOK, ...CLEAR_DESC_BOOKS, 40455]])).rows
  const ba = (await pg.query(`select * from book_authors where author_id = 34999`)).rows
  console.log(`${APPLY ? 'APPLY' : 'DRY-RUN'}: ${authors.length} authors, ${books.length} books, ${ba.length} book_authors row(s) on 34999`)
  if (!APPLY) { await pg.end(); return }
  writeFileSync('data/namesake-enrichment-backup-2026-12-21.json', JSON.stringify({ authors, books, bookAuthors: ba }, null, 1))
  await pg.query('begin')
  try {
    // Gibran fold: 34999 → 702 (book 40455 moves, alias keeps the slug alive)
    await pg.query(`insert into book_authors (book_id, author_id, role) select book_id, 702, role from book_authors where author_id = 34999 on conflict do nothing`)
    await pg.query(`delete from book_authors where author_id = 34999`)
    await pg.query(`insert into author_slug_aliases (slug, author_id, source) values ('khalil-gibran', 702, 'merge') on conflict do nothing`)
    await pg.query(`delete from authors where id = 34999`)
    const a = await pg.query(`update authors set bio = null, bio_source_type = null, bio_source_url = null, birth_year = null, death_year = null,
      birth_country = null, birth_month = null, birth_day = null, photo_url = null, wikidata_id = null, website_url = null,
      photo_v2_checked_at = now(), links_checked_at = now(), ol_checked_at = coalesce(ol_checked_at, now())
      where id = any($1::bigint[])`, [CLEAR_AUTHORS])
    await pg.query(`update authors set death_year = 1978 where id = 35231`)
    await pg.query(`update books set cover_url = null, cover_status = null, cover_checked_at = now() where id = $1`, [COVER_BOOK])
    const d = await pg.query(`update books set description_book = null, description_source_type = null, description_source_url = null where id = any($1::bigint[])`, [CLEAR_DESC_BOOKS])
    await pg.query('commit')
    console.log(`Gibran folded into 702; cleared ${a.rowCount} namesake authors; Valenta death_year fixed; cover cleared on ${COVER_BOOK}; ${d.rowCount} film descriptions cleared`)
  } catch (e) { await pg.query('rollback'); throw e }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
