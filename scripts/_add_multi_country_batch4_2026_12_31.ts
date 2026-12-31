// Batch 4, books 151-200 of the multi-country research, see
// docs/drafts/multi-country-research/verification-batch4-151-200.md: 30 ban rows,
// merge of the duplicate Zola all-works record, one ban year and three years.
// Dry-run by default (rolls back); --apply writes.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Src = [name: string, url: string, type: string]
const DELAWARE: Src = ['University of Delaware Library: Banned Books (2016)', 'https://exhibitions.lib.udel.edu/banned-books-2016/home/banned-books/', 'academic']
const BARME: Src = ['Geremie R. Barmé, Shades of Mao: The Posthumous Cult of the Great Leader', 'https://api.pageplace.de/preview/DT0400.9781315285764_A30902020/preview-9781315285764_A30902020.pdf', 'academic']
const KENYA: Src = ['Laws of Kenya, Penal Code (Cap. 63), Prohibited Publications Order', 'https://www.dci.go.ke/sites/default/files/2024-05/Penal_Code_cap_63.pdf', 'government']
const JACOBSEN: Src = ['Jacobsens\' Index of Objectionable Literature (Customs Act No. 55 of 1955), Cory Library, Rhodes University', 'https://digitalarchives.ru.ac.za/s/cory/item/14918', 'government']
const BRANDAO: Src = ['José Brandão, Livros proibidos nos anos da ditadura de 1933 a 1974', 'https://bibliblogue.wordpress.com/wp-content/uploads/2012/04/200412livrosproibidos33_74.pdf', 'reference']
const ALA: Src = ['ALA: Banned and/or Challenged Books from the Radcliffe Publishing Course Top 100 Novels', 'https://www.ala.org/Template.cfm?ContentID=136590&Section=bbwlinks&Template+%3FContentManagement%2FContentDisplay..cfm=', 'reference']
const WILKES: Src = ['The Naked and the Dead, publishing history, Norman Mailer Papers (Wilkes University)', 'https://archivesspace.wilkes.edu/files/normanmailer/1.12_EditsForHarperPerennialBritishEditionOfAnAmericanDream-WithEmailCorrespondenceFromKathrynLewisAtWylieAgency_March_2006.pdf', 'academic']
const TCDSB: Src = ['Canadian Polish Congress, Toronto District: press release (21 February 2014)', 'https://kpk-toronto.org/wp-content/uploads/maus_2014_02_21_press_release.pdf', 'news']
const VASSAR: Src = ['Vassar College Archives: Aspects of the Publishing History of Uncle Tom\'s Cabin', 'https://www.vassar.edu/specialcollections/exhibit-highlights/2001-2005/stowe/essay2.html', 'academic']
const CRUCES: Src = ['Susana Cruces Colado, Traducción y reescritura de Camus en España (1949-1975)', 'https://dialnet.unirioja.es/descarga/articulo/1219481.pdf', 'academic']
const TIERRA: Src = ['Tierra Vasca (Basque exile periodical), Censura; Eusko Ikaskuntza archive', 'https://www.eusko-ikaskuntza.eus/PDFFondo/irujo/26146.pdf', 'news']
const STUDIA: Src = ['Reading and Censorship in Early Modern Europe, Studia Aurea Monográfica 2', 'https://ddd.uab.cat/pub/llibres/2010/65596/stuarmon_a2010n2.pdf', 'academic']
const MEMOIRE: Src = ['France Mémoire (Institut de France): Montesquieu publie les Lettres persanes', 'https://www.france-memoire.fr/dossiers/montesquieu-publie-les-lettres-persanes/', 'reference']
const OXFORD: Src = ['Rethinking Materialism (Oxford University Research Archive)', 'https://ora.ox.ac.uk/objects/uuid%3A44de01c0-db06-45b7-a230-2fea4941b7e2/files/m6e8f3ed908cda927eeca7d5a801fcd28', 'academic']
const KNAW: Src = ['Political Thought in the Dutch Republic (KNAW)', 'https://dwc.knaw.nl/DL/publications/PU00010808.pdf', 'academic']
const HOBBES_AT: Src = ['Zensurdatenbank, Komparatistik Wien: Hobbes, Leviathan', 'https://zensur.univie.ac.at/?dbv=6z90t0m&d=p6rAjjR4ZqiJZhXpbkGtOw&q=hobbes&l=FFFFFFFFFFFFFFFF&ol=FFFFFFFFFFFFFFFF&c=FFFFFFFFFFFFFF77&mi=1503&ma=1849', 'academic']
const SHERRY: Src = ['Samantha Sherry, Puritanical Censorship (thesis, University of Edinburgh)', 'https://era.ed.ac.uk/server/api/core/bitstreams/07015fc5-34c8-4b98-a07f-87bacb491757/content', 'academic']
const LYSIS_AT: Src = ['Zensurdatenbank, Komparatistik Wien: Aristophanes, Werke Tl. 3', 'https://zensur.univie.ac.at/?dbv=6z90t0m&d=VsLpelVL8bafpU6dh46dgw&q=aristophanes&l=FFFFFFFFFFFFFFFF&ol=FFFFFFFFFFFFFFFF&c=FFFFFFFFFFFFFF77&mi=1503&ma=1849', 'academic']
const GEIST_AT: Src = ['Zensurdatenbank, Komparatistik Wien: Montesquieu, Vom Geist der Gesetze', 'https://zensur.univie.ac.at/?dbv=6z90t0m&d=HOnU%2BBGwT74HwowfL1wdVw&q=montesquieu&l=FFFFFFFFFFFFFFFF&ol=FFFFFFFFFFFFFFFF&c=FFFFFFFFFFFFFF77&mi=1503&ma=1849', 'academic']
const SVD: Src = ['Svenska Dagbladet: Tintin utrensad från bibliotek (2012)', 'https://www.svd.se/a/79939d31-1a2a-3019-b5db-26fbff7c778a/tintin-utrensad-fran-bibliotek', 'news']
const RVB: Src = ['Russian Virtual Library: Джордж Оруэлл', 'https://rvb.ru/pt/orwell/', 'reference']
const OTTOMAN: Src = ['Prohibited Books (Neşriyat-ı Muzırra), research project', 'https://literary-censorship.rarebook-ubfc.fr/?page_id=20', 'academic']
const MINPAKU: Src = ['National Museum of Ethnology (Japan): The Arabian Nights in Japan', 'https://www.minpaku.ac.jp/nihu/cmmes/activities/pdf/arabpoem.pdf', 'academic']
const GUARD: Src = ['The Guard (Eugene, Oregon), 16 August 1929', 'https://oregonnews.uoregon.edu/lccn/sn96088108/1929-08-16/ed-1/seq-4.pdf', 'news']
const CORNELL: Src = ['Cornell University Library exhibit: Index of Prohibited Books', 'https://exhibits.library.cornell.edu/Paper-exhibit/feature/index-of-prohibited-books', 'academic']
const KORAN_AT: Src = ['Zensurdatenbank, Komparatistik Wien: Der Koran (1746)', 'https://zensur.univie.ac.at/?dbv=6z90t0m&d=okjOkMgdN4xH9ZrusR%2FpNA&q=alcoran&l=FFFFFFFFFFFFFFFF&ol=FFFFFFFFFFFFFFFF&c=FFFFFFFFFFFFFF77&mi=1503&ma=1849', 'academic']
const RFA: Src = ['Radio Free Asia: Xinjiang Authorities Confiscate Extremist Qurans (2017)', 'https://www.rfa.org/english/news/uyghur/qurans-05252017142212.html', 'news']
const LISTE: Src = ['Liste des schädlichen und unerwünschten Schrifttums, Stand vom 31. Dezember 1938 (scan, ULB Bonn)', 'https://digitale-sammlungen.ulb.uni-bonn.de/download/pdf/7601450', 'government']
const BBC: Src = ['BBC News: Paulo Coelho\'s books are banned from Iran (2011)', 'https://www.bbc.com/news/entertainment-arts-12161542', 'news']

