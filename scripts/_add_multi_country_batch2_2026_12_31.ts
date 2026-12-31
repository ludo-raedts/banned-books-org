// Batch 2, books 51-100 of the multi-country research, see
// docs/drafts/multi-country-research/verification-batch2-51-100.md: 24 ban rows,
// two statuses and six publication years corrected.
// Dry-run by default (rolls back); --apply writes.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Src = [name: string, url: string, type: string]
const ZOLA: Src = ['The File Room, NTT InterCommunication Center: Emile Zola (citing Haight & Grannis)', 'https://www.ntticc.or.jp/en/feature/1995/The_Museum_Inside_The_Network/fileroom/documents/Cases/262zola.html', 'reference']
const FISHER: Src = ['Thomas Fisher Rare Book Library, Nihil Obstat: Books as Threats to the Social Order', 'https://fisherdigitus.library.utoronto.ca/exhibits/show/nihil-obstat/threatsocialorder', 'academic']
const PHTE: Src = ['Francisco Lafarga, PHTE, Portal digital de Historia de la traducción en España', 'https://phte.upf.edu/hte/siglos-de-oro/lafarga-4/', 'academic']
const ZENSUR: Src = ['Zensurdatenbank, Komparatistik Wien: Le Rouge et le noir', 'https://zensur.univie.ac.at/?dbv=6z90t0m&d=Hm%2B7bW0h3rlSQSVJf7QdJA&q=stendhal&l=FFFFFFFFFFFFFFFF&ol=FFFFFFFFFFFFFFFF&c=FFFFFFFFFFFFFFFF&mi=1503&ma=1918', 'academic']
const FOLGER: Src = ['Folger Shakespeare Library, Shakespeare Unlimited episode 51: Worlds Elsewhere', 'https://www.folger.edu/podcasts/shakespeare-unlimited/shakespeare-unlimited-episode-51/', 'academic']
const LISTE: Src = ['Liste des schädlichen und unerwünschten Schrifttums, Stand vom 31. Dezember 1938 (scan, ULB Bonn)', 'https://digitale-sammlungen.ulb.uni-bonn.de/download/pdf/7601450', 'government']
const ARTDEL: Src = ['Colecção Biblioteca da Censura, Público / ARTDEL', 'https://zenodo.org/records/6572771/files/Destacavel-Col-Biblioteca-Censura_Publico_finalissimo.pdf', 'news']
const CRIMSON: Src = ['The Harvard Crimson, Ukrainians Honor John Reed (1980)', 'https://www.thecrimson.com/article/1980/10/28/ukrainians-honor-john-reed-with-renamed/', 'news']
const APPEAL: Src = ['Socialist Appeal (4 January 1941), They Honor John Reed and Suppress His Book', 'https://www.defenddemocracy.press/soviets-censored-john-reed-s-book/', 'news']
const DEMOCRAT: Src = ['Albany Democrat-Herald, 2 Books Ruled Obscene (5 December 1957)', 'https://oregonnews.uoregon.edu/lccn/sn96088460/1957-12-05/ed-1/seq-4.pdf', 'news']
const GLOBE: Src = ["Boston Globe, 'Peyton Place,' New Hampshire, and the failure of book bans (2023)", 'https://www.bostonglobe.com/2023/08/08/magazine/peyton-place-new-hampshire-and-book-bans/', 'news']
const ENCYC: Src = ['Censorship: A World Encyclopedia (ed. Derek Jones), Australia: Literature', 'https://api.pageplace.de/preview/DT0400.9781136798641_A29485700/preview-9781136798641_A29485700.pdf', 'reference']
const JACOBSEN: Src = ["Jacobsens' Index of Objectionable Literature (Customs Act No. 55 of 1955), Cory Library, Rhodes University", 'https://digitalarchives.ru.ac.za/s/cory/item/14918', 'government']
const INDEPENDENT: Src = ["The Independent, 'The Prophet' falls foul of Egyptian thought police", 'https://www.the-independent.com/news/world/the-prophet-falls-foul-of-egyptian-thought-police-1109157.html', 'news']
const LAFARGA: Src = ['Lafarga Maguell, Voltaire y la Inquisición española', 'https://revistes.urv.cat/index.php/utghf/article/download/1969/2092/0', 'academic']
const SCIELO: Src = ['O tradutor dos abomináveis princípios: a circulação dos escritos de Voltaire em Portugal e no Brasil (SciELO)', 'https://www.scielo.br/j/his/a/ZqkFSgd8JFJfWbt99cyjPXP/?lang=pt', 'academic']
const DESCENTRADA: Src = ['Descentrada, Lecturas de El segundo sexo de Simone de Beauvoir', 'https://descentrada.fahce.unlp.edu.ar/article/download/DESe053/9720?inline=1', 'academic']
const TUFTS: Src = ['Tufts University thesis, Fictionalizing a Feminist Self: Kishwar Naheed', 'https://dl.tufts.edu/downloads/st74d326j?filename=2227n183m.pdf', 'academic']
const PERCURSOS: Src = ['Irene Rodrigues, Os livros e a censura antes do 25 de Abril, in Percursos feministas', 'https://www.msdm.org.uk/wp-content/uploads/2018/09/percursos_feministas_desafiar_os_tempos.pdf', 'academic']
const INTERFAX: Src = ['Interfax, «Поваренная книга анархиста» запрещена как экстремистская (13 August 2014)', 'https://www.interfax.ru/russia/391178', 'news']

