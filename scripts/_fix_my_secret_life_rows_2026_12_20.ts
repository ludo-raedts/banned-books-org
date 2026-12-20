#!/usr/bin/env tsx
// _fix_my_secret_life_rows_2026_12_20.ts — one-off, by hand, cited.
//
// Follow-up to _fix_title_year_2026_12_20.ts: the two other rows around
// "Walter"'s memoir *My Secret Life* (#6496).
//
// ── A. Book 12813 "MY Secret Life Part Two" — SAME WORK, MERGED INTO #6496 ───
// One KDN ban (id 25156, gazetted 2004-10-14, P.U. (A) 349, publisher
// "BOOK-OF-THE-MONTH CLUB, NEW YORK"). The row was credited to "Anonymous" and
// dated 2016 because enrichment matched a CreateSpace reprint
// (isbn13 9781534927490, "My Secret Life, Volumes I to III", 2016), a year a
// 2004 ban cannot follow. Its own archive.org scan
// (mysecretlifepart0000unse_m3z0) is "My Secret Life Part Two", Anonymous, 1966:
// the second part of the two-part American edition of Walter's memoir. Same
// work as #6496, which already carries the KDN bans of 1971 and 1991 on the
// Grove Press edition.
// Merge per scripts/README.md §3 (template: _merge_mon_combat_into_mein_kampf):
// the ban is MOVED (three distinct gazette orders, so no dedup), the dropped
// slug gets a book_slug_aliases row, nothing else is copied: every enrichment
// field on the dropped row belongs to the 2016 reprint. The gazetted title is
// kept in the moved ban's description.
//
// ── B. Book 7293 "Walter—My Secret Life" — KRONHAUSEN EDITION, ROW REPAIRED ──
// A different publication, kept as its own row: the edition prepared by Drs
// Eberhard and Phyllis Kronhausen, Polybooks, London, 1967, which New Zealand's
// Indecent Publications Tribunal restricted to adults in 1968 under exactly
// this title (Perry 1980, p. 43, via Wikipedia's list).
//   Sources: https://archive.org/details/waltermysecretli0000unse
//              (creator "drs eberhard and phyllis kronhausen", publisher
//               "polybooks ltd", date 1967)
//            https://en.wikipedia.org/wiki/Eberhard_and_Phyllis_Kronhausen
//              (bibliography: as editors, Polybooks London 1967; life dates)
//            https://en.wikipedia.org/wiki/List_of_books_banned_in_New_Zealand
// Fixes:
//   · first_published_year NULL → 1967.
//   · isbn13 9780373793501 → NULL. That ISBN is "My Secret Life (Harlequin
//     Blaze)", Harlequin, 2007 (openlibrary.org/isbn/9780373793501.json), an
//     unrelated romance. A 1967 Polybooks book predates ISBNs. Stamped
//     isbn_status='not_found' so enrich-isbn does not retry.
//   · bookshop_isbn13 9781443426916 → NULL, bookshop_status 'not_found'. That
//     is HarperCollins 2013, "My Secret Life, Vol. 1-3": Walter's text, not
//     this edition.
//   · description_book was the blurb of OL work OL264676W (#6496's work, the
//     desc-url contamination class). Replaced by a short cited description,
//     description_source_type='manual' (sticky).
//   · NZ ban 5831 had no description: add the tribunal's 1968 restriction.
//   · Author 5553 "Eberhard" (slug `eberhard`) is Eberhard Kronhausen
//     (OL240329A says so; birth_year 1915 already matches): display_name and
//     slug corrected, old slug aliased, death_year 2009. Author 5554 Phyllis
//     Kronhausen: death_year 2012. Both carry ol_checked_at, so the OL
//     enricher leaves them alone.
//
// Usage:
//   pnpm tsx --env-file=.env.local scripts/_fix_my_secret_life_rows_2026_12_20.ts            # dry-run
//   pnpm tsx --env-file=.env.local scripts/_fix_my_secret_life_rows_2026_12_20.ts --apply

