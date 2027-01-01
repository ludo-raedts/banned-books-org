// Second round for the "25 controversial writers" check: errors confirmed by
// reading the sources (docs/drafts/top25-source-research-2027-01-01.md).
// Weak or single-snippet findings and additions are deliberately left out.
// Unsupported rows are marked "Unconfirmed:" (hidden from headlines), not deleted.
// Dry-run by default: runs everything in one transaction and rolls back.
import type { Client } from 'pg'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const CURATED = ['bbw_featured_selections', 'reading_club_classics', 'reading_club_currently_challenged',
  'reading_club_international', 'reading_club_theme_books', 'reading_club_young_readers']

let pg: Client
const touched = new Set<string>()
const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
const one = async (table: 'books' | 'authors', slug: string) => {
  const [row] = await q(`select * from ${table} where slug = $1`, [slug])
  if (!row) throw new Error(`${table} ${slug} not found`)
  return row
}

async function touchBan(id: number) {
  const [r] = await q(`select b.slug, n.country_code from bans n join books b on b.id = n.book_id where n.id = $1`, [id])
  if (!r) throw new Error(`ban ${id} missing`)
  touched.add(`/books/${r.slug}`).add(`/countries/${r.country_code.toLowerCase()}`)
}

async function setBan(id: number, fields: Record<string, unknown>) {
  await touchBan(id)
  const keys = Object.keys(fields)
  await q(`update bans set ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')} where id = $1`, [id, ...Object.values(fields)])
  console.log(`  ban ${id}: ${keys.map((k) => (k === 'description' ? k : `${k}=${fields[k]}`)).join(', ')}`)
}

const unconfirmed = (id: number, why: string) => setBan(id, { description: `Unconfirmed: ${why}`, confidence: 'unverified' })

async function source(banId: number, name: string, url: string, type: string) {
  const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
    on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
  await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing`, [banId, s.id])
}

const dropSource = (banId: number, like: string) =>
  q(`delete from ban_source_links l using ban_sources s where s.id = l.source_id and l.ban_id = $1 and s.source_url like $2`, [banId, like])

async function foldBan(keep: number, drop: number) {
  await touchBan(drop)
  await q(`insert into ban_source_links (ban_id, source_id, locator) select $1, source_id, locator from ban_source_links where ban_id = $2 on conflict do nothing`, [keep, drop])
  await q(`insert into ban_reason_links (ban_id, reason_id) select $1, reason_id from ban_reason_links where ban_id = $2 on conflict do nothing`, [keep, drop])
  await q(`delete from bans where id = $1`, [drop])
  console.log(`  ban ${drop} folded into ${keep}`)
}

async function setBook(slug: string, fields: Record<string, unknown>) {
  const row = await one('books', slug)
  const keys = Object.keys(fields)
  await q(`update books set ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')} where id = $1`, [row.id, ...Object.values(fields)])
  touched.add(`/books/${slug}`)
  console.log(`  book ${slug}: ${keys.join(', ')}`)
}

async function mergeBook(keepSlug: string, dropSlug: string) {
  const keep = await one('books', keepSlug)
  const drop = await one('books', dropSlug)
  for (const t of CURATED)
    if ((await q(`select 1 from ${t} where book_id = $1 limit 1`, [drop.id])).length) throw new Error(`${dropSlug} is in ${t}`)
  const authors = await q(`select a.slug from book_authors ba join authors a on a.id = ba.author_id where ba.book_id in ($1,$2)`, [keep.id, drop.id])
  const moved = await q(`update bans set book_id = $1 where book_id = $2 returning country_code, year_started`, [keep.id, drop.id])
  await q(`update book_slug_aliases set book_id = $1 where book_id = $2`, [keep.id, drop.id])
  await q(`delete from books where id = $1`, [drop.id])
  await q(`insert into book_slug_aliases (slug, book_id, source) values ($1,$2,'legacy_slug') on conflict do nothing`, [drop.slug, keep.id])
  touched.add(`/books/${keepSlug}`).add(`/books/${dropSlug}`)
  for (const a of authors) touched.add(`/authors/${a.slug}`)
  for (const b of moved) touched.add(`/countries/${b.country_code.toLowerCase()}`)
  console.log(`  book ${dropSlug} → ${keepSlug}: ${moved.map((b) => `${b.country_code} ${b.year_started ?? '?'}`).join(', ')}`)
}

const HANAFI = ['Hanafi, Leiden University PhD thesis (2022) on Pramoedya and censorship', 'https://hdl.handle.net/1887/3281344', 'academic'] as const
const BLUM = ['A. V. Blum, Запрещенные книги русских писателей и литературоведов 1917–1991 (2003)', 'https://imwerden.de/pdf/blum_zapreshchennye_knigi_1917-1991_2003__ocr.pdf', 'academic'] as const

