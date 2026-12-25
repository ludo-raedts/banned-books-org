#!/usr/bin/env tsx
// One-off (2026-12-25): blurbs describing another book, another work or a film (from
// _audit_wrong_book_blurbs.ts, each read by hand), plus the identifiers and covers that
// carried the other book into the row (isbn13 checked against OpenLibrary, covers viewed).
// Usage: npx tsx --env-file=.env.local scripts/_fix_wrong_blurbs_2026_12_25.ts [--apply]
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const APPLY = isApply()
const BLURB = [39204, 843, 6148, 4493, 7358, 14027, 6598, 6693, 6681, 2066, 20772, 8517, 10577, 7119, 14024, 38716, 687,
  3857, 837, 6529, 3894, 2521, 617, 3273, 39162, 1017, 16513, 13005, 784]
const BAN_TEXT = [3784, 2758] // wrong publication year stated as fact
const ISBN = [843, 4493, 7358, 6693, 7119, 3857, 617, 3273, 39162, 3894, 1017]
const WORK = [6148, 39162, 1017, 3857]
const COVER = [3857, 39162, 6148, 6693, 7119]

async function main() {
  const pg = newPgClient(); await pg.connect()
  const ids = [...new Set([...BLURB, ...BAN_TEXT, ...ISBN, ...WORK, ...COVER])]
  const rows = (await pg.query(`select id, slug, title, description_book, description_source_type, description_source_url, description_ban, isbn13, isbn_status, openlibrary_work_id, cover_url, cover_status, bookshop_isbn13, bookshop_status, kobo_url from books where id = any($1::bigint[]) order by id`, [ids])).rows
  console.log(`${APPLY ? 'APPLY' : 'DRY-RUN'}: ${rows.length} books — blurb ${BLURB.length}, ban text ${BAN_TEXT.length}, isbn ${ISBN.length}, work ${WORK.length}, cover ${COVER.length}`)
  if (!APPLY) { await pg.end(); return }
  writeFileSync('data/wrong-blurbs-backup-2026-12-25.json', JSON.stringify(rows, null, 1))
  await pg.query('begin')
  try {
    const run = async (label: string, set: string, list: number[]) =>
      console.log(label, (await pg.query(`update books set ${set} where id = any($1::bigint[])`, [list])).rowCount)
    await run('blurbs', 'description_book = null, description_source_type = null, description_source_url = null', BLURB)
    await run('ban texts', 'description_ban = null', BAN_TEXT)
    await run('isbn', 'isbn13 = null, isbn_status = null, bookshop_isbn13 = null, bookshop_status = null, kobo_url = null', ISBN)
    await run('work ids', 'openlibrary_work_id = null', WORK)
    await run('covers', 'cover_url = null, cover_status = null, cover_checked_at = now()', COVER)
    await pg.query('commit')
  } catch (e) { await pg.query('rollback'); throw e }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
