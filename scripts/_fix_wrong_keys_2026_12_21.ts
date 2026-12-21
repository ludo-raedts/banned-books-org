#!/usr/bin/env tsx
// One-off (2026-12-21): the 27 books whose blurb/cover was a namesake's also carried the namesake's
// KEYS (isbn13 / openlibrary_work_id) — the source of the contamination, and what the next enrichment
// run would copy from again. Verified against OpenLibrary (/isbn/<isbn>.json, /works/<id>.json) by title:
//   • isbn13 → NULL (+ bookshop/kobo/isbn status fields derived from it) on 18 books whose ISBN resolves to another work
//   • openlibrary_work_id → NULL on 9 books whose work is another title
//   • cover_url → NULL on 5 books where the cover is another book (viewed): 104 (Cao Xueqin, not To Live),
//     3650 (North American Art Since 1900), 18043 (King Lear 1608), 18166 (The Tempest), 18560 (Holy Bible 1816)
// Covers on the other books (Click, Early Humans, Mosque, Roman News, Henry Taylor, Kill Shakespeare, Medicine)
// were checked by eye and are the right book — kept. isbn_checked_at stays set so enrichment does not re-search.
// JSON backup first. Usage: npx tsx --env-file=.env.local scripts/_fix_wrong_keys_2026_12_21.ts [--apply]
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const APPLY = isApply()
const ISBN_NULL = [104, 1022, 2974, 2978, 3636, 3650, 3853, 3995, 4207, 4239, 4273, 6381, 6754, 6781, 6915, 7205, 7215, 7298]
const WORK_NULL = [104, 1022, 2974, 4273, 6381, 9681, 18043, 18166, 18560]
const COVER_NULL = [104, 3650, 18043, 18166, 18560]

async function main() {
  const pg = newPgClient(); await pg.connect()
  const ids = [...new Set([...ISBN_NULL, ...WORK_NULL, ...COVER_NULL])]
  const rows = (await pg.query(`select id, slug, title, isbn13, isbn_status, openlibrary_work_id, cover_url, cover_status, bookshop_isbn13, bookshop_status, kobo_url from books where id = any($1::bigint[]) order by id`, [ids])).rows
  console.log(`${APPLY ? 'APPLY' : 'DRY-RUN'}: ${ids.length} books — isbn13 ${ISBN_NULL.length}, work id ${WORK_NULL.length}, cover ${COVER_NULL.length}`)
  if (!APPLY) { await pg.end(); return }
  writeFileSync('data/wrong-keys-backup-2026-12-21.json', JSON.stringify(rows, null, 1))
  await pg.query('begin')
  try {
    const a = await pg.query(`update books set isbn13 = null, isbn_status = null, bookshop_isbn13 = null, bookshop_status = null, kobo_url = null where id = any($1::bigint[])`, [ISBN_NULL])
    const b = await pg.query(`update books set openlibrary_work_id = null where id = any($1::bigint[])`, [WORK_NULL])
    const c = await pg.query(`update books set cover_url = null, cover_status = null, cover_checked_at = now() where id = any($1::bigint[])`, [COVER_NULL])
    await pg.query('commit'); console.log(`isbn cleared ${a.rowCount}, work id cleared ${b.rowCount}, cover cleared ${c.rowCount}`)
  } catch (e) { await pg.query('rollback'); throw e }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
