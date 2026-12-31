// Batch 5, books 201-250 of the multi-country research, see
// docs/drafts/multi-country-research/verification-batch5-201-250.md: 17 ban rows,
// one author, one scope and one publication year corrected.
// Dry-run by default (rolls back); --apply writes.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Ban = { book: number; cc: string; scope: string; action?: 'restricted'; from?: number; to?: number; reason: string; src: [name: string, url: string, type: string]; text: string; region?: string; reported?: true }
const BANS: Ban[] = [
  { book: 1280, cc: 'CA', scope: 'school', from: 1995, reason: 'language', src: ['Freedom to Read: Different Seasons', 'https://www.freedomtoread.ca/challenged-works/different-seasons/', 'news'], text: 'In 1995 the Lanark County School Board refused to include the collection, chosen by teachers for senior students at Carleton Place High School, because of its language and sexual content.', action: 'restricted', region: 'Ontario' },
  { book: 1029, cc: 'IE', scope: 'government', reason: 'sexual', src: ['The File Room: The Joy of Sex censored in Ireland', 'https://thefileroom.org/documents/dyn/DisplayCase.cfm/id/1108', 'reference'], text: 'The File Room records that Alex Comfort’s “More Joy” was banned in Ireland.', reported: true },
  { book: 821, cc: 'ES', scope: 'government', from: 1951, to: 1970, reason: 'moral', src: ['Gabriel Andrés, Traducción y censura de Alberto Moravia (Spagna contemporanea, 2018)', 'https://www.spagnacontemporanea.it/index.php/spacon/article/download/94/355', 'academic'], text: 'Franco’s censors refused publication in 1951, 1959 and 1968; the book was authorised in 1970.' },
  { book: 821, cc: 'PT', scope: 'government', reason: 'moral', src: ['Plano Nacional de Leitura 2027: Livros Censurados', 'https://www.pnl2027.gov.pt/np4/%7B%24clientServletPath%7D/?fileName=04_LISTA_LIVROS_CENSURADOS.pdf&newsId=3768', 'government'], text: 'Listed among the translated books censored in Portugal under the Estado Novo.' },
  { book: 16433, cc: 'RU', scope: 'government', from: 1889, to: 1891, reason: 'sexual', src: ['Литературное наследство, т. 68: Письма Плещеева к Чехову', 'https://old-imli.imli.ru/old.old.imli.ru/litnasledstvo/Tom%2068/%D0%A2%D0%BE%D0%BC%2068-16_%D0%A7%D0%B5%D1%85%D0%BE%D0%B2%20%D0%B8%20%D0%9F%D0%BB%D0%B5%D1%89%D0%B5%D0%B5%D0%B2.pdf', 'academic'], text: 'The censors banned the work in autumn 1889; in 1891 Alexander III allowed it only as part of volume 13 of the Collected Works.', region: 'Russian Empire' },
  { book: 920, cc: 'ES', scope: 'church', from: 1759, reason: 'religious', src: ['Francisco Lafarga, Diderot en España', 'https://revistes.urv.cat/index.php/utf/article/view/2262', 'academic'], text: 'The Spanish Inquisition prohibited the Encyclopédie from 1759.' },
  { book: 920, cc: 'PT', scope: 'government', reason: 'religious', src: ['O censor ilustrado: Antônio Pereira de Figueiredo junto à Real Mesa Censória (thesis, UFMG)', 'https://repositorio.ufmg.br/bitstreams/0cc20b73-a15d-42a2-9373-21e14fd14104/download', 'academic'], text: 'The Real Mesa Censória allowed it only to a restricted group of readers.', action: 'restricted' },
  { book: 34, cc: 'CA', scope: 'school', from: 1978, reason: 'drugs', src: ['Freedom to Read: Go Ask Alice', 'https://www.freedomtoread.ca/challenged-works/go-ask-alice/', 'news'], text: 'In 1978 the school boards of Richmond and Langley removed the book from their high schools.', region: 'British Columbia' },
  { book: 560, cc: 'AR', scope: 'government', from: 1976, reason: 'political', src: ['El País, “El capital”, prohibido en la Argentina (8 September 1976)', 'https://elpais.com/diario/1976/09/08/cultura/210981601_850215.html', 'news'], text: 'In September 1976 the Secretariat of Communications banned circulating the book by post.', action: 'restricted' },
  { book: 560, cc: 'FR', scope: 'customs', from: 1876, reason: 'political', src: ['Maurice Dommanget, L’Introduction du marxisme en France', 'https://www.archivesautonomies.org/IMG/pdf/presseouvriere/lesocialiste/dommanget-introduction-du-marxisme-en-france.pdf', 'academic'], text: 'In September 1876 Marx was told that importing Capital into France was forbidden.' },
  { book: 560, cc: 'ID', scope: 'government', to: 2008, reason: 'political', src: ['The Jakarta Post: Mein Kampf, Das Kapital free for sale in Indonesia (2008)', 'https://www.thejakartapost.com/news/2008/08/07/039mein-kampf039-039das-kapital039-free-sale-indonesia', 'news'], text: 'Indonesian translations were banned under Soeharto; in 2008 the Attorney General’s Office confirmed the book was no longer on its list.' },
  { book: 560, cc: 'RU', scope: 'government', from: 1894, to: 1898, reason: 'political', src: ['Карл Маркс и царская цензура, Красный архив 56 (1933)', 'https://istmat.org/files/uploads/37050/krasnyy_arhiv_56-1933.pdf', 'government'], text: 'In January 1894 new editions were forbidden and both volumes excluded from public libraries and reading rooms; this was reversed in 1898.', action: 'restricted', region: 'Russian Empire' },
  { book: 922, cc: 'AT', scope: 'government', from: 1793, reason: 'political', src: ['Zensurdatenbank, Komparatistik Wien: Die Rechte des Menschen', 'https://zensur.univie.ac.at/?dbv=6z90t0m&d=%2B6U9Y2pIBn02y9WSFfekgQ&q=paine&l=FFFFFFFFFFFFFFFF&ol=FFFFFFFFFFFFFFFF&c=FFFFFFFFFFFFFF77&mi=1503&ma=1849', 'academic'], text: 'The Vienna censorship condemned (damnatur) the German translation of part two in January 1793.', region: 'Habsburg Monarchy' },
  { book: 922, cc: 'PT', scope: 'government', reason: 'political', src: ['Roberto Ventura, Leituras de Raynal e a ilustração na América Latina', 'https://revistas.usp.br/eav/en/article/download/8496/10047', 'academic'], text: 'The French translation of Rights of Man was prohibited.' },
  { book: 6499, cc: 'FR', scope: 'government', reason: 'obscenity', src: ['Arcade Publishing: Nile Southern, The Candy Men', 'https://www.skyhorsepublishing.com/arcade-publishing/9781628724196/the-candy-men/', 'reference'], text: 'The French censors banned the novel, and banned it again when it was reissued as Lollipop.', reported: true },
  { book: 25951, cc: 'AT', scope: 'government', from: 1825, reason: 'political', src: ['Zensurdatenbank, Komparatistik Wien: Ivanhoë', 'https://zensur.univie.ac.at/?dbv=6z90t0m&d=VifPnRiDsuqlw%2FR9eNKL5A&q=ivanhoe&l=FFFFFFFFFFFFFFFF&ol=FFFFFFFFFFFFFFFF&c=FFFFFFFFFFFFFF77&mi=1503&ma=1849', 'academic'], text: 'In February 1825 a German translation was refused admission (non admittitur).', region: 'Austrian Empire' },
  { book: 25951, cc: 'ES', scope: 'government', from: 1829, reason: 'religious', src: ['J. E. García González, Sobre la traducción y censura de Walter Scott en la España decimonónica', 'https://idus.us.es/server/api/core/bitstreams/656c46eb-f4af-40d2-abe6-d851fac8f482/content', 'academic'], text: 'The ecclesiastical censor objected and the licence to publish a translation was refused.' },
]

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = async () => (await q(`select count(*)::int bans from bans`))[0]
  const paths = new Set<string>()
  await q('begin')
  try {
    console.log('before', await tally())
    const backup = {
      authors: await q(`select * from book_authors where book_id = 1029`),
      ban27981: await q(`select * from bans where id = 27981`),
      year: await q(`select id, title, first_published_year from books where id = 16902`),
    }
    for (const b of BANS) {
      if ((await q(`select 1 from bans where book_id = $1 and country_code = $2`, [b.book, b.cc])).length) throw new Error(`country already present: ${b.book} ${b.cc}`)
      const [scope] = await q(`select id from scopes where slug = $1`, [b.scope])
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, region, year_started, year_ended, description, confidence)
        values ($1,$2,$3,$4,'historical',$5,$6,$7,$8,$9) returning id`,
        [b.book, b.cc, scope.id, b.action ?? 'banned', b.region ?? null, b.from ?? null, b.to ?? null, b.text, b.reported ? 'reported' : null])
      const [name, url, type] = b.src
      const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
        on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
      await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, s.id])
      const r = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = $2 returning reason_id`, [ban.id, b.reason])
      if (r.length !== 1) throw new Error(`unknown reason ${b.reason}`)
      paths.add(`/countries/${b.cc.toLowerCase()}`)
    }
    // More Joy of Sex is by Alex Comfort; the Megamarket removal is retail; Antigone dates from 441 BC.
    const a = await q(`update book_authors set author_id = 724 where book_id = 1029 and author_id = 33 returning book_id`)
    const s = await q(`update bans set scope_id = (select id from scopes where slug = 'retail') where id = 27981 and book_id = 1280 and country_code = 'RU' returning id`)
    const y = await q(`update books set first_published_year = -441 where id = 16902 and first_published_year = 1835 returning id`)
    if (a.length !== 1 || s.length !== 1 || y.length !== 1) throw new Error('fix targets changed')
    for (const r of await q(`select slug from books where id = any($1)`, [[...new Set([...BANS.map((b) => b.book), 16902])]])) paths.add(`/books/${r.slug}`)
    paths.add('/authors/alex-comfort').add('/authors/anonymous').add('/countries/ru')
    console.log('added', BANS.length, 'after', await tally())
    if (isApply()) writeFileSync('data/multi-country-batch5-backup-2026-12-31.json', JSON.stringify(backup, null, 1))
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
