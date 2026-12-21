#!/usr/bin/env tsx
// _fix_sheldon_lord_pseudonym_2026_12_21.ts — one-off, by hand, cited.
//
// Reader report: /authors/sheldon-lord lists books whose covers say "Lawrence
// Block". Sheldon Lord is Block's pen name; the page never said so, and
// "Community of Women" (book 7243) carried the cover of a different book.
//
// Sources (checked 2026-12-21):
//   · en.wikipedia.org/wiki/Lawrence_Block — Block wrote erotic paperbacks as
//     Sheldon Lord (also Andrew Shaw, Jill Emerson, …) in the late 1950s/60s.
//   · lawrenceblock.com/books/community-of-women-collection-of-classic-erotica-book-8/
//     — Classic Erotica reissue (LB Productions); Beacon B446F, 1961 original
//     per the Sheldon Lord bibliography on lynn-munroe-books.com.
//   · openlibrary.org/books/OL34926724M — ISBN 9781951939281 is Block's 2019
//     reissue (right book), but its OL cover id 10108553 is the cover of
//     Dalla Costa & James, "The Power of Women and the Subversion of the
//     Community" (wrong book).
//
// Changes: author 5546 gets a manual bio naming the pen name (photo stays — it
// is Block's, now explained — and is stamped checked); book 7243 loses the
// wrong cover (cover_status → rejected_placeholder) and first_published_year
// 2019 → 1961 (2019 is the reissue). Dry-run by default; --apply to write.

import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const APPLY = isApply()
const BACKUP = 'data/fix-sheldon-lord-pseudonym-backup-2026-12-21.json'
const AUTHOR = 5546
const BOOK = 7243

const BIO =
  'Sheldon Lord is a pen name of the American crime writer Lawrence Block (born 1938). ' +
  'Early in his career, in the late 1950s and 1960s, Block published erotic paperback novels under this name, ' +
  'among them Carla, Kept, A Woman Must Love, 21 Gay Street, 69 Barrow Street and Community of Women. ' +
  'Many of these were reissued under his own name in the Classic Erotica series, which is why modern covers show "Lawrence Block".'

async function main() {
  const pg = newPgClient()
  await pg.connect()
  try {
    const fail = (m: string) => { throw new Error(`guard: ${m}`) }
    const a = (await pg.query(`select id, slug, display_name, bio, bio_source_type, photo_url, photo_v2_checked_at from authors where id=$1`, [AUTHOR])).rows[0]
    const b = (await pg.query(`select id, title, first_published_year, isbn13, cover_url, cover_status from books where id=$1`, [BOOK])).rows[0]
    if (!a || a.slug !== 'sheldon-lord' || a.bio !== null) fail(`author ${JSON.stringify(a)}`)
    if (!b || b.title !== 'Community of Women' || b.cover_url !== 'https://covers.openlibrary.org/b/id/10108553-L.jpg' || b.first_published_year !== 2019) fail(`book ${JSON.stringify(b)}`)
    const block = (await pg.query(`select id, slug, display_name from authors where display_name ilike 'Lawrence Block'`)).rows
    console.log('Lawrence Block author rows:', JSON.stringify(block))
    console.log('BEFORE', JSON.stringify({ a, b }))
    console.log('PLAN: 1 author row (bio, photo stamp), 1 book row (cover cleared, year 1961)')
    if (!APPLY) { console.log('\nDry-run. Pass --apply to write.'); return }

    await fs.writeFile(BACKUP, `${JSON.stringify({ taken_at: new Date().toISOString(), author: a, book: b }, null, 2)}\n`)
    await pg.query('BEGIN')
    try {
      const r1 = await pg.query(
        `update authors set bio=$2, bio_source_type='manual', bio_source_url=$3, photo_v2_checked_at=now(), updated_at=now() where id=$1 and bio is null`,
        [AUTHOR, BIO, 'https://en.wikipedia.org/wiki/Lawrence_Block'],
      )
      const r2 = await pg.query(
        `update books set cover_url=null, cover_status='rejected_placeholder', first_published_year=1961, updated_at=now() where id=$1 and cover_url=$2`,
        [BOOK, b.cover_url],
      )
      if (r1.rowCount !== 1 || r2.rowCount !== 1) throw new Error(`rows: ${r1.rowCount}/${r2.rowCount}`)
      await pg.query('COMMIT')
    } catch (e) { await pg.query('ROLLBACK'); throw e }
    console.log('AFTER', JSON.stringify({
      a: (await pg.query(`select id, bio_source_type, photo_v2_checked_at from authors where id=$1`, [AUTHOR])).rows[0],
      b: (await pg.query(`select id, first_published_year, cover_url, cover_status from books where id=$1`, [BOOK])).rows[0],
    }))
    await bustPaths(['/authors/sheldon-lord', '/books/community-of-women'])
  } finally { await pg.end() }
}
main().catch((e) => { console.error(e); process.exit(1) })