import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const APPLY = isApply()
const KEEP = 6496
const DROP = 12813
const KRON = 7293
const DROP_BAN = 25156
const NZ_BAN = 5831
const EBERHARD = 5553
const PHYLLIS = 5554

const CURATED = ['bbw_featured_selections', 'reading_club_classics', 'reading_club_currently_challenged', 'reading_club_international', 'reading_club_theme_books', 'reading_club_young_readers', 'bluesky_daily_picks']

const GAZETTE_NOTE = ' Listed in the gazette as "My Secret Life Part Two".'

const KRON_DESCRIPTION =
  'An edition of the anonymous Victorian sexual memoir My Secret Life, prepared by the American sexologists Eberhard and Phyllis Kronhausen and published in London by Polybooks in 1967. The memoir itself, by an author known only as “Walter”, was first printed privately in eleven volumes from about 1888.'
const KRON_DESCRIPTION_SOURCE = 'https://en.wikipedia.org/wiki/Eberhard_and_Phyllis_Kronhausen'

const NZ_BAN_DESCRIPTION =
  'Restricted to readers aged 18 and over by New Zealand’s Indecent Publications Tribunal in 1968 (Perry 1980, p. 43, as cited in Wikipedia’s list of books banned in New Zealand).'

function must(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`guard failed: ${msg}`)
}

