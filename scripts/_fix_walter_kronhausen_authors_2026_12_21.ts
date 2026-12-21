#!/usr/bin/env tsx
// _fix_walter_kronhausen_authors_2026_12_21.ts — one-off, by hand, cited.
//
// Follow-up to _fix_my_secret_life_rows_2026_12_20.ts: the author rows around
// *My Secret Life* and the Kronhausens.
//
// ── A. Author 4579 "Walter" — NAMESAKE COLLISION ────────────────────────────
// One row stood for two different people who both published as "Walter":
//   · the unidentified author of *My Secret Life* (#6496), and
//   · Walter Ulbricht, whose exile pamphlets appeared under his first name.
//     The Deutsche Nationalbibliothek catalogues both titles as
//     `"…" / Walter` with creator "Ulbricht, Walter [Verfasser]":
//       #19859 Kriegsschauplatz Innerdeutschland, Strasbourg: Ed. Prométhée,
//              1938 — https://d-nb.info/992899583
//       #20179 Der gewerkschaftliche Kampf in Deutschland, Prag: Coufal /
//              Moskau: Verlagsgenossenschaft Ausländischer Arbeiter, 1936
//              — https://d-nb.info/992899516
// Fix: both book links move to author 16610 "Walter Ulbricht" (already in the
// catalogue with one book), who also gets his life dates (1893–1973).
// Author 4579 keeps only *My Secret Life*. Its birth_year 1825 came from
// Open Library's "abt 1825" (OL12903718A) for a writer nobody has identified;
// Wikipedia's article gives the scholarly estimate as "between 1820 and 1825".
// A firm year is not a fact here: birth_year → NULL, the estimate moves into a
// rewritten bio (the old one called the memoir a "novel").
//   Source: https://en.wikipedia.org/wiki/My_Secret_Life_(memoir)
//
// ── B. Five joint-name Kronhausen author rows → the two real people ─────────
//   7957  "Disusun oleh Drs Phyllis dan Eberhard Kronhausen" (KDN, Malay for
//         "compiled by")                                       → book 11963
//   9328  "Kronhausen, P."                                     → book 13957
//   33432 "Phyllis Kronhausen and Eberhard Kronhausen"         → 38886, 39548
//   33826 "Eberhard and Phyllis Kronhausen"                    → 39280
//   34125 "Phyllis and Eberhard Kronhausen"                    → 39579
// Every book is re-linked to 5553 Eberhard Kronhausen + 5554 Phyllis
// Kronhausen; the joint rows are deleted and their slugs aliased (an alias
// can hold one author: the first-named one, Phyllis for "Kronhausen, P.").
//
// ── C. Book 13957 "The complet Book or Erotic Art" — SAME WORK AS 11963 ─────
// Typo'd title from the Córdoba list; same book as #11963 "The Complete Book
// of Erotic Art" (Bell Publishing Company, 1978; the KDN ban on #11963 names
// that publisher). Merge per scripts/README.md §3: the AR ban is MOVED, the
// dropped slug aliased. One neutral field is carried over: the cover, checked
// by eye (jacket reads "The Complete Book of Erotic Art … compiled by Drs.
// Phyllis and Eberhard Kronhausen"). KEEP also gets first_published_year 1978.
//
// ── D. Wrong years / wrong-book enrichment on the Kronhausen books ──────────
// Sources: Wikipedia bibliography (Eberhard_and_Phyllis_Kronhausen), Open
// Library, archive.org library records.
//   7299  Erotic Art                 1993 → 1968 (Grove Press 1968; 1993 was a
//                                    reprint, the bans are from 1969 and 1973)
//   39280 Pornography and the Law    1903 → 1959 (Ballantine 1959; the authors
//                                    were born in 1915 and 1929)
//   39548 Sex Histories of American College Men   NULL → 1960 (Ballantine 1960
//                                    in OL and three archive.org records;
//                                    Wikipedia alone says 1959)
//   39579 Sexual Response in Women   NULL → 1965 (Calder, London, 1965)
//   7270  Freedom to Love            enrichment had matched Carole Mortimer's
//         Mills & Boon romance of the same title (OL3775469W, 1981): year,
//         ISBN, bookshop ISBN, blurb, genres and cover all belonged to that
//         book. The banned book is "Freedom to love; a film", Grove Press,
//         1971 (OL3419963W; archive.org freedomtolovefil0000kron).
//
// Usage:
//   pnpm tsx --env-file=.env.local scripts/_fix_walter_kronhausen_authors_2026_12_21.ts            # dry-run
//   pnpm tsx --env-file=.env.local scripts/_fix_walter_kronhausen_authors_2026_12_21.ts --apply

