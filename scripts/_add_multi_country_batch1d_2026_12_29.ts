// Batch 1, books 31-40 of the multi-country research (Mistral + ChatGPT), see
// docs/drafts/multi-country-research/verification-batch1-31-40.md: 10 ban rows,
// two unfounded rows removed and one status corrected.
// Dry-run by default (rolls back); --apply writes.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Src = [name: string, url: string, type: string]
const REVOLUCAO: Src = ['A Real Mesa Censória e a circulação das traduções dos escritos de Voltaire em Portugal (1768–1794)', 'https://editoracriacao.com.br/wp-content/uploads/2022/10/a-revolucao-das-luzes.pdf', 'academic']
const ZENSUR: Src = ['Zensurdatenbank, Komparatistik Wien: Candide', 'https://zensur.univie.ac.at/?dbv=6z90t0m&d=LE2axwQiNpSAUJf4olI9Bw&q=candide&l=FFFFFFFFFFFFFFFF&ol=FFFFFFFFFFFFFFFF&c=FFFFFFFFFFFFFF77&mi=1503&ma=1849', 'academic']
const DBNL: Src = ['De Amsterdamse druk van Rousseau’s Emile (1762), DBNL', 'https://www.dbnl.org/tekst/_jaa008201601_01/_jaa008201601_01_0006.php', 'academic']
const SCIELO: Src = ['Um herético em país de frades, ou como Rousseau invadiu Portugal (SciELO)', 'https://www.scielo.pt/scielo.php?pid=S0807-89672012000200019&script=sci_arttext', 'academic']
const VEK: Src = ['Russian literary history, entry on Jean-Jacques Rousseau (18vek.spb.ru)', 'https://18vek.spb.ru/Archive/litlinks.pdf', 'academic']
const LAZARO: Src = ['Alberto Lázaro, Las novelas de D. H. Lawrence ante la censura española', 'https://ebuah.uah.es/dspace/bitstream/handle/10017/6922/Novelas%20DH.pdf?isAllowed=y&sequence=1', 'academic']
const ALA: Src = ['American Library Association, Banned and/or Challenged Books from the Radcliffe Top 100 (citing Haight & Grannis)', 'https://www.ala.org/Template.cfm?ContentID=136590&Section=bbwlinks', 'reference']
const CRECORD: Src = ['Congressional Record 1985, reproducing Stanley A. Blumberg, Oppression in Korea (Evening Sun)', 'https://www.govinfo.gov/content/pkg/GPO-CRECB-1985-pt13/pdf/GPO-CRECB-1985-pt13-2-3.pdf', 'government']
const AFRODIT: Src = ['The Afrodit Case: literature and obscenity in Turkey at the beginning of the Second World War (Istanbul University)', 'https://cdn.istanbul.edu.tr/file/JTA6CLJ8T5/F63C031D08B34B1BA9EA270F7E6983D5', 'academic']