type Extra = { scope?: string; action?: 'restricted'; status?: 'active' | 'rescinded'; region?: string; reported?: true }
type Ban = Extra & { book?: number; work?: string; cc: string; from?: number; to?: number; reason: string; src: Src; text: string }
const BANS: Ban[] = [
  { book: 13624, cc: 'GB', scope: 'government', from: 1957, to: undefined, reason: 'drugs', src: DELAWARE, text: 'British censors banned the first British edition almost immediately, and nearly all copies were recalled to be destroyed.', reported: true },
  { book: 6265, cc: 'CN', scope: 'government', from: 1979, to: undefined, reason: 'political', src: BARME, text: 'In February 1979 the Department of Propaganda ordered all copies, in Chinese and other languages, removed from sale.', action: 'restricted' },
  { book: 6265, cc: 'KE', scope: 'customs', from: undefined, to: undefined, reason: 'political', src: KENYA, text: 'The Prohibited Publications Order bans importing the 1966 edition of the Foreign Languages Press, Peking.' },
  { book: 6265, cc: 'ZA', scope: 'customs', from: 1967, to: undefined, reason: 'political', src: JACOBSEN, text: 'Listed in Jacobsens’ Index of Objectionable Literature under customs list CL.480, dated 13 April 1967.' },
  { book: 6265, cc: 'PT', scope: 'government', from: undefined, to: undefined, reason: 'political', src: BRANDAO, text: 'A Portuguese edition appears in José Brandão’s list of books banned under the dictatorship.', reported: true },
  { book: 143, cc: 'AU', scope: 'government', from: 1949, to: undefined, reason: 'obscenity', src: ALA, text: 'The American Library Association records that the novel was banned in Australia in 1949.', reported: true },
  { book: 143, cc: 'GB', scope: 'government', from: 1949, to: 1949, reason: 'obscenity', src: WILKES, text: 'In May 1949 an injunction held up publication while the Attorney General considered the case; he decided not to ban the novel.', action: 'restricted' },
  { book: 122, cc: 'CA', scope: 'school', from: 2014, to: 2014, reason: 'other', src: TCDSB, text: 'In January 2014 the Toronto Catholic District School Board put a moratorium of one semester on the book in its secondary schools, without withdrawing it.', action: 'restricted', region: 'Ontario', reported: true },
  { book: 47, cc: 'RU', scope: 'government', from: undefined, to: undefined, reason: 'political', src: VASSAR, text: 'The book was banned by the czars, so there were no early Russian translations.', region: 'Russian Empire' },
  { book: 92, cc: 'ES', scope: 'customs', from: 1949, to: undefined, reason: 'moral', src: CRUCES, text: 'The censors refused permission to import the book in 1949.' },
  { book: 947, cc: 'ES', scope: 'customs', from: undefined, to: undefined, reason: 'political', src: TIERRA, text: 'The Basque exile periodical Tierra Vasca reported that Francoist censorship barred the book from entry into Spain.', reported: true },
  { book: 16411, cc: 'BE', scope: 'church', from: 1569, to: undefined, reason: 'religious', src: STUDIA, text: 'Rabelais’s works were on the Antwerp Indexes of 1569 and 1570; the latter also names Pantagruel and Gargantua.', region: 'Habsburg Netherlands' },
  { book: 6544, cc: 'FR', scope: 'government', from: 1721, to: undefined, reason: 'political', src: MEMOIRE, text: 'The book was banned in France as soon as it appeared.' },
  { book: 655, cc: 'GB', scope: 'school', from: 1683, to: undefined, reason: 'political', src: OXFORD, text: 'On 21 July 1683 the University of Oxford forbade its members to read the book and had it publicly burned.', region: 'Oxford' },
  { book: 655, cc: 'NL', scope: 'government', from: 1674, to: undefined, reason: 'religious', src: KNAW, text: 'In 1674 the High Court of Holland banned the book as blasphemous.', region: 'Holland' },
  { book: 655, cc: 'AT', scope: 'government', from: 1762, to: undefined, reason: 'religious', src: HOBBES_AT, text: 'The Vienna censorship commission listed the book as condemned (damnatur) by 1762.', region: 'Habsburg Monarchy' },
  { book: 151, cc: 'AT', scope: 'government', from: 1838, to: undefined, reason: 'obscenity', src: LYSIS_AT, text: 'A German volume containing Lysistrata was released only with special permission (erga schedam) in November 1838.', action: 'restricted', region: 'Austrian Empire' },
  { book: 657, cc: 'AT', scope: 'government', from: 1827, to: undefined, reason: 'political', src: GEIST_AT, text: 'A German edition was released only with special permission (erga schedam) in November 1827.', action: 'restricted', region: 'Austrian Empire' },
  { book: 806, cc: 'SE', scope: 'public_library', from: 2012, to: 2012, reason: 'racial', src: SVD, text: 'In September 2012 the Tintin albums were removed from a children’s library at Kulturhuset in Stockholm; the decision was reversed within days.', action: 'restricted', status: 'rescinded', region: 'Stockholm' },
  { book: 792, cc: 'SU', scope: 'government', from: undefined, to: 1987, reason: 'political', src: RVB, text: 'Orwell’s works were banned in the USSR until 1987.' },
  { book: 579, cc: 'TR', scope: 'government', from: 1902, to: undefined, reason: 'obscenity', src: OTTOMAN, text: 'In July 1902 a Spanish translation printed in Salonica was judged harmful and confiscated.', region: 'Ottoman Empire' },
  { book: 579, cc: 'JP', scope: 'government', from: undefined, to: undefined, reason: 'obscenity', src: MINPAKU, text: 'Kiyoshi Sakai’s Japanese translation was banned in the early Shōwa era.' },
  { book: 579, cc: 'US', scope: 'customs', from: 1929, to: undefined, reason: 'obscenity', src: GUARD, text: 'A newspaper reported in 1929 that the Arabian Nights had been denied admission to American ports.', reported: true },
  { book: 7327, cc: 'VA', scope: 'church', from: 1559, to: undefined, reason: 'religious', src: CORNELL, text: 'A Latin Qur’an (Alchoranus Mahometis) is named on the Index of 1559.' },
  { book: 7327, cc: 'AT', scope: 'government', from: 1766, to: undefined, reason: 'religious', src: KORAN_AT, text: 'The Vienna censorship commission listed a German translation of 1746 as condemned (damnatur).', region: 'Habsburg Monarchy' },
  { book: 7327, cc: 'CN', scope: 'government', from: 2017, to: undefined, reason: 'religious', src: RFA, text: 'In 2017 authorities in Xinjiang ordered Qurans published before August 2012 to be handed in.', action: 'restricted', status: 'active', region: 'Xinjiang' },
  { work: 'saemtliche-schriften-sigmund-freud', cc: 'DE', from: 1938, to: 1945, reason: 'political', src: LISTE, text: 'The Reich list of harmful and undesirable writing, as of 31 December 1938, names "Freud, Sigmund: Sämtliche Schriften" (all writings).', scope: 'government' },
  { work: 'saemtliche-schriften-sigmund-freud', cc: 'SU', from: undefined, to: undefined, reason: 'political', src: SHERRY, text: 'Freud’s works, widely discussed in the 1920s, were banned in the Soviet Union in the 1930s.', scope: 'government' },
  { work: 'all-works-paulo-coelho', cc: 'IR', from: 2011, to: undefined, reason: 'other', src: BBC, text: 'In January 2011 Paulo Coelho reported that the sale of his books had been banned in Iran.', scope: 'government', status: 'active', reported: true },
  { book: 31719, cc: 'ES', from: 1583, to: undefined, reason: 'religious', src: STUDIA, text: 'Rabelais’s complete works were on the Spanish Index of 1583.', scope: 'church' },
]
const WORKS = [
  { slug: 'saemtliche-schriften-sigmund-freud', title: 'Sämtliche Schriften (Sigmund Freud)', lang: 'de', author: 'Sigmund Freud' },
  { slug: 'all-works-paulo-coelho', title: 'All works (Paulo Coelho)', lang: 'en', author: 'Paulo Coelho' },
]
const YEARS: [id: number, year: number][] = [[26154, 1887], [27062, 1897], [26059, 1913]]
const ZOLA_KEEP = 33475
const ZOLA_DUP = 6589

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = async () => (await q(`select (select count(*)::int from bans) bans, (select count(*)::int from books) books`))[0]
  const paths = new Set<string>()
  await q('begin')
  try {
    console.log('before', await tally())
    const backup = {
      zolaBook: await q(`select * from books where id = $1`, [ZOLA_DUP]),
      zolaBans: await q(`select * from bans where book_id = $1`, [ZOLA_DUP]),
      zolaSources: await q(`select l.* from ban_source_links l join bans n on n.id = l.ban_id where n.book_id in ($1,$2)`, [ZOLA_DUP, ZOLA_KEEP]),
      ban151: await q(`select * from bans where id = 151`),
      years: await q(`select id, title, first_published_year from books where id = any($1)`, [YEARS.map((y) => y[0])]),
    }
    // Merge the duplicate Zola all-works record: keep the one whose ban cites the Index itself.
    const [dup] = await q(`select slug from books where id = $1 and is_blanket_works`, [ZOLA_DUP])
    const keepBan = await q(`select id from bans where book_id = $1 and country_code = 'VA' and year_started = 1894`, [ZOLA_KEEP])
    const dupBan = await q(`select id from bans where book_id = $1 and country_code = 'VA' and year_started = 1894`, [ZOLA_DUP])
    if (!dup || keepBan.length !== 1 || dupBan.length !== 1) throw new Error('Zola records changed')
    await q(`insert into ban_source_links (ban_id, source_id) select $1, source_id from ban_source_links where ban_id = $2 on conflict do nothing`, [keepBan[0].id, dupBan[0].id])
    await q(`delete from ban_source_links where ban_id = $1`, [dupBan[0].id])
    await q(`delete from ban_reason_links where ban_id = $1`, [dupBan[0].id])
    await q(`delete from bans where id = $1`, [dupBan[0].id])
    await q(`delete from book_authors where book_id = $1`, [ZOLA_DUP])
    await q(`update import_review_queue set approved_book_id = $1 where approved_book_id = $2`, [ZOLA_KEEP, ZOLA_DUP])
    await q(`update book_slug_aliases set book_id = $1 where book_id = $2`, [ZOLA_KEEP, ZOLA_DUP])
    await q(`delete from books where id = $1`, [ZOLA_DUP])
    await q(`insert into book_slug_aliases (slug, book_id, source) values ($1,$2,'legacy_slug') on conflict (slug) do update set book_id = excluded.book_id`, [dup.slug, ZOLA_KEEP])
    paths.add(`/books/${dup.slug}`).add('/countries/va')

    const workIds = new Map<string, number>()
    for (const w of WORKS) {
      const authors = await q(`select id, slug from authors where display_name = $1`, [w.author])
      if (authors.length !== 1) throw new Error(`author ${w.author}: ${authors.length} rows`)
      const [book] = await q(`insert into books (slug, title, original_language, is_blanket_works) values ($1,$2,$3,true) returning id`, [w.slug, w.title, w.lang])
      await q(`insert into book_authors (book_id, author_id, role) values ($1,$2,'author')`, [book.id, authors[0].id])
      workIds.set(w.slug, Number(book.id))
      paths.add(`/authors/${authors[0].slug}`)
    }

    for (const b of BANS) {
      const bookId = b.work ? workIds.get(b.work) : b.book
      if (!bookId) throw new Error(`no book for ${b.work}`)
      if ((await q(`select 1 from bans where book_id = $1 and country_code = $2`, [bookId, b.cc])).length) throw new Error(`country already present: ${bookId} ${b.cc}`)
      const [scope] = await q(`select id from scopes where slug = $1`, [b.scope])
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, region, year_started, year_ended, description, confidence)
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id`,
        [bookId, b.cc, scope.id, b.action ?? 'banned', b.status ?? 'historical', b.region ?? null, b.from ?? null, b.to ?? null, b.text, b.reported ? 'reported' : null])
      const [name, url, type] = b.src
      const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
        on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
      await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, s.id])
      const r = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = $2 returning reason_id`, [ban.id, b.reason])
      if (r.length !== 1) throw new Error(`unknown reason ${b.reason}`)
      if (b.work) await q(`update books set description_ban = coalesce(description_ban, $2), description_ban_status = 'human_curated' where id = $1`, [bookId, b.text])
      paths.add(`/countries/${b.cc.toLowerCase()}`)
    }
    const y = await q(`update bans set year_started = 1949 where id = 151 and book_id = 143 and year_started = 1948 returning id`)
    if (y.length !== 1) throw new Error('ban 151 changed')
    for (const [id, year] of YEARS) await q(`update books set first_published_year = $1 where id = $2`, [year, id])
    const ids = [...new Set([...BANS.flatMap((b) => (b.book ? [b.book] : [])), ...YEARS.map((y) => y[0]), ZOLA_KEEP])]
    for (const r of await q(`select slug from books where id = any($1)`, [ids])) paths.add(`/books/${r.slug}`)
    for (const r of await q(`select a.slug from authors a join book_authors k on k.author_id = a.id where k.book_id in (31719, ${ZOLA_KEEP})`)) paths.add(`/authors/${r.slug}`)
    console.log('added', BANS.length, 'after', await tally())
    if (isApply()) writeFileSync('data/multi-country-batch4-backup-2026-12-31.json', JSON.stringify(backup, null, 1))
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await bustPaths([...paths])
}
main().catch((e) => { console.error(e); process.exit(1) })