import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const APPLY = isApply()

const WALTER = 4579
const ULBRICHT = 16610
const ULBRICHT_BOOKS = [19859, 20179]
const MSL = 6496
const EBERHARD = 5553
const PHYLLIS = 5554

// joint author row → [expected slug, expected display_name, books, alias target]
const JOINT: Array<{ id: number; slug: string; name: string; books: number[]; aliasTo: number }> = [
  { id: 7957, slug: 'disusun-oleh-drs-phyllis-dan-eberhard-kronhausen', name: 'Disusun oleh Drs Phyllis dan Eberhard Kronhausen', books: [11963], aliasTo: PHYLLIS },
  { id: 9328, slug: 'kronhausen-p', name: 'Kronhausen, P.', books: [13957], aliasTo: PHYLLIS },
  { id: 33432, slug: 'phyllis-kronhausen-and-eberhard-kronhausen', name: 'Phyllis Kronhausen and Eberhard Kronhausen', books: [38886, 39548], aliasTo: PHYLLIS },
  { id: 33826, slug: 'eberhard-and-phyllis-kronhausen', name: 'Eberhard and Phyllis Kronhausen', books: [39280], aliasTo: EBERHARD },
  { id: 34125, slug: 'phyllis-and-eberhard-kronhausen', name: 'Phyllis and Eberhard Kronhausen', books: [39579], aliasTo: PHYLLIS },
]

const KEEP = 11963
const DROP = 13957
const DROP_BAN = 27602
const FREEDOM = 7270
// books that end up re-linked to 5553 + 5554 (DROP disappears in the merge)
const RELINK = [11963, 38886, 39548, 39280, 39579]

const YEAR_FIXES: Array<{ id: number; slug: string; from: number | null; to: number }> = [
  { id: 7299, slug: 'erotic-art', from: 1993, to: 1968 },
  { id: 39280, slug: 'pornography-and-the-law', from: 1903, to: 1959 },
  { id: 39548, slug: 'sex-histories-of-american-college-men', from: null, to: 1960 },
  { id: 39579, slug: 'sexual-response-in-women', from: null, to: 1965 },
]

const CURATED = ['bbw_featured_selections', 'reading_club_classics', 'reading_club_currently_challenged', 'reading_club_international', 'reading_club_theme_books', 'reading_club_young_readers', 'bluesky_daily_picks']

const WALTER_OLD_BIO = 'Pseudonymous author of Victorian novel "My Secret Life."'
const WALTER_BIO =
  '“Walter” is the name used by the unidentified author of My Secret Life, a sexual memoir of Victorian England printed privately in eleven volumes from about 1888. Internal evidence suggests he was born between 1820 and 1825. The bibliographer Henry Spencer Ashbee (1834–1900) is the candidate most often proposed, but the attribution has never been proven.'
const WALTER_BIO_SOURCE = 'https://en.wikipedia.org/wiki/My_Secret_Life_(memoir)'

const GAZETTE_NOTE = ' Listed there as "The complet Book or Erotic Art".'

const FREEDOM_DESCRIPTION =
  'The book of Eberhard and Phyllis Kronhausen’s documentary film Freedom to Love (Freiheit für die Liebe, Germany, 1970), published by Grove Press in New York in 1971. An appendix gathers the interviews the authors conducted as background to the film.'
