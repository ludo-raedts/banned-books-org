// Batch 1, books 11-20 of the multi-country research (Mistral + ChatGPT), see
// docs/drafts/multi-country-research/verification-batch1-11-20.md: 13 ban rows
// and three record corrections. Bible confiscation incidents are left out.
// Dry-run by default (rolls back); --apply writes.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Src = [name: string, url: string, type: string]
const CEARTA: Src = ['Cearta.ie (Eoin O’Dell), Tropical censorship (2026)', 'https://www.cearta.ie/2026/10/tropical-censorship-and-why-repeal-of-the-censorship-of-publications-acts-is-sadly-still-not-imminent/', 'web']
const MUTATIS: Src = ['Mutatis Mutandis 16/2, Traducción, afecto y censura desde el mundo hispánico', 'https://revistas.udea.edu.co/public/journals/recursos_html/Mutatis-Html/mutatis-v16n2/v16n2a9.html', 'academic']
const LAT: Src = ["Los Angeles Times, S. Africa Lifts Ban on Miller's Bawdy 'Tropic of Cancer' (27 April 1986)", 'https://www.latimes.com/archives/la-xpm-1986-04-27-mn-24116-story.html', 'news']
const AUGEO: Src = ['Australian Geographic, The books Australia banned (2018)', 'https://www.australiangeographic.com.au/history-culture/2018/10/the-books-australia-banned/', 'media']
const OLJ: Src = ["L'Orient Today, A book, a ban and a fatwa: the Lebanese connection", 'https://today.lorientlejour.com/article/1308750/a-book-a-ban-and-a-fatwa-the-lebanese-connection-in-three-decades-of-rushdie-censorship-and-controversy.html', 'news']
const THESIS: Src = ['The Salman Rushdie Controversy, Religious Plurality and Established Religion in England (PhD thesis, White Rose)', 'https://etheses.whiterose.ac.uk/id/eprint/373/1/uk_bl_ethos_391173.pdf', 'academic']
const CCPR: Src = ['UN Human Rights Committee, summary record CCPR/C/SR.1477 (statement of the Mauritius delegation)', 'https://digitallibrary.un.org/record/215639/files/CCPR_C_SR.1477-EN.pdf', 'government']
const DCQ: Src = ['Dictionnaire de la censure au Québec, Histoire d’O', 'https://oraprdnt.uqtr.uquebec.ca/portail/gscw045a.afficher_detail_form_reponse?owa_apercu=N&owa_bottin=&owa_brouillon=N&owa_fenetre_surgissante=N&owa_imprimable=N&owa_lettre=H&owa_no_fiche=2&owa_no_form_reponse=706817&owa_no_page=1&owa_no_site=970', 'academic']
const VOA: Src = ['Voice of America editorial, China Bans Online Bible Sales (17 April 2018)', 'https://editorials.voa.gov/a/china-bans-online-bible-sales/4352201.html', 'news']
const IRF_CN: Src = ['US Department of State, 2019 International Religious Freedom Report: China', 'https://2021-2025.state.gov/wp-content/uploads/2020/06/CHINA-INCLUDES-TIBET-XINJIANG-HONG-KONG-AND-MACAU-2019-INTERNATIONAL-RELIGIOUS-FREEDOM-REPORT.pdf', 'government']
const IRF_MY: Src = ['US Department of State, 2014 Report on International Religious Freedom: Malaysia (ecoi.net)', 'https://www.ecoi.net/en/document/1007909.html', 'government']
const JW: Src = ['jw.org, Russian court upholds ruling that declares Bible “extremist” (27 December 2017)', 'https://www.jw.org/en/news/region/russia/court-upholds-ruling-declare-bible-extremist/', 'web']
const IRF_UZ: Src = ['US Department of State, 2013 Report on International Religious Freedom: Uzbekistan (fln.dk)', 'https://fln.dk/media/tqghmob2/usbe109.pdf', 'government']
const LEMONDE: Src = ['Le Monde, Histoire d’O interdit au Danemark (7 January 1966)', 'https://www.lemonde.fr/archives/article/1966/01/07/histoire-d-o-interdit-au-danemark_2702653_1819218.html', 'news']

