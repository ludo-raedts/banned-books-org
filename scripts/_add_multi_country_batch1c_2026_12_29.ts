// Batch 1, books 21-30 of the multi-country research (Mistral + ChatGPT), see
// docs/drafts/multi-country-research/verification-batch1-21-30.md: 13 ban rows,
// and the merge of the duplicate Justine book (819 into 788).
// Dry-run by default (rolls back); --apply writes.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Src = [name: string, url: string, type: string]
const GENEVA: Src = ["Archives d'État de Genève, Condamnation de l'Émile et du Contrat social", 'https://archives-etat-ge.ch/page_de_base/15-condamnation-de-lemile-et-du-contrat-social-1761-1762/', 'government']
const PROCES: Src = ['Procès-verbal du Petit Conseil de Genève, 19 June 1762 (ed. Dreyfus-Brisac, Wikisource)', 'https://fr.wikisource.org/wiki/Page:Rousseau_-_Du_contrat_social_%C3%A9d._Dreyfus-Brisac.djvu/496', 'government']
const ROUSSEAU_ES: Src = ['Rousseau en la revolución liberal española: la primera edición en España de El Contrato social (1812)', 'https://www.researchgate.net/publication/319705972_Rousseau_en_la_revolucion_liberal_espanola_la_primera_edicion_en_Espana_de_El_Contrato_social_1812', 'academic']
const FILEROOM: Src = ['The File Room, Marquis de Sade (citing Haight & Grannis, Banned Books, 1978)', 'https://www.ntticc.or.jp/en/feature/1995/The_Museum_Inside_The_Network/fileroom/documents/Cases/178marquisDeSade.html', 'ngo']
const MELBOURNE: Src = ['University of Melbourne, Banned Books in Australia: a selection (archived)', 'https://web.archive.org/web/20160203214917/http://www.lib.unimelb.edu.au/collections/special/exhibitions/bannedbooks/exhibition/australia.html', 'academic']
const JACOBSENS: Src = ["Jacobsens' Index of Objectionable Literature (Rhodes University digital archive)", 'https://digitalarchives.ru.ac.za/files/original/dda8501568f15bd71770dff1ff1c707c90324ffa.pdf', 'government']
const OTTOMAN: Src = ['Prohibited Books: Neşriyat-ı Muzırra (literary censorship project)', 'https://literary-censorship.rarebook-ubfc.fr/?page_id=20', 'academic']
const COLDWAR: Src = ['Politics and the Novel during the Cold War (Routledge, preview)', 'https://api.pageplace.de/preview/DT0400.9781351498371_A30865984/preview-9781351498371_A30865984.pdf', 'academic']
const STEINBECK: Src = ['Stewart Strider Merritt, The Censorship of John Steinbeck During the Franco Dictatorship in Spain (thesis, Universidad de Alcalá)', 'https://ebuah.uah.es/dspace/bitstream/handle/10017/61903/Thesis%20Stewart%20Strider%20Merritt.pdf?isAllowed=y&sequence=1', 'academic']
const DUNNETT: Src = ['Jane Dunnett, Foreign Literature in Fascist Italy: Circulation and Censorship', 'https://open.unive.it/hitrade/books/DunnettCensorship.pdf', 'academic']
const MEDYA: Src = ['Medyaradar, Yasaklama kararı imha edilen kitap yasaklı kaldı', 'https://www.medyaradar.net/yasaklama-karari-imha-edilen-kitap-yasakli-kaldi-haberi-73961', 'news']
const PORTUGAL: Src = ['Livros proibidos nos anos da ditadura de 1933 a 1974', 'https://bibliblogue.wordpress.com/wp-content/uploads/2012/04/200412livrosproibidos33_74.pdf', 'compilation']

