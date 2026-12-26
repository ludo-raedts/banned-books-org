// Errors found in the second quality sample (data/quality-sample-2026-12-26-b.json),
// approved by the user. Wrong ISBNs are marked isbn_status='no_match' and, where
// the cover came with them, cover_status='manual_override', so enrichment does
// not put them back. Dry run unless --apply.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

async function main() {
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin')
  const touched = new Set<number>()
  const counts: Record<string, number> = {}
  const q = async (sql: string, a: unknown[] = []) => (await pg.query(sql, a)).rows
  const one = async (label: string, sql: string, a: unknown[], expect = 1) => {
    const r = await pg.query(sql, a)
    if (r.rowCount !== expect) throw new Error(`${label}: ${r.rowCount}, expected ${expect}`)
    counts[label] = (counts[label] ?? 0) + expect
  }
  try {
    const ids = [6847, 10752, 31233, 22628, 20393, 7355, 3862, 14051, 1336, 3961, 7129, 36247, 1407, 21243, 21397, 13166, 22634, 24826, 8725, 27415, 14246, 28364, 32164, 37581, 8679, 9811, 19759, 3452, 5974, 30780, 2982, 32629, 2675, 31728, 9215, 112]
    const backup = {
      books: await q('select * from books where id=any($1::bigint[])', [ids]),
      book_authors: await q('select * from book_authors where book_id=any($1::bigint[])', [ids]),
      bans: await q('select * from bans where book_id=any($1::bigint[])', [ids]),
      ban_source_links: await q('select l.* from ban_source_links l join bans n on n.id=l.ban_id where n.book_id=any($1::bigint[])', [ids]),
      ban_reason_links: await q('select l.* from ban_reason_links l join bans n on n.id=l.ban_id where n.book_id=any($1::bigint[])', [ids]),
      authors: await q('select * from authors where id in (2256,9382,9558,27097)'),
    }
    const set = async (label: string, id: number, fields: Record<string, unknown>) => {
      const keys = Object.keys(fields)
      touched.add(id)
      await one(label, `update books set ${keys.map((k, i) => `${k}=$${i + 2}`).join(', ')} where id=$1`, [id, ...keys.map((k) => fields[k])])
    }
    const noIsbn = { isbn13: null, isbn_status: 'no_match', isbn_checked_at: new Date() }
    const noCover = { cover_url: null, cover_status: 'manual_override' }
    const noBlurb = { description_book: null, description_source_type: null, description_source_url: null, data_quality_status: 'flagged' }
    const replaceIn = async (id: number, from: string | RegExp, to: string) => {
      const [b] = await q('select description_book d from books where id=$1', [id])
      const next = b.d.replace(from, to)
      if (next === b.d) throw new Error(`text not found in ${id}`)
      await set('blurb_edit', id, { description_book: next })
    }
    const author = async (bookId: number, oldId: number, name: string, slug: string) => {
      const found = await q('select id from authors where slug=$1 or lower(display_name)=lower($2) limit 1', [slug, name])
      const newId = found[0]?.id ?? (await q('insert into authors (slug, display_name) values ($1,$2) returning id', [slug, name]))[0].id
      touched.add(bookId)
      await one('relink_author', 'update book_authors set author_id=$3 where book_id=$1 and author_id=$2', [bookId, oldId, newId])
    }
    const rename = async (authorId: number, name: string) => one('rename_author', 'update authors set display_name=$2 where id=$1', [authorId, name])
    const dropReasons = async (bookId: number, slugs: string[]) => {
      const r = await pg.query(`delete from ban_reason_links l using bans n, reasons r
        where l.ban_id=n.id and r.id=l.reason_id and n.book_id=$1 and r.slug=any($2) and l.basis='inferred'`, [bookId, slugs])
      if (!r.rowCount) throw new Error(`no inferred reasons on ${bookId}`)
      touched.add(bookId); counts.reason_removed = (counts.reason_removed ?? 0) + r.rowCount
    }

    // wrong ISBN / wrong book attached
    await set('book', 6847, { ...noIsbn, ...noCover, ...noBlurb, first_published_year: null, openlibrary_work_id: null, genres: ['children'] })
    await set('book', 10752, { ...noIsbn, openlibrary_work_id: null, genres: [] })
    await set('book', 5974, noIsbn)
    await set('book', 3452, { ...noIsbn, title: 'Ancient Incas', first_published_year: 2012, openlibrary_work_id: null, genres: ['non-fiction'] })
    await set('book', 1336, noIsbn)
    await set('book', 1407, noIsbn)
    await set('book', 24826, { ...noIsbn, first_published_year: 2003, openlibrary_work_id: null })
    await set('book', 112, noIsbn)
    // titles, years, languages, genres
    await set('book', 14051, { title: 'Strip-tease' })
    await set('book', 21397, { title: 'Ist die NSDAP eine sozialistische Partei?' })
    await set('book', 27415, { title: 'Miles Morales: Spider-Man #6, Straight Out of Brooklyn' })
    await set('book', 32164, { title: 'La science populaire de Claudius, simples discours sur toutes choses' })
    await set('book', 9811, { title: 'Peppermint Cocoa Crushes', first_published_year: 2017 })
    await set('book', 37581, { first_published_year: 1850, openlibrary_work_id: null, ...noBlurb })
    await set('book', 22628, { original_language: 'pl', first_published_year: 1966 })
    await set('book', 20393, { first_published_year: 1922, ...noIsbn })
    await set('book', 30780, { first_published_year: 1737 })
    await set('book', 2982, { first_published_year: null, original_language: 'ko' })
    await set('book', 19759, { original_language: 'ru' })
    await set('book', 3961, { genres: ['non-fiction'] })
    await set('book', 7129, { genres: ['non-fiction'] })
    // blurbs
    await replaceIn(3862, /^Counter\s+/, '')
    await replaceIn(1407, /\s*\(\[source\]\[1\]\)[\s\S]*$/, '')
    await replaceIn(7355, /In 1915, when he was 33, Baxter/, 'In 1917 Baxter')
    await replaceIn(1336, /,? and the subsequent show trial/, '')
    await replaceIn(9215, /takes on his first case/, 'takes on a case')
    // authors
    await author(31233, 25699, 'Johann Peter Miller', 'johann-peter-miller')
    await author(28364, 33, 'Jean Crespin', 'jean-crespin')
    await author(3452, 2256, 'Michael Burgan', 'michael-burgan')
    await rename(9382, 'Enrique Medina'); touched.add(14051)
    await rename(9558, 'Karlheinz Tomaschewski'); touched.add(14246)
    await rename(27097, 'Ventura de Valentiis'); touched.add(32629)
    // bans and reasons
    await one('note', `update bans set description=replace(description,'a decree of 1710','a papal brief of 1710') where book_id=31728 and position('a decree of 1710' in description)>0`, [])
    touched.add(31728)
    await one('peppermint_ban_year', 'update bans set year_started=2023 where book_id=9811 and year_started=2024', [])
    await dropReasons(9811, ['lgbtq'])
    await dropReasons(8679, ['lgbtq'])
    await dropReasons(8725, ['racial'])
    await dropReasons(2675, ['moral', 'sexual', 'obscenity'])
    for (const id of [36247, 21243, 22634]) {
      await one('reason_inferred', `update ban_reason_links l set basis='inferred' from bans n, reasons r
        where l.ban_id=n.id and r.id=l.reason_id and n.book_id=$1 and r.slug='political' and l.basis is null`, [id])
      touched.add(id)
    }
    await one('alchemist_ban_deleted', 'delete from bans where id=120 and book_id=112', []); touched.add(112)
    // The Fixer: two PEN rows are Jennifer Lynn Barnes's novel, not Malamud's
    const [fx] = await q(`insert into books (slug, title, first_published_year, original_language, genres)
      values ('the-fixer-jennifer-lynn-barnes', 'The Fixer', 2015, 'en', array['young-adult','thriller']) returning id`)
    await one('fixer_author', `insert into book_authors (book_id, author_id) values ($1, 952)`, [fx.id])
    await one('fixer_bans_moved', 'update bans set book_id=$1 where id in (32224,32225) and book_id=1336', [fx.id], 2)
    touched.add(Number(fx.id))
    // Bersih 4: a clothing and leaflet order (quashed 29 Aug 2016), not a book
    await one('bersih_deleted', 'delete from books where id=13166', [])

    console.log(counts)
    if (isApply()) {
      writeFileSync('data/sample2-fix-backup-2026-12-26.json', JSON.stringify({ ...backup, newBookId: fx.id, touched: [...touched] }))
      await pg.query('commit'); console.log('applied, new Fixer book', fx.id)
    } else { await pg.query('rollback'); console.log('rolled back') }
  } catch (e) { await pg.query('rollback'); throw e } finally { await pg.end() }
}
main().catch((e) => { console.error(e.message); process.exit(1) })
