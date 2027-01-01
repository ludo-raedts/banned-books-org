// Additions from the "25 controversial writers" research, each checked against
// its source: Twain (Concord, Denver, Brooklyn), Solzhenitsyn, Sade (NZ),
// Miller (Norway), Rousseau (Index). Reading Concord also showed that our Tom
// Sawyer "Concord 1885" row is really Huckleberry Finn's.
// Dry-run by default: runs everything in one transaction and rolls back.
import type { Client } from 'pg'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

let pg: Client
const touched = new Set<string>()
const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
const one = async (table: 'books' | 'authors', slug: string) => {
  const [row] = await q(`select * from ${table} where slug = $1`, [slug])
  if (!row) throw new Error(`${table} ${slug} not found`)
  return row
}

type Source = readonly [name: string, url: string, type: string]
type Ban = {
  cc: string; year: number; end?: number; scope: string; action?: string; status?: string
  region?: string; institution?: string; text: string; reason: string; confidence?: string
}

async function source(banId: number, [name, url, type]: Source) {
  const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
    on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
  await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing`, [banId, s.id])
}

async function addBan(slug: string, b: Ban, src: Source) {
  const book = await one('books', slug)
  const [row] = await q(`insert into bans (book_id, country_code, year_started, year_ended, scope_id, action_type, status, region, institution, description, confidence)
    select $1,$2,$3,$4,id,$5,$6,$7,$8,$9,$10 from scopes where slug = $11 returning id`,
    [book.id, b.cc, b.year, b.end ?? null, b.action ?? 'banned', b.status ?? 'historical', b.region ?? null, b.institution ?? null, b.text, b.confidence ?? 'verified', b.scope])
  const r = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = $2 returning reason_id`, [row.id, b.reason])
  if (r.length !== 1) throw new Error(`reason ${b.reason} missing`)
  await source(row.id, src)
  touched.add(`/books/${slug}`).add(`/countries/${b.cc.toLowerCase()}`)
  console.log(`  + ban ${slug}: ${b.cc} ${b.year} ${b.scope} ${b.action ?? 'banned'}`)
}

async function addBook(slug: string, title: string, authorSlug: string, lang: string, year: number | null, text: string) {
  const author = await one('authors', authorSlug)
  const [book] = await q(`insert into books (slug, title, original_language, first_published_year, description_book, description_ban, description_ban_status)
    values ($1,$2,$3,$4,$5,$6,'human_curated') returning id`, [slug, title, lang, year, text, text])
  await q(`insert into book_authors (book_id, author_id, role) values ($1,$2,'author')`, [book.id, author.id])
  touched.add(`/books/${slug}`).add(`/authors/${authorSlug}`)
  console.log(`  + book ${slug}`)
}

async function setRow(table: 'books' | 'bans', key: string | number, fields: Record<string, unknown>) {
  const keys = Object.keys(fields)
  const r = await q(`update ${table} set ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')} where ${table === 'books' ? 'slug' : 'id'} = $1 returning id`, [key, ...Object.values(fields)])
  if (r.length !== 1) throw new Error(`${table} ${key} missing`)
  console.log(`  ${table} ${key}: ${keys.join(', ')}`)
}

const CONCORD: Source = ['University of Virginia, Mark Twain in His Times: the Concord Library ban', 'https://twain.lib.virginia.edu/huckfinn/hfconcrd.html', 'academic']
const MTP: Source = ['Mark Twain Project, Autobiographical Dictation of 9 April 1906, with notes', 'https://marktwainproject.org/writings/autobiography3/autobiography/autobio_dictations/autobio2_1906-04-09/', 'academic']
const NZ: Source = ['New Zealand Classification Office, Books banned in Aotearoa', 'https://www.classificationoffice.govt.nz/documents/297/title_20250922_Books_banned_in_Aotearoa.pdf', 'government']

