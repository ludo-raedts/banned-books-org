// Batch 1 of the multi-country research (Mistral + ChatGPT, every quote checked,
// see docs/drafts/multi-country-research/verification-2026-12-28.md):
// 25 ban rows (24 book-country pairs, China twice for Lady Chatterley), Grenada,
// four record corrections and the merge of two Spanish Communist Manifesto rows.
// Dry-run by default (rolls back); --apply writes.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Src = [name: string, url: string, type: string]
const ORWELL: Src = ['The Orwell Foundation, Taking Orwell back to Burma', 'https://www.orwellfoundation.com/the-orwell-foundation/news-events/news-events/news/taking-orwell-back-to-burma/', 'web']
const POWELL: Src = ['Sian Powell, Dirty work of empire', 'https://www.sianpowell.com/dirty-work-of-empire.html', 'media']
const FILEROOM: Src = ['The File Room, Malawi censorship (citing Human Rights Watch/Africa Watch, Where Silence Rules, 1990)', 'https://www.ntticc.or.jp/en/feature/1995/The_Museum_Inside_The_Network/fileroom/documents/Cases/325malawi.html', 'ngo']
const CZIGANYIK: Src = ["Zsolt Czigányik, Readers' responsibility: literature and censorship in the Kádár era in Hungary", 'https://core.ac.uk/download/pdf/141828734.pdf', 'academic']
const POPPE: Src = ['Ulrike Poppe, Gegen das Vergessen (lecture, Verfassungsschutz Niedersachsen)', 'https://www.verfassungsschutz.niedersachsen.de/download/94367/Vortrag_Poppe_-_Symposium_25_Jahre_Mauerfall.pdf', 'government']
const CT24: Src = ['ČT24, Bělorusko zakázalo román 1984', 'https://ct24.ceskatelevize.cz/clanek/kultura/belorusko-zakazalo-roman-1984-orwellova-antiutopie-o-totalite-vadila-i-v-ceskoslovensku-ci-thajsku-20445', 'news']
const HURRIYET: Src = ['Hürriyet Daily News, Book ban lifted with new judicial package in Turkey (6 December 2012)', 'https://www.hurriyetdailynews.com/book-ban-lifted-with-new-judicial-package-in-turkey-36259', 'news']
const MILITANT: Src = ['The Militant (1989), with the text of the Grenada Importation of Publications (Prohibition) Order, 1989', 'https://themilitant.com/1989/5326/MIL5326.pdf', 'news']
const LABOUR: Src = ['Labour Monthly, volume 11 (1929)', 'https://www.bannedthought.net/Britain/LabourMonthly/1929/LabourMonthly-V11-1929-Complete-OCR-sm.pdf', 'press']
const JSEAS: Src = ['Journal of Southeast Asian Studies 53 (2022), The Communist Manifesto in Indonesia', 'https://www.cambridge.org/core/journals/journal-of-southeast-asian-studies/article/abs/communist-manifesto-in-indonesia/98CB3D45E085786207ACEE1CE02B514C', 'academic']
const TAIPEI: Src = ['Taipei Times, Seoul exhibition of White Terror era banned books ends (24 June 2019)', 'https://www.taipeitimes.com/News/taiwan/archives/2019/06/24/2003717489', 'news']
const OSW: Src = ['Centre for Eastern Studies (OSW), Capturing Minds', 'https://www.osw.waw.pl/sites/default/files/Captuing%20minds_eng_1.pdf', 'academic']
const BL: Src = ['British Library, From the Thames to the Yellow River: the translation and reception of English literature in China', 'https://www.britishlibrary.cn/en/articles/thames-yellow-river%E2%80%A8the-translation-reception-english-literature-china/', 'web']
const LAT: Src = ["Los Angeles Times, China's Censors Announce Policy of Strict New Curbs on What Public Can Read (16 May 1987)", 'https://www.latimes.com/archives/la-xpm-1987-05-16-mn-9398-story.html', 'news']
const LAZARO: Src = ['Alberto Lázaro, Las novelas de D. H. Lawrence ante la censura española', 'https://ebuah.uah.es/dspace/bitstream/handle/10017/6922/Novelas%20DH.pdf?isAllowed=y&sequence=1', 'academic']
const TALL: Src = ['Emily Tall, Behind the Scenes: How Ulysses Was Finally Published in the Soviet Union, Slavic Review 49/2', 'https://www.cambridge.org/core/journals/slavic-review/article/abs/behind-the-scenes-how-ulysses-was-finally-published-in-the-soviet-union/7B3E0B0B76D28F03408AE63853B27802', 'academic']
const DICENDA: Src = ['Marco Federici, La huella de Boccaccio, Dicenda 32 (2014)', 'https://revistas.ucm.es/index.php/DICE/es/article/download/47141/44199', 'academic']
const TREA: Src = ['Cultura escrita & sociedad 7, Censura literaria en el mundo luso-brasileño', 'https://bibliotecaabiertatrea.es/wp-content/uploads/2022/06/Ediciones_Trea-1699-8308-07_Cultura-escrita-y-sociedad-07.pdf', 'academic']
const NODOS: Src = ['Lolita speaks Spanish: aproximación a las traducciones de Lolita en España', 'https://2023.nodos.org/ponencia/lolita-speaks-spanish-aproximacion-a-las-traducciones-de-lolita-en-espana/', 'academic']
const JOYCE: Src = ['James Joyce and ‘Eastern Europe’: An Introduction', 'https://www.academia.edu/2364351/James_Joyce_and_Eastern_Europe_An_Introduction', 'academic']
const SPISOK: Src = ['Republic of Belarus, Republican list of extremist materials (2017)', 'https://www.sb.by/files/spisok-ekstremistskix-materialov-2017.pdf', 'government']
const EKR: Src = ["Swiss Federal Commission against Racism, «Mein Kampf» darf nur im Rahmen kritischer Ausgaben verbreitet werden (2016)", 'https://www.ekr.admin.ch/pdf/Stellungnahme_EKR_Mein_Kampf.pdf', 'government']
const VERBRANNTE: Src = ['Verbrannte und Verbannte: Liste des schädlichen und unerwünschten Schrifttums, 31 December 1938', 'https://verbrannte-und-verbannte.de/list/224', 'reference']

