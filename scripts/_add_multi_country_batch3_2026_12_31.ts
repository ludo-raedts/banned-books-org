// Batch 3, books 101-150 of the multi-country research, see
// docs/drafts/multi-country-research/verification-batch3-101-150.md: merge the
// duplicate Bible record, add 20 ban rows, fix three records and four years.
// Dry-run by default (rolls back); --apply writes.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Src = [name: string, url: string, type: string]
const TRENT: Src = ['Fordham Internet History Sourcebooks: Council of Trent, Rules on Prohibited Books (1564)', 'https://sourcebooks.fordham.edu/mod/trent-booksrules.asp', 'academic']
const PHTE: Src = ['Sánchez Caro, La traducción bíblica, PHTE (Historia de la traducción en España)', 'https://phte.upf.edu/hte/siglo-xviii/sanchez-caro/', 'academic']
const WEINBERG: Src = ['S. C. Weinberg, A Study of the Vocabulary of Some of the English Works of Sir Thomas More (thesis, Royal Holloway)', 'https://repository.royalholloway.ac.uk/file/8daee23b-f1b7-4c54-8a99-9c7f8e69c803/1/10097319.pdf', 'academic']
const BIBLIOFILO: Src = ['O Bibliófilo Aprendiz (Biblioteca Brasiliana, USP)', 'https://www.bbm.usp.br/documents/38/miolo_bibliofilo2.pdf', 'reference']
const SLSA: Src = ['State Library of South Australia: Open books, hidden lives', 'https://www.slsa.sa.gov.au/open-books-hidden-lives', 'reference']
const ENCYC: Src = ['Censorship: A World Encyclopedia (ed. Derek Jones), Australia: Literature', 'https://api.pageplace.de/preview/DT0400.9781136798641_A29485700/preview-9781136798641_A29485700.pdf', 'reference']
const FISHER: Src = ['Thomas Fisher Rare Book Library, Nihil Obstat: Canada and Canadians', 'https://fisherdigitus.library.utoronto.ca/exhibits/show/nihil-obstat/canadacanadians', 'academic']
const LOOKBACK: Src = ['Historical Society of Port Elizabeth, Looking Back vol. 7 no. 3 (1967): Censorship', 'https://historicalsocietype.co.za/wp-content/uploads/2023/03/Looking_Back_1967_Vol_7_3.pdf', 'reference']
const KURIA: Src = ['Kúria (Supreme Court of Hungary), press notice on case Kfv.VI.37.280/2024/8', 'https://kuria-birosag.hu/hu/sajto/tajekoztato-kuria-kfvvi3728020248-szamu-fogyasztovedelmi-ugyben-hozott-vegzeserol', 'government']
const CUMHURIYET: Src = ["Cumhuriyet, 'Müstehcen' ilan edilen 'Kalp Çarpıntısı' kitabı (8 September 2021)", 'https://www.cumhuriyet.com.tr/haber/mustehcen-ilan-edilen-kalp-carpintisi-kitabinin-konusu-ne-1867070', 'news']
const KATHIMERINI: Src = ['Kathimerini, Εκτός Αιγύπτου ο Ζορμπάς (14 February 2007)', 'https://www.kathimerini.gr/culture/277633/ektos-aigyptoy-o-zormpas/', 'news']
const RVB: Src = ['Russian Virtual Library: Джордж Оруэлл', 'https://rvb.ru/pt/orwell/', 'reference']
const JACOBSEN: Src = ["Jacobsens' Index of Objectionable Literature (Customs Act No. 55 of 1955), Cory Library, Rhodes University", 'https://digitalarchives.ru.ac.za/s/cory/item/14918', 'government']
const ALA: Src = ['American Library Association, Banned & Challenged Classics', 'https://www.ala.org/bbooks/frequentlychallengedbooks/top10?os=___', 'reference']
const FOCUS: Src = ["Focus, 'Selbst gläubige Genossen verstört' (interview with Vera Lengsfeld, 2008)", 'https://www.focus.de/kultur/buecher/selbst-glaeubige-genossen-verstoert-periskop_id_2112639.html', 'news']
const TORONTO: Src = ["University of Toronto exhibit: The Obscenity Trial of Radclyffe Hall's The Well of Loneliness", 'https://spatial-humanities.library.utoronto.ca/exhibits/show/thewellofloneliness/lonelinesscontext', 'academic']
const AUSTLIT: Src = ['Die Kasseler Liste: Banned in Australia (on the AustLit bibliography of customs bans)', 'https://www.kasselerliste.com/banned-in-australia-a-new-addition-to-die-kasseler-liste/', 'reference']
const UOL: Src = ['UOL, Juiz manda recolher livros eróticos no Rio de Janeiro (17 January 2013)', 'https://entretenimento.uol.com.br/noticias/redacao/2013/01/17/juiz-manda-recolher-livros-eroticos-no-rio-de-janeiro.amp.htm', 'news']
const DOCUMAT: Src = ['Darwin, la evolución y la censura de libros en el franquismo (Documat)', 'https://documat.unirioja.es/descarga/articulo/6148638.pdf', 'academic']

