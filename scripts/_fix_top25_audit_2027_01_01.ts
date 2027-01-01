// Repairs found while checking a "25 controversial writers" dossier against the
// catalogue: Ma Jian (missing debut, wrong Red Dust year, no bio), Taslima Nasrin
// (Shame = Lajja, Dwikhandita scope), Sade (1904 "ban" = publication year) and
// split author/book records (Sade, Nabokov, Galeano).
// NOT merged: author 'rousseau' is another person (interwar jurist).
// Unsupported rows are marked "Unconfirmed:" (hidden from headlines), not deleted.
// Dry-run by default: runs everything in one transaction and rolls back.
import type { Client } from 'pg'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const CURATED = ['bbw_featured_selections', 'reading_club_classics', 'reading_club_currently_challenged',
  'reading_club_international', 'reading_club_theme_books', 'reading_club_young_readers']

let pg: Client
const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
const one = async (table: 'books' | 'authors', slug: string) => {
  const [row] = await q(`select * from ${table} where slug = $1`, [slug])
  if (!row) throw new Error(`${table} ${slug} not found`)
  return row
}

async function source(banId: number, name: string, url: string, type: string) {
  const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
    on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
  await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing`, [banId, s.id])
}

/** Fold one ban row into another: union sources and reasons, delete the extra row. */
async function foldBan(keep: number, drop: number) {
  await q(`insert into ban_source_links (ban_id, source_id, locator) select $1, source_id, locator from ban_source_links where ban_id = $2 on conflict do nothing`, [keep, drop])
  await q(`insert into ban_reason_links (ban_id, reason_id) select $1, reason_id from ban_reason_links where ban_id = $2 on conflict do nothing`, [keep, drop])
  const r = await q(`delete from bans where id = $1 returning id`, [drop])
  if (r.length !== 1) throw new Error(`ban ${drop} missing`)
  console.log(`  ban ${drop} folded into ${keep}`)
}

async function setBan(id: number, fields: Record<string, unknown>) {
  const keys = Object.keys(fields)
  const r = await q(`update bans set ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')} where id = $1 returning id`, [id, ...Object.values(fields)])
  if (r.length !== 1) throw new Error(`ban ${id} missing`)
  console.log(`  ban ${id}: ${keys.join(', ')}`)
}

async function setRow(table: 'books' | 'authors', slug: string, fields: Record<string, unknown>) {
  const row = await one(table, slug)
  const keys = Object.keys(fields)
  await q(`update ${table} set ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')} where id = $1`, [row.id, ...Object.values(fields)])
  console.log(`  ${table} ${slug}: ${keys.join(', ')}`)
}

async function mergeBook(keepSlug: string, dropSlug: string) {
  const keep = await one('books', keepSlug)
  const drop = await one('books', dropSlug)
  for (const t of CURATED)
    if ((await q(`select 1 from ${t} where book_id = $1 limit 1`, [drop.id])).length) throw new Error(`${dropSlug} is in ${t}`)
  await q(`insert into book_authors (book_id, author_id, role) select $1, author_id, role from book_authors b
    where b.book_id = $2 and not exists (select 1 from book_authors k join authors a on a.id = k.author_id where k.book_id = $1)`, [keep.id, drop.id])
  const moved = await q(`update bans set book_id = $1 where book_id = $2 returning id, country_code, year_started`, [keep.id, drop.id])
  await q(`update book_slug_aliases set book_id = $1 where book_id = $2`, [keep.id, drop.id])
  await q(`delete from books where id = $1`, [drop.id])
  await q(`insert into book_slug_aliases (slug, book_id, source) values ($1,$2,'legacy_slug') on conflict do nothing`, [drop.slug, keep.id])
  console.log(`  book ${dropSlug} → ${keepSlug}: ${moved.map((b) => `${b.country_code} ${b.year_started ?? '?'}`).join(', ')}`)
}

async function mergeAuthor(keepSlug: string, dropSlug: string) {
  const keep = await one('authors', keepSlug)
  const drop = await one('authors', dropSlug)
  await q(`delete from book_authors d using book_authors k where d.author_id = $2 and k.author_id = $1 and k.book_id = d.book_id`, [keep.id, drop.id])
  const moved = await q(`update book_authors set author_id = $1 where author_id = $2 returning book_id`, [keep.id, drop.id])
  await q(`update author_slug_aliases set author_id = $1 where author_id = $2`, [keep.id, drop.id])
  await q(`delete from authors where id = $1`, [drop.id])
  await q(`insert into author_slug_aliases (slug, author_id, source) values ($1,$2,'merge') on conflict (slug) do nothing`, [drop.slug, keep.id])
  console.log(`  author ${dropSlug} → ${keepSlug}: ${moved.length} book(s)`)
}