type Ban = { book: number; cc: string; scope: string; action?: 'restricted'; from?: number; to?: number; reason: string; src: Src[]; text: string; region?: string; reported?: true }
const CN_TEXT = 'During the Cultural Revolution all of Shakespeare’s works were banned in China along with other foreign writers, and translations were burned.'
const BANS: Ban[] = [
  { book: 89, cc: 'VA', scope: 'church', from: 1894, to: 1966, reason: 'moral', src: [ZOLA], text: 'All of Zola’s works were placed on the Index in 1894.' },
  { book: 89, cc: 'GB', scope: 'government', from: 1888, reason: 'obscenity', src: [FISHER], text: 'The publisher Henry Vizetelly was charged in 1888 under the Obscene Publications Act for translating and publishing La Terre, Nana and Pot-bouille.' },
  { book: 6647, cc: 'ES', scope: 'church', from: 1640, reason: 'religious', src: [PHTE], text: 'The Index of Inquisitor General Antonio de Sotomayor of 1640 prohibited the book in its entirety until it was expurgated.' },
  { book: 816, cc: 'AT', scope: 'government', from: 1831, reason: 'moral', src: [ZENSUR], region: 'Austrian Empire', text: 'The imperial censorship office in Vienna listed both volumes as condemned in January 1831.' },
  ...[26078, 25293, 26365, 25298].map((book): Ban => ({ book, cc: 'CN', scope: 'government', from: 1966, to: 1976, reason: 'political', src: [FOLGER], text: CN_TEXT })),
  { book: 17032, cc: 'DE', scope: 'government', from: 1938, to: 1945, reason: 'political', src: [LISTE], text: 'The Nazi list of harmful and undesirable literature of 31 December 1938 bans all of John Reed’s writings.' },
  { book: 17032, cc: 'PT', scope: 'government', from: 1937, reason: 'political', src: [ARTDEL], text: 'Banned already before Salazar came to power; his censorship services maintained the ban in 1937 and 1945.' },
  { book: 17032, cc: 'SU', scope: 'government', reason: 'political', src: [CRIMSON, APPEAL], region: 'Soviet Union', text: 'Stalin’s regime banned the work, which treated Lenin and Trotsky as heroes and mentioned Stalin only once.' },
  { book: 6380, cc: 'DE', scope: 'government', from: 1938, to: 1945, reason: 'political', src: [LISTE], text: 'The Nazi list of harmful and undesirable literature of 31 December 1938 bans all writings by and about Karl Marx.' },
  { book: 606, cc: 'US', scope: 'government', from: 1957, reason: 'obscenity', src: [DEMOCRAT, GLOBE], region: 'Tennessee', text: 'In December 1957 the Knoxville City Board of Review banned the novel as obscene.' },
  { book: 606, cc: 'IE', scope: 'government', reason: 'obscenity', src: [GLOBE], reported: true, text: 'The Boston Globe reported that the Irish board of censors effectively blacklisted the novel across Ireland.' },
  { book: 578, cc: 'AU', scope: 'customs', from: 1930, reason: 'obscenity', src: [ENCYC], text: 'Banned from Australia in 1930.' },
  { book: 578, cc: 'ZA', scope: 'government', reason: 'other', src: [JACOBSEN], reported: true, text: 'Listed in Jacobsens’ Index of Objectionable Literature, which compiled the South African prohibitions published in the Government Gazette. The entry names the illustrated Cardinal edition, no. C44 (Pocket Books). The index gives no date.' },
  { book: 996, cc: 'EG', scope: 'government', from: 1999, reason: 'religious', src: [INDEPENDENT], text: 'Egyptian censors banned the book because of its illustrations.' },
  { book: 921, cc: 'ES', scope: 'church', from: 1766, reason: 'religious', src: [LAFARGA], text: 'An Inquisition edict of December 1766 names the Dictionnaire philosophique portatif.' },
  { book: 921, cc: 'PT', scope: 'government', from: 1770, reason: 'religious', src: [SCIELO], text: 'The Real Mesa Censória prohibited Voltaire’s works, and the Philosophical Dictionary was burned in Lisbon on 16 October 1770.' },
  { book: 90, cc: 'ES', scope: 'government', action: 'restricted', from: 1965, to: 1968, reason: 'moral', src: [DESCENTRADA], text: 'In 1965 Franco’s censors refused permission to publish a Catalan edition; in 1968 it was allowed with cuts.' },
  { book: 90, cc: 'PK', scope: 'government', from: 1977, reason: 'obscenity', src: [TUFTS], text: 'The government banned Kishwar Naheed’s Urdu translation in 1977. The English version was not banned.' },
  { book: 90, cc: 'PT', scope: 'government', reason: 'moral', src: [PERCURSOS], reported: true, text: 'A former bookseller recalls that the book was banned and withdrawn from the market under the Estado Novo.' },
  { book: 6225, cc: 'IE', scope: 'government', from: 1945, reason: 'obscenity', src: [ENCYC], text: 'Ireland banned the novel in 1945; with Australia it was one of the only two countries of the free world to do so.' },
  { book: 558, cc: 'RU', scope: 'government', from: 2014, reason: 'violence', src: [INTERFAX], text: 'A district court in Stavropol Territory declared an electronic edition extremist on 21 April 2014, and the Ministry of Justice added it to the federal list of extremist materials.' },
]
const YEARS: [id: number, year: number][] = [[26078, 1622], [26365, 1623], [25891, 1726], [27346, 1901], [25293, 1600], [25298, 1623]]

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = async () => (await q(`select count(*)::int bans from bans`))[0]
  const ids = [...new Set([...BANS.map((b) => b.book), ...YEARS.map((y) => y[0]), 60, 144])]
  const slugs: string[] = []
  await q('begin')
  try {
    console.log('before', await tally())
    const backup = {
      bans: await q(`select * from bans where id in (1789, 29809)`),
      years: await q(`select id, title, first_published_year from books where id = any($1)`, [YEARS.map((y) => y[0])]),
    }
    for (const b of BANS) {
      if ((await q(`select 1 from bans where book_id = $1 and country_code = $2`, [b.book, b.cc])).length) throw new Error(`country already present: ${b.book} ${b.cc}`)
      const [scope] = await q(`select id from scopes where slug = $1`, [b.scope])
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, region, year_started, year_ended, description, confidence)
        values ($1,$2,$3,$4,'historical',$5,$6,$7,$8,$9) returning id`,
        [b.book, b.cc, scope.id, b.action ?? 'banned', b.region ?? null, b.from ?? null, b.to ?? null, b.text, b.reported ? 'reported' : null])
      for (const [name, url, type] of b.src) {
        const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
          on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
        await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, s.id])
      }
      const r = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = $2 returning reason_id`, [ban.id, b.reason])
      if (r.length !== 1) throw new Error(`unknown reason ${b.reason}`)
    }
    // American Psycho: the German indexing no longer applies; Sophie's Choice: a communist-era ban.
    const de = await q(`update bans set status = 'rescinded', year_ended = 2000 where id = 1789 and book_id = 60 and status = 'active' returning id`)
    const pl = await q(`update bans set status = 'historical' where id = 29809 and book_id = 144 and status = 'active' returning id`)
    if (de.length !== 1 || pl.length !== 1) throw new Error('status targets changed')
    for (const [id, year] of YEARS) await q(`update books set first_published_year = $1 where id = $2`, [year, id])
    for (const r of await q(`select slug from books where id = any($1)`, [ids])) slugs.push(r.slug)
    console.log('added', BANS.length, 'after', await tally())
    if (isApply()) writeFileSync('data/multi-country-batch2-backup-2026-12-31.json', JSON.stringify(backup, null, 1))
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  const countries = [...new Set([...BANS.map((b) => b.cc.toLowerCase()), 'de', 'pl'])]
  await bustPaths([...slugs.map((s) => `/books/${s}`), ...countries.map((c) => `/countries/${c}`)])
}
main().catch((e) => { console.error(e); process.exit(1) })