async function authoritarian() {
  console.log('Authoritarian states')
  const gadis = 'The Attorney General of Indonesia banned Gadis Pantai (The Girl from the Coast) by a decree of 3 August 1988, together with Hikayat Siti Mariah.'
  await setBan(29253, { year_started: 1988, year_ended: null, description: gadis })
  await dropSource(29253, '%upi.com%')
  await source(29253, ...HANAFI)
  await setBook('the-girl-from-the-coast', { description_ban: gadis })

  for (const id of [93, 94, 617]) await setBan(id, { year_ended: 1988 })
  await setBan(634, {
    year_started: 1974, year_ended: 1988,
    description: 'A Glavlit order of January 1974 withdrew all works by Solzhenitsyn from Soviet libraries and bookshops. A note of the Central Committee returned them on 31 December 1988.',
  })
  await dropSource(634, '%wikipedia.org%')
  await source(634, ...BLUM)
  await setBan(58716, { year_ended: 1989 })
  await setBan(58717, { year_ended: 1958 })

  await setBan(20, { year_started: null, year_ended: 1987, description: 'Orwell’s works were banned in the Soviet Union until 1987. We have found no order that names Animal Farm and no start year.' })
  await dropSource(20, '%ala.org%')
  await dropSource(20, '%nuigalway%')
  await source(20, 'RVB, Russian edition notes on Orwell', 'https://rvb.ru/pt/orwell/', 'academic')

  await setBan(640, { year_started: 1990, description: 'Women Without Men appeared in Tehran in June 1990. Parsipur and the publisher were detained in August 1990; they were later acquitted, but the book stayed banned.' })
  await setBan(799, { year_started: 1990, description: 'Parsipur’s work has been banned in Iran since the 1990 case over Women Without Men. We have found no separate order for this novel.' })
  for (const id of [640, 799]) {
    await source(id, 'Middle East Watch, Guardians of Thought (1993)', 'https://iranrights.org/library/document/88/guardians-of-thought-limits-on-freedom-of-expression-in-iran', 'human_rights_report')
  }
  await dropSource(799, '%article19.org%')
  await foldBan(640, 6022)
  await foldBan(799, 6031)
  await setBook('women-without-men', {
    censorship_context: 'Women Without Men appeared in Tehran in June 1990. In August 1990 Shahrnush Parsipur and the publisher were detained. They were later acquitted, but the book stayed banned.',
  })

  await setBan(5949, { year_started: 1965, year_ended: 1990 })
  await source(5949, 'Albanian Wikipedia, Përbindëshi', 'https://sq.wikipedia.org/wiki/P%C3%ABrbind%C3%ABshi_(Roman)', 'wikipedia')
}

async function marx() {
  console.log('Marx')
  const engels = await one('authors', 'friedrich-engels')
  const book = await one('books', 'revolucao-e-contra-revolucao')
  await q(`insert into book_authors (book_id, author_id, role) values ($1,$2,'author') on conflict do nothing`, [book.id, engels.id])
  touched.add('/books/revolucao-e-contra-revolucao').add('/authors/friedrich-engels').add('/authors/karl-marx')
  console.log('  + Engels on revolucao-e-contra-revolucao')
  await mergeBook('the-class-struggles-in-france-1848-1850', 'a-luta-de-classes-em-franca-1848-1850')
  await mergeBook('das-kapital', 'das-kapital-kritik-der-politischen-okonomie')
  await mergeBook('theories-of-surplus-value', 'history-of-theories-of-surplus-value')
  await setBook('theories-of-surplus-value', { first_published_year: null })
  await mergeBook('saemtliche-schriften-karl-marx', 'toutes-ses-oeuvres-karl-marx')
  await setBook('saemtliche-schriften-karl-marx', { title: 'All works (Karl Marx)' })
}

async function obscenity() {
  console.log('Obscenity and the Index')
  for (const id of [5778, 29874])
    await unconfirmed(id, 'Wikipedia has been cited for a Vatican ban, but we did not find Sade or this title in the editions of the Index that we searched.')

  await setBan(13107, {
    year_started: null, year_ended: 1962, status: 'rescinded', institution: null,
    description: 'Copies of Lady Chatterley’s Lover were seized as obscene in Canada. In 1962 the Supreme Court held in Brodie v. The Queen that the novel was not obscene.',
  })
  await source(13107, 'J. Cameron, on Brodie v. The Queen [1962] S.C.R. 681', 'https://www.yorku.ca/jcameron/chapter_vi.htm', 'academic')
  await setBan(1004, { year_started: 1929, year_ended: 1965 })
  await source(1004, 'National Archives of Australia exhibition on banned books', 'https://artsandculture.google.com/story/3wXRe6KPfhBeJQ', 'government')
  await setBan(5017, { year_started: 1969, action_type: 'restricted' })
  await source(5017, 'New Zealand Gazette 1969, Indecent Publications Tribunal decision on Juliette', 'https://gazette.howison.co.nz/nzg/1969/issue/72/page/2217', 'government')

  await unconfirmed(1074, 'Wikipedia has been cited for a British ban, but the article only mentions a ban in the United States.')
  await setBook('tropic-of-capricorn', { description_ban: 'Banned in the United States until 1961 and in Australia because of explicit sexual content.' })
  await setBan(879, { year_ended: 1961 })
  await setBan(61, { year_ended: 1964 })
  await foldBan(27956, 29132)
  await setBan(60, { year_ended: 1933 })
  await source(60, 'Library of Congress, James Joyce, Ulysses and the Meaning of Obscenity', 'https://blogs.loc.gov/law/2016/02/james-joyce-ulysses-and-the-meaning-of-obscenity/', 'government')

  await foldBan(39671, 29486)
  await foldBan(40128, 29487)
  await setBan(40128, {
    year_started: null,
    description: 'Banned in Portugal under the Estado Novo. José Brandão’s list gives 1955 without saying whether that is the year of the edition or of the ban.',
  })
  await unconfirmed(1038, 'Wikipedia has been cited for a British ban in 1793, but the article does not mention one.')
  await mergeBook('juliette', 'the-prosperity-of-vice')
}

