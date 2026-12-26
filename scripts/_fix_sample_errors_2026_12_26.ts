// Corrections for the serious errors found in the 100-book quality sample
// (data/quality-sample-proposal-2026-12-26.md). Every write checks the current
// state and must hit exactly one row; anything else rolls the whole run back.
// Dry run unless --apply.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

async function main() {
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin')
  const backup: Record<string, unknown[]> = {}
  const keep = async (label: string, sql: string, args: unknown[]) => { (backup[label] ??= []).push(...(await pg.query(sql, args)).rows) }
  const one = async (label: string, sql: string, args: unknown[] = []) => {
    const r = await pg.query(sql, args)
    if (r.rowCount !== 1) throw new Error(`${label}: ${r.rowCount} rows`)
    console.log('  ✓', label)
  }
  const book = async (id: number, set: string, args: unknown[], guard: string, label: string) => {
    await keep('books', 'select * from books where id=$1', [id])
    await one(label, `update books set ${set} where id=${id} and ${guard}`, args)
  }
  const ban = async (id: number, set: string, guard: string, label: string) => {
    await keep('bans', 'select * from bans where id=$1', [id])
    await one(label, `update bans set ${set} where id=${id} and ${guard}`)
  }
  const reasonId = async (slug: string) => (await pg.query('select id from reasons where slug=$1', [slug])).rows[0].id
  const dropReason = async (banId: number, slug: string) => {
    await keep('ban_reason_links', 'select * from ban_reason_links where ban_id=$1', [banId])
    await one(`ban ${banId}: reason ${slug} removed`, 'delete from ban_reason_links where ban_id=$1 and reason_id=$2', [banId, await reasonId(slug)])
  }
  // Deleting a book cascades to its bans, source links and reason links.
  const dropBook = async (id: number, slug: string, why: string) => {
    await keep('deleted_books', 'select * from books where id=$1', [id])
    await keep('deleted_book_authors', 'select * from book_authors where book_id=$1', [id])
    await keep('deleted_bans', 'select * from bans where book_id=$1', [id])
    await keep('deleted_source_links', 'select l.* from ban_source_links l join bans n on n.id=l.ban_id where n.book_id=$1', [id])
    await keep('deleted_reason_links', 'select l.* from ban_reason_links l join bans n on n.id=l.ban_id where n.book_id=$1', [id])
    await one(`book ${slug} deleted (${why})`, 'delete from books where id=$1 and slug=$2', [id, slug])
  }
  const author = async (name: string, slug: string) => {
    const r = await pg.query('insert into authors (slug, display_name) values ($1,$2) returning id', [slug, name])
    return r.rows[0].id
  }
  const relink = async (bookId: number, fromId: number, toId: number) => {
    await keep('book_authors', 'select * from book_authors where book_id=$1', [bookId])
    await one(`book ${bookId}: author ${fromId} → ${toId}`, 'update book_authors set author_id=$3 where book_id=$1 and author_id=$2', [bookId, fromId, toId])
  }
  const authorOf = async (bookId: number) => {
    const { rows } = await pg.query('select author_id from book_authors where book_id=$1', [bookId])
    if (rows.length !== 1) throw new Error(`book ${bookId}: ${rows.length} authors`)
    return rows[0].author_id
  }

  try {
    const publicLibrary = (await pg.query(`select id from scopes where slug='public_library'`)).rows[0].id
    const government = (await pg.query(`select id from scopes where slug='government'`)).rows[0].id

    console.log('Not books')
    await dropBook(12452, 'mingguan-pop-features', 'Malay weekly')
    await dropBook(12827, 'arena', "Emap's men's magazine")

    console.log('Wrong blurb or edition data')
    const noBlurb = 'description_book=null, description_source_type=null, description_source_url=null, data_quality_status=\'flagged\''
    await book(2036, noBlurb, [], `description_source_type='wikipedia_translated'`, 'Brave New World graphic novel: German blurb cleared')
    await book(10610, noBlurb, [], `description_book like 'October Revolution Island%'`, 'October Revolution: island blurb cleared')
    await book(14201, `${noBlurb}, first_published_year=1973, original_language='de'`, [], `first_published_year=1976`, 'Lenz: motorcycle blurb cleared, 1973, de')
    await book(23861, `${noBlurb}, isbn13=null, isbn_status='not_found', cover_url=null, cover_status='rejected_placeholder', first_published_year=null, openlibrary_work_id=null`, [], `isbn13='9781421539928'`, 'Bleach 9: omnibus ISBN, work id, cover, blurb, year cleared')
    await book(6948, `isbn13='9789628612291', first_published_year=2011, openlibrary_work_id=null`, [], `isbn13='9787811067705'`, 'Xianggang wu de jiu: own ISBN and year (Google Books m9NktwAACAAJ), foreign work id removed')
    await book(9550, `first_published_year=2008, original_language='fr'`, [], 'first_published_year=2010', 'Nothing But Your Skin: 2008, fr')

    console.log('Authors')
    await relink(40537, await authorOf(40537), await author('Abu Bakr Atiq Surabadi', 'abu-bakr-atiq-surabadi'))
    const anonymous = (await pg.query(`select id from authors where slug='anonymous'`)).rows[0].id
    await relink(22630, 16869, anonymous)
    await relink(17417, anonymous, 12123)
    await one('Izbrannye Khadisy: second author', 'insert into book_authors (book_id, author_id) values (17417, $1)', [35070])
    await keep('authors', 'select * from authors where id=$1', [10423])
    await one('C. Rodert-Dumas → Charles Robert-Dumas', `update authors set display_name='Charles Robert-Dumas', slug='charles-robert-dumas' where id=10423 and slug='c-rodert-dumas'`)
    await one('old author slug redirects', `insert into author_slug_aliases (slug, author_id, source) values ('c-rodert-dumas', 10423, 'sample-fix-2026-12-26')`)

    console.log('Ban data')
    await ban(5407, `scope_id=${publicLibrary}`, `scope_id=${government}`, "Tian'anmen: public library, not government")
    await ban(5494, `scope_id=${publicLibrary}`, `scope_id=${government}`, 'Xianggang wu de jiu: public library, not government')
    await ban(42350, `year_started=2025, year_ended=2026, action_type='restricted', status='rescinded'`, `year_started=2026 and action_type='banned'`, 'Scythe, Windsor: 2025, classroom refusal, reversed')
    await ban(62462, `status='historical'`, `status='active'`, 'Tafsir: historical (published 2002)')

    console.log('Reasons')
    await dropReason(33352, 'moral')
    await dropReason(33352, 'violence')
    await one('The Cape: sexual (inferred, Missouri SB 775)', `insert into ban_reason_links (ban_id, reason_id, basis) values (33352, $1, 'inferred')`, [await reasonId('sexual')])
    await dropReason(22039, 'lgbtq')
    await keep('ban_reason_links', 'select * from ban_reason_links where ban_id=$1', [4806])
    await one('Bhasin: political → religious', 'update ban_reason_links set reason_id=$1 where ban_id=4806 and reason_id=$2', [await reasonId('religious'), await reasonId('political')])

    console.log('Title')
    await book(28361, `title='Nova acta eruditorum Lipsiae (1756)'`, [], `title='Eadem publicata ann. 1756'`, 'Index continuation line retitled (decree of 13 Aug 1764)')

    console.log('Notes and sources')
    const note = async (banId: number, text: string) => {
      await keep('bans', 'select * from bans where id=$1', [banId])
      await one(`ban ${banId}: note extended`, `update bans set description = concat_ws(' ', description, $2::text) where id=$1`, [banId, text])
    }
    await note(62462, 'The permit was requested for the edition of this 11th-century commentary edited by Ali-Akbar Saidi-Sirjani.')
    await note(39751, 'Brandão lists Mário Sacramento, who wrote the preface; the book is a collection of letters.')
    const source = async (banId: number, name: string, url: string, type: string) => {
      const found = await pg.query('select id from ban_sources where source_url=$1', [url])
      const id = found.rows[0]?.id ?? (await pg.query('insert into ban_sources (source_name, source_url, source_type) values ($1,$2,$3) returning id', [name, url, type])).rows[0].id
      await one(`ban ${banId}: source ${name}`, 'insert into ban_source_links (ban_id, source_id) values ($1,$2)', [banId, id])
    }
    await source(42350, 'KRCB — After book ban reversal, young adult author speaks with Windsor High students', 'https://krcb.org/20260529101127/news-feed/after-book-ban-reversal-young-adult-author-speaks-with-windsor-high-students', 'news')
    await source(62462, 'Ensani.ir — article on the Saidi-Sirjani edition of Tafsir-e Surabadi', 'https://ensani.ir/fa/article/595616/', 'academic')
    await source(4806, "DNA India — Advocate's book about Muslims remains banned", 'https://dnaindia.com/mumbai/report-advocate-s-book-about-muslims-remains-banned-1331796/amp', 'news')

    if (isApply()) {
      writeFileSync('data/quality-sample-fix-backup-2026-12-26.json', JSON.stringify(backup, null, 1))
      await pg.query('commit'); console.log('applied')
    } else { await pg.query('rollback'); console.log('rolled back') }
  } catch (e) { await pg.query('rollback'); throw e } finally { await pg.end() }
}
main().catch((e) => { console.error(e); process.exit(1) })