type Ban = [book: number, cc: string, scope: string, action: 'banned' | 'restricted', from: number | null, to: number | null, reason: string, sources: Src[], text: string, region?: string, status?: 'unclear']
const BANS: Ban[] = [
  [604, 'CH', 'government', 'banned', 1762, null, 'religious', [GENEVA, PROCES], 'On 19 June 1762 the Small Council of Geneva, then an independent republic, ordered the book torn up and burned by the executioner and forbade printing, selling or distributing it.', 'Republic of Geneva'],
  [604, 'ES', 'church', 'banned', 1815, null, 'religious', [ROUSSEAU_ES], 'The Inquisition’s edict of prohibited books of 22 July 1815 included both Spanish editions of The Social Contract.'],
  [788, 'GB', 'customs', 'banned', 1962, null, 'obscenity', [FILEROOM], 'British Customs seized Justine or the Misfortunes of Virtue in London in 1962.'],
  [788, 'AU', 'customs', 'banned', 1936, 1973, 'obscenity', [MELBOURNE], 'Banned from import into Australia from 1936 to 1973.'],
  [788, 'ZA', 'customs', 'banned', null, null, 'obscenity', [JACOBSENS], 'Listed in Jacobsens’ Index of Objectionable Literature, which compiled the South African prohibitions published in the Government Gazette. The index gives no date.'],
  [569, 'TR', 'government', 'banned', null, null, 'political', [OTTOMAN], 'Ottoman censors blacklisted the novel, one of ten works by Victor Hugo on their lists.', 'Ottoman Empire'],
  [65, 'SU', 'government', 'banned', null, null, 'political', [COLDWAR], 'The novel remained proscribed in the Soviet Union even after Hemingway returned to favour and other works of his were translated.'],
  [17, 'ES', 'government', 'restricted', 1948, null, 'moral', [STEINBECK], 'In November 1948 Franco’s censors suspended an application to import the book. Later applications, from the same year on, were approved.'],
  [58, 'IT', 'government', 'banned', 1940, null, 'racial', [DUNNETT], 'Kafka was among the Jewish authors whose books could no longer be published or distributed in Fascist Italy. The year is approximate.'],
  [11017, 'AU', 'customs', 'banned', 1930, 1937, 'political', [MELBOURNE], 'Banned from import into Australia from about 1930 to 1937.'],
  [11017, 'ZA', 'customs', 'banned', null, null, 'political', [JACOBSENS], 'Listed in Jacobsens’ Index of Objectionable Literature, which compiled the South African prohibitions published in the Government Gazette. The index gives no date.'],
  [11017, 'TR', 'government', 'banned', 1968, null, 'political', [MEDYA], 'The 2nd Criminal Court of Peace in Ankara banned the Sol Yayınları edition and ordered it confiscated in 1968 (decision 1968/400). Because the file was later destroyed, the decision had still not been corrected when the report appeared.', undefined, 'unclear'],
  [11017, 'PT', 'government', 'banned', 1971, null, 'political', [PORTUGAL], 'The Latitude edition appears in the list of books banned by the Estado Novo. The year 1971 may be that of the edition or of the ban.'],
]

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const ids = [17, 58, 65, 569, 604, 788, 819, 11017]
  const tally = async () => (await q(`select (select count(*)::int from bans) bans, (select count(*)::int from books) books`))[0]
  const perBook = () => q(`select book_id::int, count(*)::int bans, count(distinct country_code)::int countries from bans where book_id = any($1) group by 1 order by 1`, [ids])
  const slugs: string[] = []
  await q('begin')
  try {
    console.log('before', await tally(), await perBook())
    const merged = [857, 891, 29849]
    const backup = {
      books: await q(`select * from books where id = 819`),
      book_authors: await q(`select * from book_authors where book_id = 819`),
      bans: await q(`select * from bans where id = any($1)`, [merged]),
      source_links: await q(`select * from ban_source_links where ban_id = any($1)`, [merged]),
      reason_links: await q(`select * from ban_reason_links where ban_id = any($1)`, [merged]),
    }

    for (const [book, cc, scopeSlug, action, from, to, reason, sources, text, region, status] of BANS) {
      if ((await q(`select 1 from bans where book_id = $1 and country_code = $2`, [book, cc])).length) throw new Error(`country already present: ${book} ${cc}`)
      const [scope] = await q(`select id from scopes where slug = $1`, [scopeSlug])
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, region, year_started, year_ended, description)
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`, [book, cc, scope.id, action, status ?? 'historical', region ?? null, from, to, text])
      for (const [name, url, type] of sources) {
        const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
          on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
        await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, s.id])
      }
      const res = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = $2 returning reason_id`, [ban.id, reason])
      if (res.length !== 1) throw new Error(`unknown reason ${reason}`)
    }

    // Merge 819 into 788. Its three French rows overlap (1801 seizure, 1815 order) and fold into ban 891.
    await q(`insert into ban_source_links (ban_id, source_id, locator) select 891, source_id, locator from ban_source_links where ban_id in (857, 29849) on conflict do nothing`)
    await q(`insert into ban_reason_links (ban_id, reason_id) select 891, reason_id from ban_reason_links where ban_id in (857, 29849) on conflict do nothing`)
    const dropped = await q(`delete from bans where id in (857, 29849) returning id`)
    const moved = await q(`update bans set book_id = 788 where id = 891 and book_id = 819 returning id`)
    if (dropped.length !== 2 || moved.length !== 1) throw new Error('merge targets changed')
    await q(`insert into book_slug_aliases (slug, book_id, source) values ($1, 788, 'legacy_slug') on conflict do nothing`, [backup.books[0].slug])
    await q(`delete from books where id = 819`)

    slugs.push(backup.books[0].slug)
    for (const r of await q(`select slug from books where id = any($1)`, [ids])) slugs.push(r.slug)
    console.log('added', BANS.length, 'after', await tally(), await perBook())
    if (isApply()) writeFileSync('data/multi-country-batch1c-backup-2026-12-29.json', JSON.stringify(backup, null, 1))
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  const countries = ['ch', 'es', 'gb', 'au', 'za', 'tr', 'su', 'it', 'pt', 'fr']
  await bustPaths([...slugs.map((s) => `/books/${s}`), ...countries.map((c) => `/countries/${c}`), '/authors/marquis-de-sade'])
}
main().catch((e) => { console.error(e); process.exit(1) })
