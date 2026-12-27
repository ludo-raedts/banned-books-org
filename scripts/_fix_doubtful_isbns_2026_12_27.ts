// Clears the wrong ISBNs from the review of the doubtful links
// (data/doubtful-isbn-review-2026-12-26.md) and what came along with them
// (data/doubtful-isbn-apply-2026-12-27.json: blurbs and covers judged by hand).
// isbn_status='no_match' and cover_status='manual_override' stop enrichment from
// putting them back. Dry run unless --apply.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

async function main() {
  const j: Record<'isbn' | 'blurb' | 'cover' | 'ol_work' | 'year' | 'bookshop', string[]> = JSON.parse(readFileSync('data/doubtful-isbn-apply-2026-12-27.json', 'utf8'))
  const found: { id: number; isbn13: string }[] = JSON.parse(readFileSync('data/doubtful-isbn-review-2026-12-26.json', 'utf8')).wrong
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin')
  try {
    const ids = [...new Set(Object.values(j).flat())]
    const before = (await pg.query('select * from books where id=any($1::bigint[])', [ids])).rows
    for (const f of found) {
      if (!j.isbn.includes(String(f.id))) continue
      if (before.find((b) => Number(b.id) === f.id)?.isbn13 !== f.isbn13) throw new Error(`isbn changed since review: ${f.id}`)
    }
    const run = async (label: keyof typeof j, set: string) => {
      const r = await pg.query(`update books set ${set} where id=any($1::bigint[])`, [j[label]])
      if (r.rowCount !== j[label].length) throw new Error(`${label}: ${r.rowCount}/${j[label].length}`)
      console.log(label, r.rowCount)
    }
    await run('isbn', `isbn13=null, isbn_status='no_match', isbn_checked_at=now()`)
    await run('blurb', `description_book=null, description_source_type=null, description_source_url=null, data_quality_status='flagged'`)
    await run('cover', `cover_url=null, cover_status='manual_override'`)
    await run('ol_work', 'openlibrary_work_id=null')
    await run('year', 'first_published_year=null')
    await run('bookshop', `bookshop_isbn13=null, bookshop_status='not_found'`)
    if (isApply()) {
      writeFileSync('data/doubtful-isbn-backup-2026-12-27.json', JSON.stringify(before))
      await pg.query('commit'); console.log('applied', before.length, 'books')
    } else { await pg.query('rollback'); console.log('rolled back', before.length, 'books') }
  } catch (e) { await pg.query('rollback'); throw e } finally { await pg.end() }
}
main().catch((e) => { console.error(e.message); process.exit(1) })