async function main() {
  console.log(APPLY ? 'APPLY' : 'DRY-RUN')
  const pg = newPgClient()
  await pg.connect()
  try {
    const one = async (sql: string, p: unknown[]) => (await pg.query(sql, p)).rows[0]
    const all = async (sql: string, p: unknown[]) => (await pg.query(sql, p)).rows

    const keep = await one(`select * from books where id=$1`, [KEEP])
    const drop = await one(`select * from books where id=$1`, [DROP])
    const kron = await one(`select * from books where id=$1`, [KRON])
    const eberhard = await one(`select * from authors where id=$1`, [EBERHARD])
    const phyllis = await one(`select * from authors where id=$1`, [PHYLLIS])
    const nzBan = await one(`select * from bans where id=$1`, [NZ_BAN])

    // ── guards: A ──
    must(keep && keep.slug === 'my-secret-life' && keep.first_published_year === 1888, 'KEEP #6496 drifted')
    must(drop && drop.slug === 'my-secret-life-part-two' && drop.title === 'MY Secret Life Part Two', 'DROP #12813 drifted or already merged')
    const dropBans = await all(`select * from bans where book_id=$1`, [DROP])
    must(dropBans.length === 1 && Number(dropBans[0].id) === DROP_BAN && dropBans[0].country_code === 'MY' && dropBans[0].year_started === 2004, 'DROP bans drifted')
    const keepBansBefore = await all(`select id, country_code, year_started, scope_id, region, institution from bans where book_id=$1 order by id`, [KEEP])
    for (const b of dropBans) {
      const clash = keepBansBefore.find((k: any) => k.country_code === b.country_code && k.year_started === b.year_started && k.scope_id === b.scope_id && k.region === b.region && k.institution === b.institution)
      must(!clash, `ban ${b.id} would clash with ${clash?.id}`)
    }
    for (const t of CURATED) must((await all(`select 1 from ${t} where book_id=$1 limit 1`, [DROP])).length === 0, `DROP is in curated table ${t}`)
    const dropAuthors = await all(`select author_id from book_authors where book_id=$1`, [DROP])
    must(dropAuthors.length === 1 && Number(dropAuthors[0].author_id) === 33, 'DROP authors drifted (expected only Anonymous #33)')
    must(!String(dropBans[0].description ?? '').includes('Part Two'), 'gazette note already present')

    // ── guards: B ──
    must(kron && kron.slug === 'walter-my-secret-life' && kron.first_published_year === null, 'KRON #7293 year drifted')
    must(kron.isbn13 === '9780373793501' && kron.bookshop_isbn13 === '9781443426916', 'KRON isbn fields drifted')
    must(kron.description_source_url === 'https://openlibrary.org/works/OL264676W' && kron.description_source_type === 'openlibrary', 'KRON description provenance drifted')
    must(nzBan && Number(nzBan.book_id) === KRON && nzBan.country_code === 'NZ' && nzBan.year_started === 1968 && nzBan.description === null, 'NZ ban 5831 drifted')
    must(eberhard && eberhard.slug === 'eberhard' && eberhard.display_name === 'Eberhard' && eberhard.birth_year === 1915 && eberhard.death_year === null && eberhard.openlibrary_author_id === 'OL240329A', 'author 5553 drifted')
    must(phyllis && phyllis.slug === 'phyllis-kronhausen' && phyllis.birth_year === 1929 && phyllis.death_year === null, 'author 5554 drifted')
    must((await all(`select 1 from authors where slug='eberhard-kronhausen'`, [])).length === 0, 'slug eberhard-kronhausen already taken')
    must((await all(`select 1 from author_slug_aliases where slug in ('eberhard','eberhard-kronhausen')`, [])).length === 0, 'author alias already exists')
    const eberhardBooks = await all(`select b.slug from books b join book_authors ba on ba.book_id=b.id where ba.author_id=$1 order by b.id`, [EBERHARD])

    // ── plan ──
    console.log(`\nA. merge #${DROP} "${drop.title}" → #${KEEP} "${keep.title}"`)
    console.log(`   MOVE ban ${DROP_BAN} MY 2004 (+ gazette-title note) | alias ${drop.slug} → ${keep.slug} | delete book #${DROP}`)
    console.log(`   bans on KEEP before: ${keepBansBefore.length} → after: ${keepBansBefore.length + dropBans.length}`)
    console.log(`\nB. repair #${KRON} "${kron.title}"`)
    console.log(`   first_published_year: null → 1967`)
    console.log(`   isbn13: ${kron.isbn13} → null (isbn_status ${kron.isbn_status} → not_found)`)
    console.log(`   bookshop_isbn13: ${kron.bookshop_isbn13} → null (bookshop_status ${kron.bookshop_status} → not_found)`)
    console.log(`   description_book: OL264676W blurb → manual (${KRON_DESCRIPTION.length} chars)`)
    console.log(`   ban ${NZ_BAN}: description null → set`)
    console.log(`   author #${EBERHARD}: "Eberhard"/eberhard → "Eberhard Kronhausen"/eberhard-kronhausen, death_year 2009, alias eberhard (${eberhardBooks.length} books)`)
    console.log(`   author #${PHYLLIS}: death_year null → 2012`)
    console.log(`\nRows: 1 book removed, 1 ban moved, 1 book alias, 1 book updated, 1 ban updated, 2 authors updated, 1 author alias`)

    if (!APPLY) {
      console.log('\nRe-run with --apply to persist.')
      return
    }

    const dropBanLinks = await all(`select * from ban_reason_links where ban_id=$1`, [DROP_BAN])
    const backupPath = 'data/fix-my-secret-life-rows-backup-2026-12-20.json'
    await fs.writeFile(backupPath, `${JSON.stringify({ dropBook: drop, dropBans, dropBanReasonLinks: dropBanLinks, dropBookAuthors: dropAuthors, kronBook: kron, nzBan, authors: [eberhard, phyllis] }, null, 1)}\n`)
    console.log(`\nBackup → ${backupPath}`)

    const now = new Date().toISOString()
    await pg.query('BEGIN')
    try {
      const n = async (sql: string, p: unknown[], expect: number, label: string) => {
        const r = await pg.query(sql, p)
        if (r.rowCount !== expect) throw new Error(`${label}: expected ${expect} row(s), got ${r.rowCount}`)
      }
      // A
      await n(`update bans set book_id=$1, description=description||$3 where id=$2 and book_id=$4`, [KEEP, DROP_BAN, GAZETTE_NOTE, DROP], 1, 'move ban')
      await pg.query(`update register_entries set matched_book_id=$1 where matched_book_id=$2`, [KEEP, DROP])
      await pg.query(`update import_review_queue set approved_book_id=$1 where approved_book_id=$2`, [KEEP, DROP])
      await pg.query(`update book_slug_aliases set book_id=$1 where book_id=$2`, [KEEP, DROP])
      await n(`insert into book_slug_aliases(slug, book_id, source) values($1,$2,'merge') on conflict do nothing`, [drop.slug, KEEP], 1, 'book alias')
      await n(`delete from books where id=$1`, [DROP], 1, 'delete DROP')
      // B
      await n(
        `update books set first_published_year=1967, isbn13=null, isbn_status='not_found', isbn_checked_at=$2,
           bookshop_isbn13=null, bookshop_status='not_found', bookshop_checked_at=$2,
           description_book=$3, description_source_type='manual', description_source_url=$4, ai_drafted=false
         where id=$1 and first_published_year is null and isbn13='9780373793501'`,
        [KRON, now, KRON_DESCRIPTION, KRON_DESCRIPTION_SOURCE], 1, 'update KRON')
      await n(`update bans set description=$2 where id=$1 and description is null`, [NZ_BAN, NZ_BAN_DESCRIPTION], 1, 'NZ ban description')
      await n(`update authors set display_name='Eberhard Kronhausen', slug='eberhard-kronhausen', death_year=2009 where id=$1 and slug='eberhard'`, [EBERHARD], 1, 'author 5553')
      await n(`insert into author_slug_aliases(slug, author_id, source) values('eberhard',$1,'rename') on conflict (slug) do nothing`, [EBERHARD], 1, 'author alias')
      await n(`update authors set death_year=2012 where id=$1 and death_year is null`, [PHYLLIS], 1, 'author 5554')
      await pg.query('COMMIT')
    } catch (e) {
      await pg.query('ROLLBACK')
      throw e
    }

    // ── read back ──
    console.log('\nAFTER')
    console.log('  DROP exists:', (await all(`select 1 from books where id=$1`, [DROP])).length === 1)
    console.log('  bans on KEEP:', (await all(`select id, country_code, year_started from bans where book_id=$1 order by year_started`, [KEEP])).map((b: any) => `${b.country_code}:${b.year_started}#${b.id}`).join(' '))
    console.log('  book alias:', JSON.stringify(await all(`select slug, book_id, source from book_slug_aliases where slug=$1`, [drop.slug])))
    console.log('  KRON:', JSON.stringify(await one(`select id, title, first_published_year, isbn13, isbn_status, bookshop_isbn13, bookshop_status, description_source_type, left(description_book, 70) d from books where id=$1`, [KRON])))
    console.log('  NZ ban:', JSON.stringify(await one(`select id, left(description, 70) d from bans where id=$1`, [NZ_BAN])))
    console.log('  authors:', JSON.stringify(await all(`select id, slug, display_name, birth_year, death_year from authors where id in ($1,$2) order by id`, [EBERHARD, PHYLLIS])))
    console.log('  author alias:', JSON.stringify(await all(`select slug, author_id, source from author_slug_aliases where slug='eberhard'`, [])))

    try {
      await pg.query('select refresh_all_materialized_views()')
      console.log('\nMVs refreshed')
    } catch (e) {
      console.log('\nMV refresh skipped:', (e as Error).message)
    }
    await bustPaths([
      '/books/my-secret-life', '/books/my-secret-life-part-two', '/books/walter-my-secret-life',
      ...eberhardBooks.map((b: any) => `/books/${b.slug}`),
      '/authors/eberhard', '/authors/eberhard-kronhausen', '/authors/phyllis-kronhausen', '/authors/walter',
    ])
  } finally {
    await pg.end()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