type Ban = { book: number; cc: string; scope: string; action?: 'restricted'; status?: 'active' | 'unclear'; from?: number; to?: number; reason: string; src: Src[]; text: string; region?: string; reported?: true }
const HU = 'In July 2023 the Budapest Government Office, as consumer protection authority, ordered that volumes 1–4 be sold only in sealed packaging and apart from other products. A first-instance annulment was set aside by the Kúria in October 2024 and the case was sent back.'
const TR = 'In September 2021 Turkey’s board for the protection of minors declared volumes 1 and 2 harmful to readers under 18, which subjects them to the sales restrictions of Law 1117. The decision was published in the Official Gazette.'
const BANS: Ban[] = [
  { book: 631, cc: 'VA', scope: 'church', action: 'restricted', from: 1564, to: 1757, reason: 'religious', src: [TRENT], text: 'Rule IV of the Council of Trent’s Index allowed vernacular Bibles to be read only with written permission; booksellers who supplied them without it were penalised. The rule was relaxed under Benedict XIV in 1757.' },
  { book: 631, cc: 'ES', scope: 'church', from: 1559, to: 1782, reason: 'religious', src: [PHTE], text: 'The Index of 1559 made any complete or partial translation of the Bible into the vernacular impossible until 1782.' },
  { book: 631, cc: 'GB', scope: 'government', from: 1530, reason: 'religious', src: [WEINBERG], region: 'Kingdom of England', text: 'A royal proclamation of June 1530 forbade anyone to buy, receive, keep or have the Old or New Testament in English, French or Dutch.' },
  { book: 631, cc: 'PT', scope: 'church', from: 1551, reason: 'religious', src: [BIBLIOFILO], text: 'The Portuguese Inquisition prohibited reading the Bible in the vernacular in 1551.' },
  { book: 179, cc: 'AU', scope: 'customs', from: 1901, to: 1973, reason: 'obscenity', src: [SLSA, ENCYC], text: 'Banned for obscenity from 1901 to 1923 and again from 1928 to about 1973.' },
  { book: 179, cc: 'VA', scope: 'church', from: 1841, to: 1966, reason: 'moral', src: [FISHER], text: 'In 1841 all of Balzac’s amorous tales, this title included, were added to the Roman Index.' },
  { book: 179, cc: 'ZA', scope: 'government', action: 'restricted', from: 1921, reason: 'obscenity', src: [LOOKBACK], region: 'Port Elizabeth', reported: true, text: 'A Port Elizabeth bookseller was prosecuted in 1921 for offering the book for sale; the judge held it to be indecent literature and the bookseller was reprimanded.' },
  { book: 1426, cc: 'HU', scope: 'government', action: 'restricted', status: 'unclear', from: 2023, reason: 'lgbtq', src: [KURIA], text: HU },
  { book: 1215, cc: 'HU', scope: 'government', action: 'restricted', status: 'unclear', from: 2023, reason: 'lgbtq', src: [KURIA], text: HU },
  { book: 1426, cc: 'TR', scope: 'government', action: 'restricted', status: 'active', from: 2021, reason: 'lgbtq', src: [CUMHURIYET], text: TR },
  { book: 1215, cc: 'TR', scope: 'government', action: 'restricted', status: 'active', from: 2021, reason: 'lgbtq', src: [CUMHURIYET], text: TR },
  { book: 742, cc: 'EG', scope: 'government', from: 2007, reason: 'sexual', src: [KATHIMERINI], reported: true, text: 'Kathimerini reported in 2007, citing the rights holder, that the novel was censored in Egypt and its circulation prohibited for its sexual content.' },
  { book: 765, cc: 'SU', scope: 'government', to: 1987, reason: 'political', src: [RVB], text: 'Orwell’s works were banned in the USSR until 1987.' },
  { book: 6496, cc: 'ZA', scope: 'government', reason: 'obscenity', src: [JACOBSEN], reported: true, text: 'Listed in Jacobsens’ Index of Objectionable Literature, which compiled the South African prohibitions published in the Government Gazette. The entry names volumes I–VI in the Grove Press edition; volumes VII–XI are listed separately. The index gives no date.' },
  { book: 140, cc: 'IE', scope: 'government', from: 1953, reason: 'moral', src: [ALA], reported: true, text: 'The American Library Association records that the novel was banned in Ireland in 1953.' },
  { book: 85, cc: 'DD', scope: 'government', reason: 'political', src: [FOCUS], reported: true, text: 'The civil rights activist Vera Lengsfeld recalls that the book was banned in East Germany, although copies could still be had.' },
  { book: 55, cc: 'US', scope: 'government', action: 'restricted', from: 1929, to: 1929, reason: 'lgbtq', src: [TORONTO], region: 'New York', text: 'In January 1929 police seized the third printing from the publisher Donald Friede under a warrant issued under the obscenity statute. The publisher later won the case.' },
  { book: 55, cc: 'AU', scope: 'customs', from: 1928, reason: 'lgbtq', src: [AUSTLIT], reported: true, text: 'The AustLit bibliography of Australian customs bans lists the novel as banned in 1928.' },
  { book: 9333, cc: 'BR', scope: 'government', action: 'restricted', status: 'unclear', from: 2013, reason: 'sexual', src: [UOL], region: 'Macaé, Rio de Janeiro', text: 'In January 2013 a judge in Macaé ordered unsealed copies to be seized and the books to be sold only in sealed packaging, out of the reach of minors.' },
  { book: 760, cc: 'ES', scope: 'government', from: 1938, to: 1950, reason: 'religious', src: [DOCUMAT], text: 'Franco’s chief censor prohibited the book on 9 June 1938; publication was authorised in April 1950.' },
]
const YEARS: [id: number, year: number][] = [[27670, 1902], [26461, 1869], [27348, 1885], [25987, 1868]]
const DUP = 9633
const KEEP = 631

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = async () => (await q(`select (select count(*)::int from bans) bans, (select count(*)::int from books) books`))[0]
  const slugs: string[] = []
  await q('begin')
  try {
    console.log('before', await tally())
    const backup = {
      book: await q(`select * from books where id = $1`, [DUP]),
      authors: await q(`select * from book_authors where book_id = $1`, [DUP]),
      movedBans: await q(`select id from bans where book_id = $1`, [DUP]),
      bans: await q(`select * from bans where id in (673, 1049, 5776)`),
      years: await q(`select id, title, first_published_year from books where id = any($1)`, [YEARS.map((y) => y[0])]),
    }
    // Merge the duplicate Bible record.
    const [dup] = await q(`select slug from books where id = $1 and title = 'The Holy Bible'`, [DUP])
    if (!dup) throw new Error('duplicate Bible record changed')
    const moved = await q(`update bans set book_id = $1 where book_id = $2 returning id`, [KEEP, DUP])
    await q(`delete from book_authors where book_id = $1`, [DUP])
    await q(`update book_slug_aliases set book_id = $1 where book_id = $2`, [KEEP, DUP])
    await q(`delete from books where id = $1`, [DUP])
    await q(`insert into book_slug_aliases (slug, book_id, source) values ($1,$2,'legacy_slug') on conflict (slug) do update set book_id = excluded.book_id`, [dup.slug, KEEP])
    console.log('merged', dup.slug, 'moved bans', moved.length)

    for (const b of BANS) {
      if ((await q(`select 1 from bans where book_id = $1 and country_code = $2 and coalesce(year_started,0) = coalesce($3::int,0)`, [b.book, b.cc, b.from ?? null])).length) throw new Error(`already present: ${b.book} ${b.cc}`)
      const [scope] = await q(`select id from scopes where slug = $1`, [b.scope])
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, region, year_started, year_ended, description, confidence)
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id`,
        [b.book, b.cc, scope.id, b.action ?? 'banned', b.status ?? 'historical', b.region ?? null, b.from ?? null, b.to ?? null, b.text, b.reported ? 'reported' : null])
      for (const [name, url, type] of b.src) {
        const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
          on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
        await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, s.id])
      }
      const r = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = $2 returning reason_id`, [ban.id, b.reason])
      if (r.length !== 1) throw new Error(`unknown reason ${b.reason}`)
    }
    // I Am Malala: a private school federation's ban; The Quiet American: a 1956 South Vietnamese ban; Tokyo Ghoul: the list dates from 2015.
    const fixes = [
      await q(`update bans set scope_id = (select id from scopes where slug = 'school') where id = 673 and book_id = 615 returning id`),
      await q(`update bans set status = 'historical' where id = 1049 and book_id = 935 and status = 'active' returning id`),
      await q(`update bans set year_started = 2015 where id = 5776 and book_id = 7232 and year_started = 2011 returning id`),
    ]
    if (fixes.some((f) => f.length !== 1)) throw new Error('fix targets changed')
    for (const [id, year] of YEARS) await q(`update books set first_published_year = $1 where id = $2`, [year, id])
    const ids = [...new Set([...BANS.map((b) => b.book), ...YEARS.map((y) => y[0]), KEEP, 615, 935, 7232])]
    for (const r of await q(`select slug from books where id = any($1)`, [ids])) slugs.push(r.slug)
    slugs.push(dup.slug)
    console.log('added', BANS.length, 'after', await tally())
    if (isApply()) writeFileSync('data/multi-country-batch3-backup-2026-12-31.json', JSON.stringify(backup, null, 1))
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  const countries = [...new Set([...BANS.map((b) => b.cc.toLowerCase()), 'pk', 'vn', 'cn'])]
  await bustPaths([...slugs.map((s) => `/books/${s}`), ...countries.map((c) => `/countries/${c}`)])
}
main().catch((e) => { console.error(e); process.exit(1) })
