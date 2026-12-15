#!/usr/bin/env tsx
/** 2026-12-15 round 3: classics (Marx, Cold-War literature, Brave New World/Catcher/Fahrenheit, Uncle Tom/Darwin/Anne Frank).
 *  Basis: verification reports data/classics-verification-{marx,coldwar-e,cd}-2026-12-15.md (claims from two LLM research passes were
 *  re-opened by agents). Rule as before: demonstrably wrong wording is rewritten; rows that are merely unconfirmed become
 *  confidence='unverified' with a 'Source needed' note, never deleted. Backup first, patches in one transaction, then new bans.
 *  Held back: Turkey Manifesto (no start year), Fahrenheit 451 Bal-Hi (publisher expurgation, not a ban), Issaquah 1978, anything blocked.
 *    pnpm tsx --env-file=.env.local scripts/_round3_classics_bans_2026_12_15.ts [--apply] */
import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { commitNewBanForBook } from '../src/lib/imports/review-commit'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply()
type Src = { name: string; url: string; type: string }
type Patch = { book: number; where: string; patch: Record<string, unknown>; srcs?: Src[] }
const S = {
  ushmm: { name: 'USHMM Holocaust Encyclopedia: Book Burning', url: 'https://encyclopedia.ushmm.org/content/en/article/book-burning', type: 'museum' },
  kubo: { name: 'Kubo (2017), early Japanese translations of Marx, J-STAGE', url: 'https://www.jstage.jst.go.jp/article/jjsci/52/9/52_16/_pdf', type: 'academic' },
  ndl: { name: 'National Diet Library: 1932 Kasai Shoten edition of the Manifesto, Home Ministry censorship specimen', url: 'https://ndlsearch.ndl.go.jp/books/R100000002-I028046504', type: 'government' },
  rojas: { name: 'Rojas Claros, Edición y censura de libros de Marx y Engels durante el franquismo (1966–1976), Nuestra Historia 3 (2017)', url: 'https://rebelion.org/docs/229565.pdf', type: 'academic' },
  hansard36: { name: 'Hansard, House of Commons, 22 Jun 1936: Forfeited publications (India)', url: 'https://api.parliament.uk/historic-hansard/commons/1936/jun/22/forfeited-publications', type: 'government' },
  revsoc: { name: 'Revolutionary Socialism in the 21st Century: South Korean Marxist economics after Soohaeng Kim', url: 'https://revsoc21.uk/2015/09/16/south-korean-marxist-economics-after-soohaeng-kim/', type: 'academic' },
  aozora: { name: 'Aozora Bunko: note on the first Japanese translation of the Manifesto (Heimin Shimbun, 1904)', url: 'https://www.aozora.gr.jp/cards/001138/files/47057_57486.html', type: 'reference' },
  blum: { name: 'A. V. Blum, Запрещенные книги русских писателей и литературоведов 1917–1991 (SPbGUKI, 2003), online edition (S–T)', url: 'https://opentextnn.ru/censorship/russia-after-1917/library-after-1917/research/bljum-a-v/zapreshhennye-knigi-russkih-pisatelej-i-literaturovedov-1917-1991/chast-1-knigi-russkih-pisatelej/s-t/', type: 'reference' },
  diletant: { name: 'Diletant: Glavlit order no. 10 and the Kalinin implementation, 1974', url: 'https://diletant.media/articles/45177836/', type: 'news' },
  chr373: { name: 'Chronicle of Current Events 37.3: trials, Sept 1975 (Mukhametshin)', url: 'https://chronicle-of-current-events.com/2024/04/02/trials-sept-1975-37-3/', type: 'reference' },
  chr383: { name: 'Chronicle of Current Events 38.3: the trial of Sergei Kovalyov, 9–12 Dec 1975', url: 'https://chronicle-of-current-events.com/2021/08/10/the-trial-of-sergei-kovalyov-9-12-december-1975-38-3/', type: 'reference' },
  neva: { name: 'Review of the 1988 Neva publication of Darkness at Noon (Novyi Mir, 1989)', url: 'https://www.lib.ru/INPROZ/KESTLER/a_kestler.txt', type: 'reference' },
  hlo: { name: 'Hungarian Literature Online: Bans and taboos, censorship in the Kádár era', url: 'https://hlo.hu/news/bans_and_taboos_censorship_in_the_kadar_era.html', type: 'academic' },
  upi: { name: 'UPI, 12 Jan 1988: Doctor Zhivago finally published in Russia', url: 'https://www.upi.com/Archives/1988/01/12/Doctor-Zhivago-finally-published-in-Russia/1989568962000/', type: 'news' },
  msa: { name: 'Maryland State Archives: Samuel Green (MSA SC 3520-13785)', url: 'https://msa.maryland.gov/megafile/msa/speccol/sc3500/sc3520/013700/013785/html/13785bio.html', type: 'government' },
  pardon: { name: 'Salisbury University / Maryland State Archives: pardon records transcription (Samuel Green)', url: 'https://enduringconnections.salisbury.edu/r/pardon_records_msa/18', type: 'academic' },
  my86: { name: 'Malaysian Parliament, written reply no. 86, 19 Jun 2014 (Home Ministry)', url: 'https://pardocs.sinarproject.org/documents/2014-june-parliamentary-session/oral-questions-soalan-lisan/2014-06-19-parliamentary-replies/soalan-86.pdf', type: 'government' },
  ynet: { name: 'Reuters via Ynet: Hezbollah pressure makes Lebanese school drop Anne Frank excerpts (Nov 2009)', url: 'https://www.ynetnews.com/articles/0,7340,L-3802781,00.html', type: 'news' },
  moad: { name: 'Museum of Australian Democracy: It\'s my right, isn\'t it? (resource with NAA references)', url: 'https://moad-web.s3.amazonaws.com/heracles-production/a83/4be/ca7/a834beca7b23f0a26b4f61567c172d36103e64686d05ed6a0619bb62dd03/Additional%20resources_It%27s%20My%20Right%2C%20Isn%27t%20It.pdf', type: 'museum' },
  toronto: { name: 'University of Toronto exhibit: An Endangered Brave New World (context)', url: 'https://spatial-humanities.library.utoronto.ca/exhibits/show/an-endangered-brave-new-world/context', type: 'museum' },
  naaCatcher: { name: 'National Archives of Australia exhibition (Google Arts & Culture): Lolita and other prohibited books', url: 'https://artsandculture.google.com/story/3wXRe6KPfhBeJQ', type: 'museum' },
  tulsa: { name: 'Edison Preparatory High School, Tulsa OK, 1960 (COPLAC digital archive)', url: 'https://burn.coplacdigital.org/usao/edison-preparatory-high-school-tulsa-ok-1960/', type: 'museum' },
  tulsaNews: { name: 'Senate panel begins probe of literature, 2 March 1961 (COPLAC primary source)', url: 'https://burn.coplacdigital.org/usao/primary-sources/senate-panel-begins-probe-of-literature-2-march-1961/', type: 'news' },
} satisfies Record<string, Src>
const need = (t: string) => `Source needed: ${t}`
const PATCHES: Patch[] = [
  // ── Marx ──
  { book: 63, where: "country_code='DE' and year_started=1933", srcs: [S.ushmm], patch: {
    description: 'In the book burnings of May 1933 the works of Marx and Engels, the Manifesto among them, were destroyed by the Nazi-backed German student union; Marx appears on the blacklists with all his works. This was a campaign and an author-level listing rather than a statute banning this title; the individual title entry on the later official lists was not seen.' } },
  { book: 63, where: "country_code='JP' and year_started=1929", srcs: [S.kubo, S.ndl], patch: {
    description: 'Japan banned the Manifesto edition by edition. A Home Ministry censorship register records an edition as banned on 29 December 1929 (the Ōtsuka transcription of the register; not re-read), the periodical that carried the first partial translation was prohibited in 1904, and the 1931 and 1932 editions are catalogued in the National Diet Library as banned Home Ministry specimens. Kubo (2017) says nearly all prewar editions were banned on publication.' } },
  { book: 63, where: "country_code='PT' and year_started=1974", patch: {
    description: 'Portugal\'s Estado Novo censors banned a Centelha edition of the Manifesto in 1974 (Brandão\'s list of banned Portuguese editions, 1933–74). The year refers to this edition and may be the year of publication or of the ban; the regime fell on 25 April 1974.' } },
  { book: 560, where: "country_code='ES' and year_started=1939", srcs: [S.rojas], patch: { year_started: 1968, action_type: 'restricted', confidence: 'reported',
    description: 'Under Franco\'s censorship the full two-volume edition of Das Kapital (EDAF) was approved in 1967, but in December 1968 two cheap abridged editions (a summary by Deville and another) were refused and seized under the 1940 law on the repression of Freemasonry and Communism (Rojas Claros, based on the censorship files in the Archivo General de la Administración). The earlier start year of 1939 given for this row has no source.' } },
  { book: 560, where: "country_code='PT' and year_started=1933", patch: { confidence: 'unverified',
    description: need('no source names Das Kapital in a Portuguese prohibition. The year 1933 is that of the decree introducing prior censorship of books (Decree 22 469), and Brandão\'s list of banned Portuguese editions does not contain it.') } },
  { book: 560, where: "country_code='KR' and year_started=1948", srcs: [S.revsoc], patch: { confidence: 'reported',
    description: 'Marxist literature was suppressed in South Korea under the National Security Act (enacted 1948). A publisher, Tae-gyung Kim, was jailed in 1987 for publishing a translation of volume 1 of Das Kapital; the first complete legal Korean translation appeared in 1989–90. The 1948 start is the year of the Act, not of a title-specific order.' } },
  // ── Cold-War literature ──
  { book: 86, where: "country_code='SU' and year_started=1974", srcs: [S.blum, S.diletant], patch: { confidence: 'verified', actor: 'Glavlit (order no. 10, 14 February 1974)',
    description: 'On 14 February 1974 Glavlit order no. 10 (secret, 10-ДСП) ordered the withdrawal from libraries and the book trade of editions of Solzhenitsyn\'s works, the novella among them; the Kalinin regional culture administration passed it on in order no. 452 of 14 March 1974. Blum also lists a separate author-wide Glavlit order of 28 January 1974. Some libraries had withdrawn the book informally since the late 1960s (a recollection). A Central Committee note of 31 December 1988 returned the author\'s works.' } },
  { book: 85, where: "country_code='SU'", srcs: [S.blum, S.chr373, S.chr383], patch: { year_started: 1974, confidence: 'reported',
    description: 'The manuscript archive was seized in 1973; the book appeared in Paris in December 1973. In January–February 1974 Glavlit ordered the seizure of foreign editions of Solzhenitsyn\'s works (the order does not name this title). In 1975 Soviet courts tried people under Article 70 in multi-charge cases that included circulating the book (Mukhametshin in Moscow, August; Kovalyov in Lithuania, December), according to the Chronicle of Current Events. Chapters were first published in Novyi Mir from August 1989.' } },
  { book: 85, where: "country_code='PL'", patch: { confidence: 'unverified',
    description: need('a Polish ban on The Gulag Archipelago is reported on Wikipedia, but no Polish source, censorship decision or date has been found.') } },
  { book: 88, where: "country_code='SU'", srcs: [S.neva], patch: { year_started: null, year_ended: 1988, confidence: 'unverified',
    description: 'Not published in the Soviet Union until 1988 (Neva, nos. 7–8). Source needed: no Soviet ban order or date has been found; the year 1941 given earlier is the year of the English publication.' } },
  { book: 88, where: "country_code='HU'", srcs: [S.hlo], patch: { year_started: null, action_type: 'restricted', confidence: 'unverified',
    description: 'Described as an informal taboo in Kádár-era Hungary rather than a formal ban; no official publication appeared. Source needed: no decree or year has been found for the 1957 date given earlier.' } },
  { book: 56, where: "country_code='SU' and year_started=1957", srcs: [S.blum, S.upi], patch: { year_ended: 1988, confidence: 'reported',
    description: 'Pasternak\'s novel was rejected by Novyi Mir in 1956 and published abroad in 1957, after which a campaign was run against it; foreign copies went to special collections and a Leningrad Glavlit statement of June 1978 says it was not for distribution. No formal 1957 banning order has been found. Novyi Mir began serialising it in January 1988.' } },
  { book: 47, where: "country_code='US' and year_started=1852", patch: { confidence: 'unverified',
    description: need('the novel is reported as banned in the Southern states from 1852, but only Wikipedia says so. The best-documented case is Samuel Green in Maryland, 1857.') } },
  { book: 760, where: "country_code='MY' and year_started=2006", srcs: [S.my86], patch: {
    description: 'On 21 December 2006 the Malaysian Home Ministry prohibited the Indonesian translation of On the Origin of Species (Asal-usul Spesies, by F. Susilohardo and Basuku Hernowo) under the Printing Presses and Publications Act 1984. In a parliamentary reply of 19 June 2014 the ministry stated it had never issued a prohibition order against Darwin\'s original work.' } },
  { book: 760, where: "country_code='GR'", patch: { confidence: 'unverified' } },
  { book: 760, where: "country_code='YU'", patch: { confidence: 'unverified' } },
  { book: 760, where: "country_code='DE' and year_started=1933", patch: { confidence: 'unverified' } },
  { book: 27, where: "country_code='LB'", srcs: [S.ynet], patch: { action_type: 'restricted',
    description: 'In November 2009 a private English-language school in Beirut dropped diary excerpts from a textbook after pressure from Hezbollah supporters. No Lebanese state ban on the book has been found.' } },
  { book: 27, where: "country_code='MY'", patch: { confidence: 'unverified' } },
  // ── Brave New World / Catcher ──
  { book: 14, where: "country_code='AU'", srcs: [S.naaCatcher, S.moad], patch: { year_started: 1956, year_ended: 1957, actor: 'Customs Department (Literature Censorship Section)',
    description: 'The Australian Customs Department added The Catcher in the Rye to its list of prohibited imports on 21 August 1956. A copy given to the Parliamentary Library was removed in 1957, and in October 1957 the Literature Censorship Board recommended release (National Archives of Australia file B13, 1957/10559). The day of release is not known.' } },
  { book: 12, where: "country_code='AU'", srcs: [S.toronto, S.moad], patch: { actor: 'Minister for Customs (Customs Act 1901, s. 52(c))',
    description: 'Australia prohibited the import of Brave New World as obscene under the Customs Act 1901: exhibits date it to 1932, though the National Archives file (D596, 1933/1671) and a memorandum of 18 January 1933 on seizing copies already in circulation suggest the decision was formalised in January 1933. It was still prohibited in a 1937 file (A425, 1937/9526). When it was lifted is unclear (a release in 1937 is reported but not confirmed).' } },
  { book: 12, where: "country_code='CA'", patch: { confidence: 'unverified' } },
  { book: 12, where: "country_code='AR'", patch: { confidence: 'unverified' } },
]
type Item = { book: number; cc: string; scope: string; year: number; yearEnded: number | null; action: 'banned' | 'restricted' | 'challenged'; status: 'historical' | 'active'; reason: string; conf: string; actor?: string; institution?: string; region?: string; desc: string; srcs: Src[] }
const ITEMS: Item[] = [
  { book: 63, cc: 'ES', scope: 'government', year: 1968, yearEnded: 1975, action: 'banned', status: 'historical', reason: 'political', conf: 'verified', actor: 'Ministry of Information and Tourism (censorship); Tribunal de Orden Público',
    desc: 'Franco\'s censors refused to authorise editions of the Manifesto: one submitted in December 1968 was judged to be a prohibited political programme, and an annotated edition submitted in July 1974 was recommended for refusal (the publisher withdrew it). A later edition was denounced to the Tribunal de Orden Público in May 1975 and the case dismissed, and a Grijalbo edition of June 1975 was tolerated. A 1976 comic adaptation was seized (a separate work).',
    srcs: [S.rojas] },
  { book: 63, cc: 'IN', scope: 'government', year: 1936, yearEnded: null, action: 'banned', status: 'historical', reason: 'political', conf: 'reported', actor: 'United Provinces government; Allahabad High Court',
    desc: 'In British India the government of the United Provinces declared copies of the Communist Manifesto (and translations) forfeited under sections 124A and 153A of the Indian Penal Code, and the Allahabad High Court upheld the forfeiture shortly before 22 June 1936, according to the Under-Secretary of State in the House of Commons. The judgment and the dates of the orders were not seen; communist literature was also covered by a Sea Customs Act import notification from 1927–32.',
    srcs: [S.hansard36] },
  { book: 63, cc: 'JP', scope: 'government', year: 1904, yearEnded: null, action: 'banned', status: 'historical', reason: 'political', conf: 'reported', actor: 'Home Ministry (press law)',
    desc: 'The issue of the weekly Heimin Shimbun of 13 November 1904 carrying the first Japanese translation of the Manifesto (partial, by Sakai Toshihiko and Kōtoku Shūsui) was prohibited and its publishers were fined for disturbing public order. This concerns a periodical issue, not a standalone edition.',
    srcs: [S.kubo, S.aozora] },
  { book: 47, cc: 'US', scope: 'government', year: 1857, yearEnded: null, action: 'banned', status: 'historical', reason: 'political', conf: 'verified', actor: 'Maryland (Act of 1841, ch. 272); Dorchester County court', region: 'Maryland',
    desc: 'On 4 April 1857 Samuel Green, a free Black minister in Dorchester County, Maryland, was arrested; he was acquitted on the charges over a letter, pictures and railroad schedules but convicted for possessing a copy of Uncle Tom\'s Cabin under the 1841 act against circulating abolitionist material, and on 14 May 1857 sentenced to ten years in the penitentiary. He received a conditional pardon in March 1862. The pardon ended his sentence; it did not repeal the law.',
    srcs: [S.msa, S.pardon] },
  { book: 14, cc: 'US', scope: 'school', year: 1960, yearEnded: null, action: 'challenged', status: 'historical', reason: 'language', conf: 'reported', institution: 'Edison Preparatory High School, Tulsa', region: 'Oklahoma',
    desc: 'In 1960 the book was removed from a teacher\'s English class at Edison Preparatory High School in Tulsa, Oklahoma, after a complaint, and the case was reported in the press in March 1961. No school-board record has been found, and the outcome for the book is unclear.',
    srcs: [S.tulsa, S.tulsaNews] },
]
async function main() {
  console.log(`\n── round 3 classics ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  const pg = newPgClient(); await pg.connect()
  try {
    const backups: unknown[] = []; const targets: { id: number; p: Patch }[] = []
    for (const p of PATCHES) {
      const rs = (await pg.query(`select * from bans where book_id=$1 and ${p.where}`, [p.book])).rows
      if (rs.length !== 1) throw new Error(`patch book ${p.book} '${p.where}' matched ${rs.length} rows`)
      backups.push(rs[0]); targets.push({ id: rs[0].id, p })
      console.log(`  #${rs[0].id} b${p.book} ${rs[0].country_code}: ` + Object.entries(p.patch).filter(([k, v]) => rs[0][k] !== v).map(([k, v]) => k === 'description' ? 'description rewritten' : `${k}: ${JSON.stringify(rs[0][k])} → ${JSON.stringify(v)}`).join('; '))
    }
    for (const it of ITEMS) {
      const sc = (await pg.query(`select id from scopes where slug=$1`, [it.scope])).rows[0]?.id
      const ex = (await pg.query(`select id from bans where book_id=$1 and country_code=$2 and year_started=$3 and scope_id=$4`, [it.book, it.cc, it.year, sc])).rows[0]
      console.log(`  ${ex ? 'EXISTS #' + ex.id : 'ADD'} b${it.book} ${it.cc} ${it.year}${it.yearEnded ? '–' + it.yearEnded : ''} ${it.action}`)
    }
    if (!APPLY) return
    await fs.writeFile('data/classics-round3-backup-2026-12-15.json', JSON.stringify(backups, null, 1))
    const addSrc = async (banId: number, s: Src) => {
      const sid = (await pg.query(`insert into ban_sources (source_name,source_url,source_type,verification_status,accessed_at) values ($1,$2,$3,'unverified',now()) on conflict (source_url) do update set accessed_at=now() returning id`, [s.name, s.url, s.type])).rows[0].id
      await pg.query(`insert into ban_source_links (ban_id,source_id) values ($1,$2) on conflict do nothing`, [banId, sid])
    }
    await pg.query('BEGIN')
    try {
      for (const { id, p } of targets) {
        const keys = Object.keys(p.patch)
        await pg.query(`update bans set ${keys.map((k, i) => `${k}=$${i + 2}`).join(',')} where id=$1`, [id, ...keys.map(k => p.patch[k])])
        for (const s of p.srcs ?? []) await addSrc(id, s)
      }
      await pg.query('COMMIT')
    } catch (e) { await pg.query('ROLLBACK'); throw e }
    const touched = new Set<number>(PATCHES.map(p => p.book))
    for (const it of ITEMS) {
      touched.add(it.book)
      const sc = (await pg.query(`select id from scopes where slug=$1`, [it.scope])).rows[0].id
      const ex = (await pg.query(`select id from bans where book_id=$1 and country_code=$2 and year_started=$3 and scope_id=$4`, [it.book, it.cc, it.year, sc])).rows[0]
      if (ex) continue
      const r = await commitNewBanForBook({ book_id: it.book, country_code: it.cc, scope_slug: it.scope, action_type: 'banned', ban_status: it.status,
        year: it.year, reason_slug: it.reason, description_ban: it.desc, source_url: it.srcs[0].url, source_name: it.srcs[0].name, source_type: it.srcs[0].type }, pg)
      for (const s of it.srcs.slice(1)) await addSrc(r.ban_id, s)
      await pg.query(`update bans set action_type=$2, year_ended=$3, confidence=$4, actor=coalesce($5, actor), institution=coalesce($6, institution), region=coalesce($7, region) where id=$1`,
        [r.ban_id, it.action, it.yearEnded, it.conf, it.actor ?? null, it.institution ?? null, it.region ?? null])
      console.log(`     → ban #${r.ban_id}`)
    }
    try { await pg.query('select refresh_all_materialized_views()'); console.log('MVs refreshed') } catch (e) { console.log('MV skip', (e as Error).message) }
    const slugs = (await pg.query(`select slug from books where id = any($1)`, [[...touched]])).rows.map(r => `/books/${r.slug}`)
    await bustPaths(slugs)
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