type Ban = [book: number, cc: string, scope: string, action: 'banned' | 'restricted', status: 'historical' | 'active' | 'unclear', from: number | null, to: number | null, reason: string, sources: Src[], text: string, region?: string]
const BANS: Ban[] = [
  [8, 'MM', 'government', 'banned', 'historical', null, null, 'political', [ORWELL], 'Banned in Burma under military rule. The Orwell Foundation described it as previously banned when copies were given to visitors of the Irrawaddy Literary Festival.'],
  [8, 'MW', 'government', 'banned', 'historical', null, null, 'other', [FILEROOM], 'George Orwell was among the authors who failed to win the approval of the Malawi Censorship Board, as reported by Africa Watch in 1990.'],
  [8, 'HU', 'government', 'banned', 'historical', null, 1989, 'political', [CZIGANYIK], 'Orwell was a prohibited author in Kádár-era Hungary: no book of his was published until 1989.'],
  [8, 'DD', 'government', 'banned', 'historical', null, null, 'political', [POPPE], 'The former East German dissident Ulrike Poppe states that the book was well known in critical circles and was, of course, forbidden.'],
  [4, 'MM', 'government', 'banned', 'historical', null, null, 'political', [POWELL, ORWELL], 'Long banned in Burma under military rule.'],
  [4, 'CS', 'government', 'banned', 'historical', null, null, 'political', [CT24], 'Banned in communist Czechoslovakia, as in the Soviet Union and other communist-ruled countries (ČT24).'],
  [63, 'TR', 'government', 'banned', 'historical', null, 2012, 'political', [HURRIYET], 'On a list of banned publications for decades; the ban was lifted under Turkey’s third judicial reform package, reported in December 2012.'],
  [63, 'GD', 'customs', 'banned', 'unclear', 1989, null, 'political', [MILITANT], 'The Importation of Publications (Prohibition) Order of 11 April 1989 prohibited importing the Pathfinder Press edition into Grenada.'],
  [63, 'AU', 'customs', 'banned', 'historical', 1929, null, 'political', [LABOUR], 'Labour Monthly reported in 1929 that the publications banned from import into Australia included The Communist Manifesto.'],
  [63, 'ID', 'government', 'banned', 'unclear', 1966, null, 'political', [JSEAS], 'Suppressed under the anti-communist New Order regime that came to power in 1966.'],
  [63, 'TW', 'government', 'banned', 'historical', null, 1987, 'political', [TAIPEI], 'Suppressed by the Kuomintang government during the White Terror (1949–1987) as communist literature.'],
  [63, 'RU', 'government', 'banned', 'historical', null, null, 'political', [OSW], 'In the Russian Empire the poet Fyodor Tyutchev, working as a censor, banned the publication of the Manifesto in Russian.', 'Russian Empire'],
  [10, 'CN', 'government', 'banned', 'historical', 1949, null, 'sexual', [BL], 'Banned from 1949 until the late 1970s; only people with a high security clearance could read it, for research.'],
  [10, 'CN', 'government', 'banned', 'unclear', 1987, null, 'sexual', [LAT], 'In 1987 the new press and publication administration stopped distribution of a reprint, saying the book would corrupt the young and went against Chinese tradition.'],
  [10, 'ES', 'government', 'banned', 'historical', 1963, null, 'obscenity', [LAZARO], 'Franco’s censors refused Plaza y Janés permission to publish a Spanish edition in 1963, and again on appeal.'],
  [10, 'SU', 'government', 'banned', 'historical', null, null, 'sexual', [TALL], 'Counted among the forbidden foreign classics that were only promised for publication under glasnost, in 1990.'],
  [93, 'ES', 'church', 'banned', 'historical', 1559, null, 'moral', [DICENDA], 'Placed on the Spanish Inquisition’s Index of Valdés in 1559 and on the Quiroga Index of 1583.'],
  [93, 'PT', 'government', 'banned', 'historical', null, null, 'obscenity', [TREA], 'Prohibited by the Portuguese censorship tribunals, which did not publish the prohibition so as not to arouse readers’ interest.'],
  [51, 'ES', 'government', 'banned', 'historical', null, 1975, 'sexual', [NODOS], 'Francoist censorship rejected the novel twice; it could not be published in Spain until 1975, and then in expurgated form.'],
  [52, 'SU', 'government', 'banned', 'historical', null, 1989, 'other', [TALL], 'One of the forbidden foreign classics that were published only under glasnost, in 1988–1989.'],
  [52, 'CS', 'government', 'restricted', 'historical', 1976, null, 'other', [JOYCE], 'The 1976 Czech edition was available only to Communist Party loyalists and to critics and scholars who could show a professional need.'],
  [557, 'BY', 'government', 'banned', 'active', null, null, 'political', [SPISOK], 'Specified Russian-language editions are on the Republican list of extremist materials, by court decision.'],
  [557, 'CH', 'government', 'restricted', 'active', null, null, 'racial', [EKR], 'The Federal Commission against Racism stated in 2016 that distributing the work without critical annotation remains a criminal offence.'],
  [12, 'DE', 'government', 'banned', 'historical', 1938, 1945, 'political', [VERBRANNTE], 'The German translation, Welt – wohin (Insel, 1932), is on the Nazi list of harmful and undesirable literature as of 31 December 1938.'],
  [12, 'SU', 'government', 'banned', 'historical', null, 1988, 'political', [TALL], 'One of the forbidden foreign classics that were published only under glasnost, in 1988–1989.'],
]

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = async () => (await q(`select (select count(*)::int from bans) bans, (select count(*)::int from books) books, (select count(*)::int from countries) countries`))[0]
  const perBook = () => q(`select book_id::int, count(*)::int bans, count(distinct country_code)::int countries from bans where book_id = any($1) group by 1 order by 1`, [[4, 8, 10, 12, 51, 52, 63, 93, 557, 14036, 14037]])
  const slugs = new Set<string>()
  await q('begin')
  try {
    console.log('before', await tally(), await perBook())
    const backup = {
      books: await q(`select * from books where id in (14036, 14037)`),
      book_authors: await q(`select * from book_authors where book_id in (14036, 14037)`),
      bans: await q(`select * from bans where id in (1021, 58968, 590, 13127) or book_id in (14036, 14037) or id = 1816`),
      source_links: await q(`select * from ban_source_links where ban_id in (select id from bans where id in (1021, 58968, 590, 13127, 1816) or book_id in (14036, 14037))`),
      reason_links: await q(`select * from ban_reason_links where ban_id in (select id from bans where id in (1021, 58968, 590, 13127, 1816) or book_id in (14036, 14037))`),
    }

    await q(`insert into countries (code, name_en, slug) values ('GD', 'Grenada', 'grenada') on conflict (code) do nothing`)

    for (const [book, cc, scopeSlug, action, status, from, to, reason, sources, text, region] of BANS) {
      if ((await q(`select 1 from bans where book_id = $1 and country_code = $2 and year_started is not distinct from $3 and description = $4`, [book, cc, from, text])).length) throw new Error(`already present: ${book} ${cc}`)
      const [scope] = await q(`select id from scopes where slug = $1`, [scopeSlug])
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, region, year_started, year_ended, description)
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`, [book, cc, scope.id, action, status, region ?? null, from, to, text])
      for (const [name, url, type] of sources) {
        const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
          on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
        await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, s.id])
      }
      const res = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = $2 returning reason_id`, [ban.id, reason])
      if (res.length !== 1) throw new Error(`unknown reason ${reason}`)
    }

    // Corrections: an online-post censorship and a copyright ruling are not bans of the book.
    await q(`delete from bans where (id = 1021 and book_id = 8 and country_code = 'CN') or (id = 58968 and book_id = 557 and country_code = 'FR')`)
    await q(`update bans set action_type = 'restricted' where id = 590 and book_id = 557 and country_code = 'NL'`)
    // Source 29333 is about the screening of the film.
    await q(`delete from ban_source_links where ban_id = 13127 and source_id = 29333`)

    // Merge 14036 + 14037 into 63. The two Argentine rows fold into ban 1816; Chile moves over.
    await q(`insert into ban_source_links (ban_id, source_id, locator) select 1816, source_id, locator from ban_source_links where ban_id in (27681, 27682) on conflict do nothing`)
    await q(`insert into ban_reason_links (ban_id, reason_id) select 1816, reason_id from ban_reason_links where ban_id in (27681, 27682) on conflict do nothing`)
    await q(`update bans set description = (select description from bans where id = 27681) where id = 1816`)
    await q(`delete from bans where id in (27681, 27682)`)
    await q(`update bans set book_id = 63 where book_id in (14036, 14037)`)
    for (const d of backup.books) {
      await q(`insert into book_slug_aliases (slug, book_id, source) values ($1, 63, 'legacy_slug') on conflict do nothing`, [d.slug])
      slugs.add(d.slug)
    }
    await q(`delete from books where id in (14036, 14037)`)

    for (const r of await q(`select slug from books where id = any($1)`, [[...new Set(BANS.map((b) => b[0])), 11]])) slugs.add(r.slug)
    console.log('added', BANS.length, 'after', await tally(), await perBook())
    if (isApply()) writeFileSync('data/multi-country-batch1-backup-2026-12-28.json', JSON.stringify(backup, null, 1))
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await q_refresh()
  await bustPaths([...[...slugs].map((s) => `/books/${s}`), '/authors/george-orwell', '/authors/karl-marx', ...['AU','BY','CH','CN','CS','DD','DE','ES','GD','HU','ID','MM','MW','PT','RU','SU','TR','TW','CL'].map((c) => `/countries/${c}`)])
}

async function q_refresh() {
  const pg = newPgClient()
  await pg.connect()
  await pg.query('select refresh_all_materialized_views()')
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