type Ban = [book: number, cc: string, scope: string, action: 'banned' | 'restricted', status: 'historical' | 'active' | 'unclear', from: number | null, to: number | null, reason: string, sources: Src[], text: string]
const BANS: Ban[] = [
  [53, 'IE', 'government', 'banned', 'historical', 1948, null, 'obscenity', [CEARTA], 'Banned in 1948 by the Censorship of Publications Board under the Censorship of Publications Acts 1929 and 1946.'],
  [53, 'ES', 'government', 'banned', 'historical', 1967, null, 'obscenity', [MUTATIS], 'In 1967 Franco’s censors refused the publisher Aymà permission to publish the novel, calling it pornography.'],
  [53, 'ZA', 'government', 'banned', 'historical', null, 1986, 'obscenity', [LAT], 'Banned for decades; a review committee of the Directorate of Publications lifted the ban in April 1986.'],
  [809, 'ZA', 'government', 'banned', 'historical', null, 1986, 'obscenity', [LAT], 'The ban was lifted in 1986, but the book could still not be lent by libraries or sold to people under 18.'],
  [577, 'AU', 'customs', 'banned', 'historical', null, null, 'obscenity', [AUGEO], 'Memoirs of a Woman of Pleasure was among the books banned in Australia during the twentieth century; copies are held with the censors’ collection in the National Archives.'],
  [6, 'LB', 'customs', 'banned', 'active', null, null, 'religious', [OLJ], 'General Security does not allow the novel to be imported; L’Orient Today reported that it was still banned.'],
  [6, 'PG', 'customs', 'banned', 'unclear', 1989, null, 'religious', [THESIS], 'In March 1989 the Censorship Board banned the book from importation.'],
  [6, 'MU', 'government', 'banned', 'unclear', null, null, 'religious', [CCPR], 'The government told the UN Human Rights Committee that the book had been banned in Mauritius out of respect for the culture and religion of all.'],
  [576, 'CA', 'government', 'restricted', 'historical', 1967, null, 'obscenity', [DCQ], 'In June 1967 the Montreal police morality squad seized all copies of Story of O from a bookseller and then ordered all versions and translations to be seized.'],
  [631, 'CN', 'retail', 'restricted', 'active', 2018, null, 'religious', [VOA, IRF_CN], 'In 2018 the authorities began to ban online sales of the Bible; it can be sold legally only through state-approved religious bodies.'],
  [631, 'MY', 'government', 'restricted', 'historical', 2014, 2014, 'religious', [IRF_MY], 'In January 2014 the Selangor Islamic Religious Department seized more than 300 Bibles that used the word “Allah” from the Bible Society; a compromise on their return followed in November.'],
  [631, 'RU', 'government', 'banned', 'active', 2017, null, 'religious', [JW], 'This concerns one translation: in 2017 Russian courts declared the Russian-language New World Translation, published by Jehovah’s Witnesses, extremist material.'],
  [631, 'UZ', 'government', 'restricted', 'unclear', 2013, null, 'religious', [IRF_UZ], 'In 2013 courts ordered the destruction of Bibles in Uzbek and Russian in dozens of cases.'],
]

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const ids = [6, 53, 64, 297, 576, 577, 631, 809]
  const tally = async () => (await q(`select (select count(*)::int from bans) bans, (select count(*)::int from countries) countries`))[0]
  const perBook = () => q(`select book_id::int, count(*)::int bans, count(distinct country_code)::int countries from bans where book_id = any($1) group by 1 order by 1`, [ids])
  const link = async (banId: number, [name, url, type]: Src) => {
    const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
      on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
    await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing`, [banId, s.id])
  }
  const slugs: string[] = []
  await q('begin')
  try {
    console.log('before', await tally(), await perBook())
    const fixed = [13085, 29138, 1163, 13102]
    const backup = {
      bans: await q(`select * from bans where id = any($1)`, [fixed]),
      source_links: await q(`select * from ban_source_links where ban_id = any($1)`, [fixed]),
    }

    await q(`insert into countries (code, name_en, slug) values ('PG','Papua New Guinea','papua-new-guinea'), ('MU','Mauritius','mauritius'), ('LB','Lebanon','lebanon') on conflict (code) do nothing`)

    for (const [book, cc, scopeSlug, action, status, from, to, reason, sources, text] of BANS) {
      if ((await q(`select 1 from bans where book_id = $1 and country_code = $2`, [book, cc])).length) throw new Error(`country already present: ${book} ${cc}`)
      const [scope] = await q(`select id from scopes where slug = $1`, [scopeSlug])
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, year_started, year_ended, description)
        values ($1,$2,$3,$4,$5,$6,$7,$8) returning id`, [book, cc, scope.id, action, status, from, to, text])
      for (const s of sources) await link(ban.id, s)
      const res = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = $2 returning reason_id`, [ban.id, reason])
      if (res.length !== 1) throw new Error(`unknown reason ${reason}`)
    }

    const cz = await q(`update bans set country_code = 'CS' where id in (13085, 29138) and book_id = 64 and country_code = 'CZ' returning id`)
    const tr = await q(`update bans set scope_id = (select id from scopes where slug = 'government') where id = 13102 and book_id = 297 and country_code = 'TR' returning id`)
    const dk = await q(`update bans set year_started = 1966, description = $1 where id = 1163 and book_id = 576 and country_code = 'DK' returning id`,
      ['Banned in Denmark: Le Monde reported the ban on 7 January 1966.'])
    if (cz.length !== 2 || tr.length !== 1 || dk.length !== 1) throw new Error('correction targets changed')
    await link(1163, LEMONDE)

    for (const r of await q(`select slug from books where id = any($1)`, [ids])) slugs.push(r.slug)
    console.log('added', BANS.length, 'after', await tally(), await perBook())
    if (isApply()) writeFileSync('data/multi-country-batch1b-backup-2026-12-28.json', JSON.stringify(backup, null, 1))
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  const countries = ['pg', 'ie', 'es', 'za', 'au', 'lb', 'pg', 'mu', 'ca', 'cn', 'my', 'ru', 'uz', 'cs', 'cz', 'dk', 'tr']
  await bustPaths([...slugs.map((s) => `/books/${s}`), ...countries.map((c) => `/countries/${c}`)])
}
main().catch((e) => { console.error(e); process.exit(1) })