const GAO = ['Gao Xingjian on the 1987 recall of People\'s Literature (Independent Chinese PEN)', 'https://www.chinesepen.org/blog/archives/177772', 'ngo'] as const
const WWB_REVIEW = ['Words Without Borders, review of Stick Out Your Tongue (2006)', 'https://wordswithoutborders.org/book-reviews/stick-out-your-tongue-by-ma-jian/', 'press'] as const
const TIME = ['TIME, Ten Questions for Ma Jian', 'https://time.com/5572143/ma-jian-china-dream-novel-author/', 'news'] as const

async function maJian() {
  console.log('Ma Jian')
  await setRow('authors', 'ma-jian', {
    birth_year: 1953, birth_country: 'China',
    bio: 'Ma Jian is a Chinese-born writer, born in Qingdao in 1953. In 1987 the authorities recalled the issue of the magazine People\'s Literature that carried Stick Out Your Tongue, his stories set in Tibet, and his books have been banned in mainland China since. He wrote Red Dust, The Noodle Maker and Beijing Coma and lives in London.',
  })
  const text = 'Stick Out Your Tongue appeared in the magazine People\'s Literature in early 1987. According to Gao Xingjian, who had recommended it, the Propaganda Department ordered the issue recalled and the editor Liu Xinwu was suspended. Ma Jian\'s books have been banned in mainland China since.'
  const author = await one('authors', 'ma-jian')
  const [book] = await q(`insert into books (slug, title, title_native, original_language, first_published_year, description_book, description_ban, description_ban_status)
    values ('stick-out-your-tongue', 'Stick Out Your Tongue', '亮出你的舌苔或空空荡荡', 'zh', 1987, $1, $2, 'human_curated') returning id`,
    ['A group of stories set in Tibet, told by a Chinese traveller. First published in a Chinese literary magazine in 1987; Flora Drew\'s English translation appeared in 2006.', text])
  await q(`insert into book_authors (book_id, author_id, role) values ($1,$2,'author')`, [book.id, author.id])
  const [ban] = await q(`insert into bans (book_id, country_code, year_started, scope_id, action_type, status, description, confidence)
    select $1,'CN',1987,id,'banned','active',$2,'reported' from scopes where slug = 'government' returning id`, [book.id, text])
  await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = 'political'`, [ban.id])
  for (const s of [GAO, WWB_REVIEW, TIME]) await source(ban.id, ...s)
  console.log('  + book stick-out-your-tongue, +1 CN ban (1987)')

  const red = 'Ma Jian has said that a censored edition of Red Dust appeared in mainland China under a pseudonym, and that the authorities ordered all copies destroyed when they learned he was the author. He gives no year. His books have been banned in China since 1987.'
  await setBan(1060, { year_started: null, description: red })
  await source(1060, 'Words Without Borders, interview with Ma Jian and Flora Drew (2019)', 'https://wordswithoutborders.org/read/article/2019-05/an-interview-with-ma-jian-and-flora-drew/', 'press')
  await setRow('books', 'red-dust-ma-jian', { first_published_year: 2001, description_ban: red })
}

async function nasrin() {
  console.log('Taslima Nasrin')
  await foldBan(1053, 109)
  const shame = await one('books', 'shame-taslima-nasrin')
  await mergeBook('lajja', 'shame-taslima-nasrin')
  // Keep the English edition's ISBN and cover: Lajja carried a French ISBN.
  await setRow('books', 'lajja', { isbn13: shame.isbn13, cover_url: shame.cover_url })
  await setBan(1053, { year_started: null, description: 'Unconfirmed: Wikipedia has been cited for an Indian ban on Lajja (dated 1993 or 2003), but we have not found a record that supports it.' })
  await setBan(641, { year_started: 1993, confidence: 'verified', description: 'The Government of Bangladesh banned Lajja in 1993.' })
  await source(641, 'Amnesty International, ASA 13/014/1993', 'https://www.amnesty.org/en/wp-content/uploads/2021/06/asa130141993en.pdf', 'human_rights_report')

  await setBan(868, {
    region: 'West Bengal', year_ended: 2005, status: 'historical', confidence: 'verified',
    description: 'The state government of West Bengal banned Dwikhandita in November 2003. The Calcutta High Court lifted the ban on 22 September 2005.',
  })
  await source(868, 'Dawn, 23 September 2005', 'https://www.dawn.com/news/157949', 'news')
  await source(868, 'Rediff, 23 September 2005', 'https://www.rediff.com/news/2005/sep/23taslima.htm', 'news')
  await setBan(869, { description: 'A Bangladeshi court banned the book, published there as Ka, in 2003 after the writer Syed Shamsul Haq sued for defamation.' })
  await source(869, 'Scroll.in on the ban of Taslima Nasrin\'s autobiography', 'https://scroll.in/article/819696/the-strange-case-of-taslima-nasrin-and-authors-who-spearheaded-the-ban-of-her-autobiography', 'press')
  for (const slug of ['lajja', 'dwikhandita', 'amar-meyebela']) await setRow('books', slug, { original_language: 'bn' })
}

async function sade() {
  console.log('Sade')
  const text = 'The publisher Jean-Jacques Pauvert was prosecuted in Paris for his edition of Sade. In January 1957 the court ordered the books, The 120 Days of Sodom among them, confiscated and destroyed. On appeal in March 1958 the conviction stood, but the fine and the destruction order were dropped.'
  await setBan(858, { year_started: 1957, year_ended: 1958, description: text, confidence: 'reported' })
  await q(`delete from ban_source_links where ban_id = 858`)
  await source(858, 'Jean-Jacques Pauvert on the Sade trial', 'https://www.pileface.com/sollers/spip.php?article1235=', 'press')
  await source(858, 'Cabinet Pierrat, Sade and censorship (2025)', 'https://www.cabinetpierrat.com/2025/01/31/sade-celui-pour-qui-la-censure-aurait-pu-etre-inventee/', 'legal')

  await mergeBook('juliette', 'the-story-of-juliette-or-vice-amply-rewarded')
  await mergeBook('the-bedroom-philosophers', 'bedroom-philosophers-part-i-and-ii')
  await mergeBook('the-bedroom-philosophers', 'a-filosofia-na-alcova')
  await setRow('books', 'the-bedroom-philosophers', { title_native: 'La Philosophie dans le boudoir', original_language: 'fr', first_published_year: 1795 })
  await setRow('books', 'juliette', { original_language: 'fr' })
  for (const slug of ['de-sade', 'marques-de-sade', 'd-a-f-de-sade']) await mergeAuthor('marquis-de-sade', slug)
}

async function nabokov() {
  console.log('Nabokov')
  for (const slug of ['v-nabokov', 'vladimir-vladimirovich-nabokov']) await mergeAuthor('vladimir-nabokov', slug)
}

async function galeano() {
  console.log('Galeano')
  await foldBan(965, 27549)
  await setBan(965, { year_ended: 1983, description: 'Banned under the Argentine military dictatorship of 1976–1983. The book is in the catalogue of prohibited books held by the Comisión Provincial de la Memoria in Córdoba.' })
  await mergeBook('open-veins-of-latin-america', 'las-venas-abiertas-de-america-latina')
  await mergeAuthor('eduardo-galeano', 'galeano-eduardo')
  for (const id of [964, 966]) {
    await setBan(id, { description: 'Banned under military rule. No year is given in the sources we have.' })
    await source(id, 'Democracy Now, Eduardo Galeano, Chronicler of Latin America\'s Open Veins (2013)', 'https://www.democracynow.org/2013/5/8/eduardo_galeano_chronicler_of_latin_americas', 'news')
  }
  await setBan(967, { description: 'Unconfirmed: some accounts say Open Veins was banned in Brazil, but we have found no act or year, and a Portuguese edition appeared there in 1978.' })
  await setRow('books', 'open-veins-of-latin-america', {
    censorship_context: 'Eduardo Galeano\'s Open Veins of Latin America, published in 1971, was banned by military governments in Chile, Argentina and Uruguay. A ban in Brazil is sometimes claimed but we could not confirm it.',
  })
}

const PAGES = [
  '/authors/ma-jian', '/books/stick-out-your-tongue', '/books/red-dust-ma-jian', '/authors/taslima-nasrin',
  '/books/lajja', '/books/shame-taslima-nasrin', '/books/dwikhandita', '/books/amar-meyebela',
  '/authors/marquis-de-sade', '/authors/de-sade', '/authors/marques-de-sade', '/authors/d-a-f-de-sade',
  '/books/the-120-days-of-sodom', '/books/juliette', '/books/the-story-of-juliette-or-vice-amply-rewarded',
  '/books/the-bedroom-philosophers', '/books/bedroom-philosophers-part-i-and-ii', '/books/a-filosofia-na-alcova',
  '/authors/vladimir-nabokov', '/authors/v-nabokov', '/authors/vladimir-vladimirovich-nabokov',
  '/authors/eduardo-galeano', '/authors/galeano-eduardo', '/books/open-veins-of-latin-america',
  '/books/las-venas-abiertas-de-america-latina', '/books/violencia-y-enajenacion',
  '/countries/cn', '/countries/in', '/countries/bd', '/countries/fr', '/countries/ar', '/countries/br',
]

async function main() {
  pg = newPgClient()
  await pg.connect()
  const tally = async () => (await q(`select (select count(*)::int from books) books, (select count(*)::int from authors) authors,
    (select count(*)::int from bans) bans, (select count(*)::int from bans where description ilike 'Unconfirmed:%') unconfirmed`))[0]
  await q('begin')
  try {
    console.log('before', await tally())
    await maJian()
    await nasrin()
    await sade()
    await nabokov()
    await galeano()
    console.log('after', await tally())
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await bustPaths(PAGES)
}
main().catch((e) => { console.error(e); process.exit(1) })