async function modern() {
  console.log('Modern writers')
  await setBan(29361, {
    description: 'A shipment of 14,846 copies reached Valparaíso from Colombia on 28 October 1986. It was seized on 19 November and burned on 28 November on the order of the military zone chief, who acknowledged this in a letter to the Colombian consul in January 1987.',
    confidence: 'verified',
  })
  await dropSource(29361, '%wikipedia.org%')
  await source(29361, 'Librosprohibidos.cl, El Mercurio de Valparaíso, 27 January 1987', 'https://www.librosprohibidos.cl/diario-el-mercurio-de-valparaiso-27-enero-1987-pag-3/', 'reference')
  await source(29361, 'Museo de la Memoria y los Derechos Humanos, on the burning of the Littín book', 'https://www.mmdh.cl/noticias/historias-con-memoria/post-noticia-12', 'museum')

  await setBan(106, { year_ended: 1979, status: 'rescinded', description: 'The Publications Control Board banned Burger’s Daughter in 1979. The Publications Appeal Board lifted the ban three months later.' })

  const moor = 'Indian customs held up imports of The Moor’s Last Sigh from late 1995, a de facto ban over a character seen as the Shiv Sena leader Bal Thackeray. It was lifted in 1996 after a court challenge.'
  await setBan(1791, { year_ended: 1996, status: 'rescinded', region: null, description: moor })
  await source(1791, 'Deseret News / New York Times, India removes its ban on latest Rushdie novel (1996)', 'https://www.deseret.com/1996/3/17/19231086/india-removes-its-ban-on-latest-rusdie-novel', 'news')
  await source(1791, 'Supreme Court Observer, book bans and the courts', 'https://www.scobserver.in/75-years-of-sc/appealing-to-prurient-interests-book-bans-the-courts-the-mob/', 'legal')
  await setBook('the-moors-last-sigh', { description_ban: moor })

  await unconfirmed(108, 'Wikipedia has been cited for an Indian ban, but neither the article on the novel nor the list of books banned in India mentions one.')
  await setBook('midnights-children', { description_ban: 'Indira Gandhi sued in the British courts over one sentence, which was removed. We have found no ban in India.' })
  await unconfirmed(876, 'Wikipedia has been cited for a Colombian ban, but the article does not mention one.')
  await unconfirmed(29495, 'A censor-proofreader is reported to have altered the 1962 Madrid edition, but the cited article does not mention a government restriction.')
  await setBook('in-evil-hour', { description_ban: 'García Márquez disowned the altered 1962 Madrid edition. We have not confirmed that the Spanish state restricted the book.' })
  await unconfirmed(4737, 'Wikipedia has been cited for a Kenyan ban, but the article does not mention one.')
  await setBook('detained-a-writers-prison-diary', { description_ban: 'Ngũgĩ’s diary of his detention without trial in 1977–1978. We have not confirmed that Kenya banned it.' })

  const since1987 = 'Ma Jian’s books have been banned in mainland China since 1987.'
  await setBan(1061, { year_started: null, description: `${since1987} We know of no separate order or date for The Noodle Maker, written in Hong Kong in 1990.` })
  await setBan(803, { year_started: null, description: `${since1987} Beijing Coma is reported as banned there; we know of no order or date.` })
}

async function main() {
  pg = newPgClient()
  await pg.connect()
  const tally = async () => (await q(`select (select count(*)::int from books) books, (select count(*)::int from authors) authors,
    (select count(*)::int from bans) bans, (select count(*)::int from bans where description ilike 'Unconfirmed:%') unconfirmed`))[0]
  await q('begin')
  try {
    console.log('before', await tally())
    await authoritarian()
    await marx()
    await obscenity()
    await modern()
    console.log('after', await tally())
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  console.log(`${touched.size} pages touched`)
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await bustPaths([...touched])
}
main().catch((e) => { console.error(e); process.exit(1) })