const FREEDOM_DESCRIPTION_SOURCE = 'https://openlibrary.org/works/OL3419963W'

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
    const linkedBooks = async (authorId: number) => (await all(`select book_id from book_authors where author_id=$1 order by book_id`, [authorId])).map((r: any) => Number(r.book_id))
    const linkedAuthors = async (bookId: number) => (await all(`select author_id from book_authors where book_id=$1 order by author_id`, [bookId])).map((r: any) => Number(r.author_id))
    const same = (a: number[], b: number[]) => a.length === b.length && [...a].sort((x, y) => x - y).every((v, i) => v === [...b].sort((x, y) => x - y)[i])

    // ── guards: A ──
    const walter = await one(`select * from authors where id=$1`, [WALTER])
    const ulbricht = await one(`select * from authors where id=$1`, [ULBRICHT])
    must(walter && walter.slug === 'walter' && walter.display_name === 'Walter' && walter.birth_year === 1825 && walter.bio === WALTER_OLD_BIO, 'author 4579 drifted')
    must(same(await linkedBooks(WALTER), [MSL, ...ULBRICHT_BOOKS]), 'author 4579 book links drifted')
    must(ulbricht && ulbricht.slug === 'walter-ulbricht' && ulbricht.birth_year === null && ulbricht.death_year === null, 'author 16610 drifted')
    const ulbrichtBooksBefore = await linkedBooks(ULBRICHT)
    must(!ULBRICHT_BOOKS.some((b) => ulbrichtBooksBefore.includes(b)), 'Ulbricht already linked')
    const germanBooks = await all(`select id, slug, title, first_published_year from books where id = any($1) order by id`, [ULBRICHT_BOOKS])
    must(germanBooks.length === 2 && germanBooks[0].slug === 'kriegsschauplatz-innerdeutschland' && germanBooks[1].slug === 'der-gewerkschaftliche-kampf-in-deutschland', 'German books drifted')
    for (const b of ULBRICHT_BOOKS) must(same(await linkedAuthors(b), [WALTER]), `book ${b} authors drifted`)

    // ── guards: B ──
    const eberhard = await one(`select * from authors where id=$1`, [EBERHARD])
    const phyllis = await one(`select * from authors where id=$1`, [PHYLLIS])
    must(eberhard?.slug === 'eberhard-kronhausen' && phyllis?.slug === 'phyllis-kronhausen', 'canonical Kronhausen authors drifted')
    const jointRows: any[] = []
    for (const j of JOINT) {
      const row = await one(`select * from authors where id=$1`, [j.id])
      must(row && row.slug === j.slug && row.display_name === j.name, `joint author ${j.id} drifted`)
      must(same(await linkedBooks(j.id), j.books), `joint author ${j.id} book links drifted`)
      for (const b of j.books) must(same(await linkedAuthors(b), [j.id]), `book ${b} authors drifted`)
      must((await all(`select 1 from author_slug_aliases where slug=$1`, [j.slug])).length === 0, `alias ${j.slug} already exists`)
      jointRows.push(row)
    }

    // ── guards: C ──
    const keep = await one(`select * from books where id=$1`, [KEEP])
    const drop = await one(`select * from books where id=$1`, [DROP])
    must(keep && keep.slug === 'the-complete-book-of-erotic-art' && keep.first_published_year === null && keep.cover_url === null, 'KEEP #11963 drifted')
    must(drop && drop.slug === 'the-complet-book-or-erotic-art' && drop.title === 'The complet Book or Erotic Art' && String(drop.cover_url).endsWith('/book-covers/the-complet-book-or-erotic-art.jpg'), 'DROP #13957 drifted or already merged')
    const dropBans = await all(`select * from bans where book_id=$1`, [DROP])
    must(dropBans.length === 1 && Number(dropBans[0].id) === DROP_BAN && dropBans[0].country_code === 'AR' && dropBans[0].year_started === 1976, 'DROP bans drifted')
    must(!String(dropBans[0].description ?? '').includes('Listed there as'), 'source-title note already present')
    const keepBansBefore = await all(`select id, country_code, year_started, scope_id, region, institution from bans where book_id=$1 order by id`, [KEEP])
    for (const b of dropBans) {
      const clash = keepBansBefore.find((k: any) => k.country_code === b.country_code && k.year_started === b.year_started && k.scope_id === b.scope_id && k.region === b.region && k.institution === b.institution)
      must(!clash, `ban ${b.id} would clash with ${clash?.id}`)
    }
    for (const t of CURATED) must((await all(`select 1 from ${t} where book_id=$1 limit 1`, [DROP])).length === 0, `DROP is in curated table ${t}`)
    must((await all(`select 1 from book_slug_aliases where slug=$1`, [drop.slug])).length === 0, 'book alias already exists')

    // ── guards: D ──
    const yearRows: any[] = []
    for (const y of YEAR_FIXES) {
      const row = await one(`select id, slug, title, first_published_year from books where id=$1`, [y.id])
      must(row && row.slug === y.slug && row.first_published_year === y.from, `book ${y.id} year drifted`)
      yearRows.push(row)
    }
    const freedom = await one(`select * from books where id=$1`, [FREEDOM])
    must(freedom && freedom.slug === 'freedom-to-love' && freedom.first_published_year === 1981 && freedom.isbn13 === '9781474029858' && freedom.bookshop_isbn13 === '9781488031960', 'FREEDOM #7270 drifted')
    must(freedom.openlibrary_work_id === 'OL3775469W' && freedom.description_source_url === 'https://openlibrary.org/works/OL3775469W' && freedom.cover_url === 'https://covers.openlibrary.org/b/id/8745224-L.jpg', 'FREEDOM provenance drifted')

    const relinkSlugs = await all(`select id, slug from books where id = any($1) order by id`, [RELINK])

    // ── plan ──
    console.log(`\nA. author #${WALTER} "Walter"`)
    for (const b of germanBooks) console.log(`   book #${b.id} "${b.title}" (${b.first_published_year}): author Walter → Walter Ulbricht #${ULBRICHT}`)
    console.log(`   #${WALTER}: birth_year 1825 → null, bio rewritten (manual, ${WALTER_BIO.length} chars); keeps only #${MSL}`)
    console.log(`   #${ULBRICHT}: birth_year null → 1893, death_year null → 1973 (books ${ulbrichtBooksBefore.length} → ${ulbrichtBooksBefore.length + 2})`)
    console.log(`\nB. joint Kronhausen author rows → #${EBERHARD} + #${PHYLLIS}`)
    for (const j of JOINT) console.log(`   delete #${j.id} "${j.name}" (books ${j.books.join(', ')}); alias ${j.slug} → #${j.aliasTo}`)
    console.log(`   re-link books ${RELINK.join(', ')} to both authors (${RELINK.length * 2} links)`)
    console.log(`\nC. merge #${DROP} "${drop.title}" → #${KEEP} "${keep.title}"`)
    console.log(`   MOVE ban ${DROP_BAN} AR 1976 (+ source-title note) | alias ${drop.slug} | cover carried over | first_published_year null → 1978`)
    console.log(`   bans on KEEP before: ${keepBansBefore.length} → after: ${keepBansBefore.length + 1}`)
    console.log(`\nD. book repairs`)
    for (const y of YEAR_FIXES) console.log(`   #${y.id} ${y.slug}: first_published_year ${y.from} → ${y.to}`)
    console.log(`   #${FREEDOM} freedom-to-love: year 1981 → 1971, isbn13 + bookshop_isbn13 → null, OL work → OL3419963W, cover → null (rejected_placeholder), genres ${JSON.stringify(freedom.genres)} → ["non-fiction"], description → manual (${FREEDOM_DESCRIPTION.length} chars)`)
    console.log(`\nRows: 2 author links moved, 2 authors updated, 5 authors deleted, 5 author aliases, ${RELINK.length * 2} author links added, 1 book removed, 1 ban moved, 1 book alias, 6 books updated`)

    if (!APPLY) {
      console.log('\nRe-run with --apply to persist.')
      return
    }

    const backupPath = 'data/fix-walter-kronhausen-authors-backup-2026-12-21.json'
    await fs.writeFile(
      backupPath,
      `${JSON.stringify(
        {
          authors: [walter, ulbricht, ...jointRows],
          bookAuthors: await all(`select * from book_authors where book_id = any($1) order by book_id, author_id`, [[...ULBRICHT_BOOKS, DROP, ...RELINK]]),
          dropBook: drop,
          dropBans,
          dropBanReasonLinks: await all(`select * from ban_reason_links where ban_id=$1`, [DROP_BAN]),
          dropBanSourceLinks: await all(`select * from ban_source_links where ban_id=$1`, [DROP_BAN]),
          keepBook: keep,
          freedomBook: freedom,
          yearRows,
        },
        null,
        1,
      )}\n`,
    )
    console.log(`\nBackup → ${backupPath}`)

    const now = new Date().toISOString()
    await pg.query('BEGIN')
    try {
      const n = async (sql: string, p: unknown[], expect: number, label: string) => {
        const r = await pg.query(sql, p)
        if (r.rowCount !== expect) throw new Error(`${label}: expected ${expect} row(s), got ${r.rowCount}`)
      }
      // A
      await n(`update book_authors set author_id=$1 where author_id=$2 and book_id = any($3)`, [ULBRICHT, WALTER, ULBRICHT_BOOKS], 2, 'move Ulbricht links')
      await n(`update authors set birth_year=null, bio=$2, bio_source_type='manual', bio_source_url=$3 where id=$1 and birth_year=1825`, [WALTER, WALTER_BIO, WALTER_BIO_SOURCE], 1, 'author 4579')
      await n(`update authors set birth_year=1893, death_year=1973 where id=$1 and birth_year is null and death_year is null`, [ULBRICHT], 1, 'author 16610')
      // C (before B: deleting DROP cascades its link to joint author 9328)
      await n(`update bans set book_id=$1, description=description||$3 where id=$2 and book_id=$4`, [KEEP, DROP_BAN, GAZETTE_NOTE, DROP], 1, 'move ban')
      await pg.query(`update register_entries set matched_book_id=$1 where matched_book_id=$2`, [KEEP, DROP])
      await pg.query(`update import_review_queue set approved_book_id=$1 where approved_book_id=$2`, [KEEP, DROP])
      await pg.query(`update book_slug_aliases set book_id=$1 where book_id=$2`, [KEEP, DROP])
      await n(`insert into book_slug_aliases(slug, book_id, source) values($1,$2,'merge') on conflict do nothing`, [drop.slug, KEEP], 1, 'book alias')
      await n(`update books set first_published_year=1978, cover_url=$2, cover_status='valid', cover_checked_at=$3 where id=$1 and cover_url is null and first_published_year is null`, [KEEP, drop.cover_url, now], 1, 'update KEEP')
      await n(`delete from books where id=$1`, [DROP], 1, 'delete DROP')
      // B
      await n(`delete from book_authors where book_id = any($1) and author_id = any($2)`, [RELINK, JOINT.map((j) => j.id)], RELINK.length, 'unlink joint authors')
      await n(`insert into book_authors(book_id, author_id, role) select b, a, 'author' from unnest($1::bigint[]) b cross join unnest($2::bigint[]) a`, [RELINK, [EBERHARD, PHYLLIS]], RELINK.length * 2, 'link Eberhard + Phyllis')
      const left = await pg.query(`select author_id from book_authors where author_id = any($1)`, [JOINT.map((j) => j.id)])
      if (left.rowCount !== 0) throw new Error(`joint authors still linked: ${left.rowCount}`)
      await n(`delete from authors where id = any($1)`, [JOINT.map((j) => j.id)], JOINT.length, 'delete joint authors')
      for (const j of JOINT) await n(`insert into author_slug_aliases(slug, author_id, source) values($1,$2,'merge') on conflict (slug) do nothing`, [j.slug, j.aliasTo], 1, `author alias ${j.slug}`)
      // D
      for (const y of YEAR_FIXES) await n(`update books set first_published_year=$2 where id=$1 and first_published_year is not distinct from $3`, [y.id, y.to, y.from], 1, `year ${y.id}`)
      await n(
        `update books set first_published_year=1971, isbn13=null, isbn_status='not_found', isbn_checked_at=$2,
           bookshop_isbn13=null, bookshop_status='not_found', bookshop_checked_at=$2,
           openlibrary_work_id='OL3419963W', cover_url=null, cover_status='rejected_placeholder', cover_checked_at=$2,
           genres=array['non-fiction'], description_book=$3, description_source_type='manual', description_source_url=$4, ai_drafted=false
         where id=$1 and isbn13='9781474029858'`,
        [FREEDOM, now, FREEDOM_DESCRIPTION, FREEDOM_DESCRIPTION_SOURCE], 1, 'update FREEDOM')
      await pg.query('COMMIT')
    } catch (e) {
      await pg.query('ROLLBACK')
      throw e
    }

    // ── read back ──
    console.log('\nAFTER')
    console.log('  Walter:', JSON.stringify(await one(`select id, slug, birth_year, bio_source_type, left(bio, 60) bio from authors where id=$1`, [WALTER])), 'books', JSON.stringify(await linkedBooks(WALTER)))
    console.log('  Ulbricht:', JSON.stringify(await one(`select id, slug, birth_year, death_year from authors where id=$1`, [ULBRICHT])), 'books', JSON.stringify(await linkedBooks(ULBRICHT)))
    console.log('  joint authors left:', (await all(`select id from authors where id = any($1)`, [JOINT.map((j) => j.id)])).length)
    console.log('  Kronhausen-named authors:', JSON.stringify(await all(`select id, slug from authors where display_name ilike '%kronhausen%' order by id`, [])))
    console.log('  Eberhard books:', JSON.stringify(await linkedBooks(EBERHARD)))
    console.log('  Phyllis books: ', JSON.stringify(await linkedBooks(PHYLLIS)))
    console.log('  author aliases:', JSON.stringify(await all(`select slug, author_id from author_slug_aliases where slug = any($1) order by slug`, [JOINT.map((j) => j.slug)])))
    console.log('  DROP exists:', (await all(`select 1 from books where id=$1`, [DROP])).length === 1)
    console.log('  KEEP:', JSON.stringify(await one(`select id, title, first_published_year, cover_status, cover_url from books where id=$1`, [KEEP])))
    console.log('  bans on KEEP:', (await all(`select id, country_code, year_started from bans where book_id=$1 order by year_started`, [KEEP])).map((b: any) => `${b.country_code}:${b.year_started}#${b.id}`).join(' '))
    console.log('  book alias:', JSON.stringify(await all(`select slug, book_id, source from book_slug_aliases where slug=$1`, [drop.slug])))
    console.log('  years:', JSON.stringify(await all(`select id, first_published_year from books where id = any($1) order by id`, [YEAR_FIXES.map((y) => y.id)])))
    console.log('  FREEDOM:', JSON.stringify(await one(`select id, first_published_year, isbn13, isbn_status, bookshop_isbn13, bookshop_status, openlibrary_work_id, cover_url, cover_status, genres, description_source_type, left(description_book, 60) d from books where id=$1`, [FREEDOM])))

    try {
      await pg.query('select refresh_all_materialized_views()')
      console.log('\nMVs refreshed')
    } catch (e) {
      console.log('\nMV refresh skipped:', (e as Error).message)
    }
    await bustPaths([
      '/authors/walter', '/authors/walter-ulbricht', '/authors/eberhard-kronhausen', '/authors/phyllis-kronhausen',
      ...JOINT.map((j) => `/authors/${j.slug}`),
      `/books/${drop.slug}`, '/books/my-secret-life', '/books/freedom-to-love', '/books/erotic-art', '/books/erotic-fantasies', '/books/walter-my-secret-life',
      ...germanBooks.map((b: any) => `/books/${b.slug}`),
      ...relinkSlugs.map((b: any) => `/books/${b.slug}`),
    ])
  } finally {
    await pg.end()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