async function twain() {
  console.log('Mark Twain')
  const HUCK = 'the-adventures-of-huckleberry-finn'
  const concord = 'In March 1885 the library committee of Concord, Massachusetts, took Huckleberry Finn off the shelves of the public library.'
  const [s2] = await q(`select id from scopes where slug = 'public_library'`)
  await setRow('bans', 22, { scope_id: s2.id, region: 'Massachusetts', institution: 'Concord Public Library', description: concord, confidence: 'verified' })
  await q(`delete from ban_source_links l using ban_sources s where s.id = l.source_id and l.ban_id = 22 and s.source_url like '%ala.org%'`)
  await source(22, CONCORD)
  await addBan(HUCK, { cc: 'US', year: 1902, scope: 'public_library', region: 'Colorado', institution: 'Denver Public Library', reason: 'moral',
    text: 'In August 1902 the Denver Public Library removed Huckleberry Finn after local clergymen attacked it as immoral and sacrilegious.' }, MTP)
  const brooklyn = 'In 1905 the Brooklyn Public Library moved its copies of Tom Sawyer and Huckleberry Finn from the children’s rooms to the adults’ department.'
  for (const slug of [HUCK, 'the-adventures-of-tom-sawyer'])
    await addBan(slug, { cc: 'US', year: 1905, scope: 'public_library', action: 'restricted', region: 'New York', institution: 'Brooklyn Public Library', reason: 'moral', text: brooklyn }, MTP)
  await setRow('books', HUCK, { description_ban: 'Early objections called the book coarse and a bad example for the young: Concord’s public library removed it in 1885 and Denver’s in 1902. Later objections concern its racial language and stereotypes.' })

  await setRow('bans', 29125, { confidence: 'unverified', description: 'Unconfirmed: the Concord library’s 1885 ban was of Huckleberry Finn; we have found nothing showing that it also removed Tom Sawyer.' })
  await setRow('bans', 1173, { confidence: 'unverified', status: 'historical', description: 'Unconfirmed: 1876 is the year the book was published; we have found no ban from that year.' })
  await setRow('books', 'the-adventures-of-tom-sawyer', {
    censorship_context: 'In 1905 the Brooklyn Public Library moved its copies of The Adventures of Tom Sawyer and Huckleberry Finn from the children’s rooms to the adults’ department. Tom Sawyer was later challenged in Richardson’s high schools over "inappropriate language" and text that some might find "sensitive or controversial"; an alternate book was allowed.',
  })
  touched.add('/books/the-adventures-of-tom-sawyer').add('/authors/mark-twain').add('/countries/us')
}

async function others() {
  console.log('Solzhenitsyn, Sade, Miller, Rousseau')
  await addBan('august-1914', { cc: 'SU', year: 1974, end: 1988, scope: 'government', reason: 'political',
    text: 'A Glavlit order of January 1974 withdrew all works by Solzhenitsyn from Soviet libraries and bookshops. A note of the Central Committee returned them on 31 December 1988.' },
    ['A. V. Blum, Запрещенные книги русских писателей и литературоведов 1917–1991 (2003)', 'https://imwerden.de/pdf/blum_zapreshchennye_knigi_1917-1991_2003__ocr.pdf', 'academic'])

  await addBan('juliette', { cc: 'NZ', year: 1972, scope: 'government', status: 'active', reason: 'obscenity',
    text: 'The New Zealand Indecent Publications Tribunal classified Juliette as indecent (IPT 72-504).' }, NZ)
  const complete = 'The New Zealand Indecent Publications Tribunal classified this collection as indecent (IPT 75-834).'
  await addBook('the-complete-marquis-de-sade', 'The Complete Marquis de Sade', 'marquis-de-sade', 'fr', null, 'An English-language collection of writings by the Marquis de Sade.')
  await setRow('books', 'the-complete-marquis-de-sade', { description_ban: complete })
  await addBan('the-complete-marquis-de-sade', { cc: 'NZ', year: 1975, scope: 'government', status: 'active', reason: 'obscenity', text: complete }, NZ)

  await addBan('sexus', { cc: 'NO', year: 1959, scope: 'government', reason: 'obscenity', confidence: 'reported',
    text: 'On 30 April 1959 the Supreme Court of Norway banned Henry Miller’s Sexus as obscene.' },
    ['Norwegian Wikipedia, 1959', 'https://no.wikipedia.org/wiki/1959', 'wikipedia'])

  const beaumont = 'Prohibited by a decree of 16 June 1766, as recorded in the Index Librorum Prohibitorum (Rome, 1877 edition).'
  await addBook('lettre-a-christophe-de-beaumont', 'Lettre à Christophe de Beaumont', 'jean-jacques-rousseau', 'fr', 1763,
    'Rousseau’s open letter answering the Archbishop of Paris, Christophe de Beaumont, who had condemned Émile.')
  await setRow('books', 'lettre-a-christophe-de-beaumont', { description_ban: beaumont })
  await addBan('lettre-a-christophe-de-beaumont', { cc: 'VA', year: 1766, end: 1966, scope: 'church', reason: 'religious', text: beaumont },
    ['Index Librorum Prohibitorum (Rome, 1877 edition)', 'https://archive.org/details/index-librorum-prohibitorum-catholic', 'government'])
}

async function main() {
  pg = newPgClient()
  await pg.connect()
  const tally = async () => (await q(`select (select count(*)::int from books) books, (select count(*)::int from bans) bans,
    (select count(*)::int from bans where description ilike 'Unconfirmed:%') unconfirmed`))[0]
  await q('begin')
  try {
    console.log('before', await tally())
    await twain()
    await others()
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