type Ban = [book: number, cc: string, scope: string, action: 'banned' | 'restricted', from: number, to: number | null, reason: string, sources: Src[], text: string, region?: string]
const BANS: Ban[] = [
  [68, 'PT', 'government', 'banned', 1770, null, 'religious', [REVOLUCAO], 'The Real Mesa Censória put Candide among the books prohibited by its edict of 24 September 1770.'],
  [68, 'AT', 'government', 'banned', 1762, null, 'religious', [ZENSUR], 'Listed as condemned (damnatur) in the catalogues of books prohibited by the imperial censorship commission in Vienna.', 'Habsburg Monarchy'],
  [658, 'NL', 'government', 'banned', 1762, null, 'religious', [DBNL], 'The Dutch authorities withdrew the printing privilege and banned the book as godless, scandalous, offensive and profane.'],
  [658, 'PT', 'government', 'banned', 1768, null, 'religious', [SCIELO], 'The Real Mesa Censória prohibited Emile by a decision of 6 October 1768.'],
  [658, 'RU', 'government', 'restricted', 1763, null, 'religious', [VEK], 'Under Catherine II the French editions of Emile were withdrawn from the Academy bookshop, and the book was not translated for reasons of censorship.', 'Russian Empire'],
  [571, 'ES', 'customs', 'banned', 1961, 1975, 'obscenity', [LAZARO], 'Between 1961 and 1975 Franco’s censors refused all of 32 applications to import editions of Sons and Lovers.'],
  [6450, 'ES', 'government', 'restricted', 1946, 1964, 'obscenity', [LAZARO], 'In 1946 the censors prohibited a Spanish edition of 2,000 copies. Imports were allowed from 1960 and a Spanish edition in 1964.'],
  [116, 'YU', 'public_library', 'banned', 1929, null, 'political', [ALA], 'Banned from public libraries in Yugoslavia in 1929.'],
  [116, 'KR', 'government', 'banned', 1985, null, 'political', [CRECORD], 'The Jungle was among the books banned after the police seized titles in Seoul in 1985, under the government of Chun Doo-hwan.'],
  [20832, 'TR', 'government', 'banned', 1939, 1940, 'obscenity', [AFRODIT], 'In November 1939 Istanbul’s attorney general prohibited the publication of the Turkish translation as obscene. The publisher was later acquitted.'],
]

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const ids = [68, 113, 116, 571, 658, 793, 6450, 20832]
  const tally = async () => (await q(`select count(*)::int bans from bans`))[0]
  const perBook = () => q(`select book_id::int, count(*)::int bans, count(distinct country_code)::int countries from bans where book_id = any($1) group by 1 order by 1`, [ids])
  const slugs: string[] = []
  await q('begin')
  try {
    console.log('before', await tally(), await perBook())
    const fixed = [121, 27955, 13071]
    const backup = {
      bans: await q(`select * from bans where id = any($1)`, [fixed]),
      source_links: await q(`select * from ban_source_links where ban_id = any($1)`, [fixed]),
      reason_links: await q(`select * from ban_reason_links where ban_id = any($1)`, [fixed]),
    }

    for (const [book, cc, scopeSlug, action, from, to, reason, sources, text, region] of BANS) {
      if ((await q(`select 1 from bans where book_id = $1 and country_code = $2`, [book, cc])).length) throw new Error(`country already present: ${book} ${cc}`)
      const [scope] = await q(`select id from scopes where slug = $1`, [scopeSlug])
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, region, year_started, year_ended, description)
        values ($1,$2,$3,$4,'historical',$5,$6,$7,$8) returning id`, [book, cc, scope.id, action, region ?? null, from, to, text])
      for (const [name, url, type] of sources) {
        const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
          on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
        await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, s.id])
      }
      const res = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = $2 returning reason_id`, [ban.id, reason])
      if (res.length !== 1) throw new Error(`unknown reason ${reason}`)
    }

    // Dubliners IE: the Dictionary of Irish Biography says nothing by Joyce was banned.
    // Women in Love GB 1920-1931: templated text; the novel was published in London in 1921.
    const gone = await q(`delete from bans where (id = 121 and book_id = 113 and country_code = 'IE') or (id = 27955 and book_id = 6450 and country_code = 'GB') returning id`)
    // Tintin BE: the court refused the request, so there was never a ban to rescind.
    const be = await q(`update bans set status = 'historical' where id = 13071 and book_id = 793 and country_code = 'BE' returning id`)
    if (gone.length !== 2 || be.length !== 1) throw new Error('correction targets changed')

    for (const r of await q(`select slug from books where id = any($1)`, [ids])) slugs.push(r.slug)
    console.log('added', BANS.length, 'after', await tally(), await perBook())
    if (isApply()) writeFileSync('data/multi-country-batch1d-backup-2026-12-29.json', JSON.stringify(backup, null, 1))
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  const countries = ['pt', 'at', 'nl', 'ru', 'es', 'yu', 'kr', 'tr', 'ie', 'gb', 'be']
  await bustPaths([...slugs.map((s) => `/books/${s}`), ...countries.map((c) => `/countries/${c}`)])
}
main().catch((e) => { console.error(e); process.exit(1) })
