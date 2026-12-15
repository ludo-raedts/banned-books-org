#!/usr/bin/env tsx
/** 2026-12-15 round 4: Ulysses, Animal Farm, Lord of the Flies, Fahrenheit 451, Catcher, Zhivago, Origin (US 1925).
 *  Basis: data/classics-verification-r2-{ulysses,afl,catcher-zhivago}-2026-12-15.md + own tracing of the Wikipedia
 *  attributions behind the Animal Farm rows. Same doctrine as round 3: nothing deleted, wording corrected where a source
 *  contradicts it, 'unverified' + 'Source needed' where nothing was found. Backup first, patches in one transaction.
 *    pnpm tsx --env-file=.env.local scripts/_round4_classics_bans_2026_12_15.ts [--apply] */
import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { commitNewBanForBook } from '../src/lib/imports/review-commit'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply()
type Src = { name: string; url: string; type: string }
type Patch = { book: number; where: string; patch: Record<string, unknown>; srcs?: Src[]; opt?: boolean }
const S = {
  ichr: { name: 'Irish Centre for Human Rights: Banned and Censored Books (cited by Wikipedia, List of books banned by governments)', url: 'http://www.nuigalway.ie/human_rights/documents/banned_and_censored_books.docx', type: 'reference' },
  ala: { name: 'ALA: Banned & Challenged Classics (frequently challenged books)', url: 'https://www.ala.org/bbooks/frequentlychallengedbooks/top10', type: 'reference' },
  tes: { name: 'Tes: Animal Farm out of bounds for pupils (UAE, 2002)', url: 'https://www.tes.com/news/animal-farm-out-bounds-pupils', type: 'news' },
  rfa: { name: 'RFA Vietnamese, 15 Mar 2013: Chuyện súc vật và chuyện kiểm duyệt (Animal Farm published in Vietnam, rumoured recall)', url: 'https://www.rfa.org/vietnamese/in_depth/animl-farm-n-censo-03152013064431.html', type: 'news' },
  bbcvn: { name: 'BBC Vietnamese, Feb 2017: Orwell in Vietnam (Animal Farm 2013 edition out of stock)', url: 'https://www.bbc.com/vietnamese/vietnam-38928186', type: 'news' },
  atlantic: { name: 'The Atlantic, 13 Jan 2019: Why 1984 and Animal Farm aren\'t banned in China', url: 'https://www.theatlantic.com/ideas/archive/2019/01/why-1984-and-animal-farm-arent-banned-china/580156/', type: 'news' },
  strak: { name: 'iStrakonice.cz, 25 Feb 2017: George Orwell and the parable of Animal Farm (Czech publication history)', url: 'https://www.istrakonice.cz/web/george-orwell-a-podobenstvi-jeho-knihy-farma-zvirat-se-strakonicemi/', type: 'news' },
  karp: { name: 'Masha Karp, Animal Farm: a Czech discovery (Orwell Society)', url: 'https://orwellsociety.com/animal-farm-a-czech-discovery/', type: 'reference' },
  uil: { name: 'Ukrainian Institute London: George Orwell and the Ukrainian refugees', url: 'https://uil.org.uk/george-orwell-and-the-ukrainian-refugees-the-untold-story-of-animal-farm/', type: 'reference' },
  kornik: { name: 'Polish Academy of Sciences Kórnik Library: Animal Farm underground edition [1979]', url: 'https://platforma.bk.pan.pl/pl/search_results/1052094', type: 'reference' },
  csl: { name: 'Canadian School Libraries Journal: Censors are targeting schools: hardly new', url: 'https://journal.canadianschoollibraries.ca/censors-are-targeting-schools-hardly-new-but-deeply-troubling/', type: 'reference' },
  irvine: { name: 'Seattle Times / LA Times, 1995: Irvine students given blacked-out Fahrenheit 451 copies (1992)', url: 'https://www.latimes.com/archives/la-xpm-1995-10-01-me-52172-story.html', type: 'news' },
  edweek: { name: 'Education Week, 20 May 1987: Federal suit challenges bannings policy in Florida district', url: 'https://www.edweek.org/education/federal-suit-challenges-bannings-policy-in-florida-district/1987/05', type: 'news' },
  irexam: { name: 'Irish Examiner: banned books in Ireland (Catcher in the Rye, 1951)', url: 'https://www.irishexaminer.com/lifestyle/arid-20280653.html', type: 'news' },
  coplac: { name: 'Edison Preparatory High School, Tulsa OK, 1960 (COPLAC digital archive)', url: 'https://burn.coplacdigital.org/usao/edison-preparatory-high-school-tulsa-ok-1960/', type: 'museum' },
  lat89: { name: 'Los Angeles Times, 12 Sep 1989: Boron school board removes Catcher in the Rye from reading list', url: 'https://www.latimes.com/archives/la-xpm-1989-09-12-me-2089-story.html', type: 'news' },
  lat88: { name: 'Los Angeles Times, 29 Oct 1988: Banned Books Week list (Napoleon, ND 1987)', url: 'https://www.latimes.com/archives/la-xpm-1988-10-29-li-278-story.html', type: 'news' },
  issrep: { name: 'Issaquah Reporter: The long watch (Issaquah history; Catcher reading-list removal 1978)', url: 'https://www.issaquahreporter.com/news/the-long-watch-issaquahs-role-in-cold-war-defense/', type: 'news' },
  bmnews: { name: 'Black Mountain News, 26 Feb 1981 (Buncombe County challenge), DigitalNC', url: 'https://newspapers.digitalnc.org/lccn/sn96086030/1981-02-26/ed-1/seq-1/ocr', type: 'news' },
  rgali: { name: 'RGALI f.379 op.3: Pasternak papers, 1957 letters to Feltrinelli and Gallimard and publisher contract termination', url: 'https://www.rgali.ru/storage-unit?fundId=9740&opisId=11850&systemId=306801', type: 'reference' },
  rgani: { name: 'RGANI f.5 op.36 d.37: Central Committee memorandum of 16 Jan 1957 on Doctor Zhivago', url: 'https://doc20vek.ru/node/598', type: 'reference' },
  blum: { name: 'A. V. Blum, Запрещенные книги русских писателей и литературоведов 1917–1991, online edition (P)', url: 'https://opentextnn.ru/censorship/russia-after-1917/library-after-1917/research/bljum-a-v/zapreshhennye-knigi-russkih-pisatelej-i-literaturovedov-1917-1991/', type: 'reference' },
  upi: { name: 'UPI, 12 Jan 1988: Doctor Zhivago finally published in Russia', url: 'https://www.upi.com/Archives/1988/01/12/Doctor-Zhivago-finally-published-in-Russia/1989568962000/', type: 'news' },
  irishtimes: { name: 'The Irish Times, 16 Jun 2026: Indecent Ulysses: the British ban and how it was lifted', url: 'https://www.irishtimes.com/culture/books/2026/06/16/indecent-ulysses-the-british-ban-and-how-it-was-lifted/', type: 'news' },
  moore: { name: 'Nicole Moore, Ulysses in Australia (JASAL)', url: 'https://openjournals.library.sydney.edu.au/JASAL/article/download/9661/9549', type: 'academic' },
  molloy: { name: 'Kevin Molloy, A note on State Library Victoria\'s first edition copy of Ulysses, La Trobe Journal 107', url: 'https://www.slv.vic.gov.au/sites/default/files/8.%20SLV_LaTrobeJournal_No107_KEVIN%20MOLLOY%20A%20note%20on%20State%20Library%20Victoria%E2%80%99s%20first%20edition%20copy%20of%20James%20Joyce%E2%80%99s%20Ulysses.pdf', type: 'academic' },
  woolsey: { name: 'United States v. One Book Called Ulysses (S.D.N.Y., 6 Dec 1933); 72 F.2d 705 (2d Cir. 1934)', url: 'https://law.justia.com/cases/federal/appellate-courts/F2/72/705/1549734/', type: 'government' },
} satisfies Record<string, Src>
const need = (t: string) => `Source needed: ${t}`
const PATCHES: Patch[] = [
  // ── Animal Farm (8): the rows trace back to Wikipedia attributions that do not contain these claims ──
  { book: 8, where: "country_code='SU' and year_started=1945", srcs: [S.ichr, S.ala], patch: { confidence: 'reported',
    description: 'Reported as banned in the Soviet Union (and other communist states) after publication; no order has been found and the year is the year of the book\'s publication. A first Soviet printing is recorded for 1988 (Rodnik, Riga). At the 1977 Moscow International Book Fair the book was reportedly kept off display (ALA).' } },
  { book: 8, where: "country_code='VN' and year_started=1945", srcs: [S.rfa, S.bbcvn], patch: { year_started: 2013, action_type: 'restricted', confidence: 'reported',
    description: 'Animal Farm was published in Vietnam in 2013 (Nhã Nam with the Writers\' Association publishing house, 2,000 copies) and soon after rumours spread of a recall, a reprint ban and disciplinary action; Radio Free Asia could not confirm the recall, and by 2017 the book was out of stock and described as heavily censored (BBC Vietnamese). The earlier year of 1945 had no source.' } },
  { book: 8, where: "country_code='CN' and year_started=1949", srcs: [S.atlantic], patch: { year_started: 2018, action_type: 'restricted', confidence: 'reported',
    description: 'In 2018 Chinese authorities censored online posts mentioning Animal Farm, but the book itself remained on sale in mainland China (The Atlantic, 2019). No earlier ban has been found; the year 1949 given before had no source.' } },
  { book: 8, where: "country_code='CU'", patch: { confidence: 'unverified', description: need('added from a general Wikipedia attribution that does not state a Cuban ban; nothing found in the December 2026 check.') } },
  { book: 8, where: "country_code='MY'", patch: { confidence: 'unverified', description: need('added from a general Wikipedia attribution that does not state a Malaysian ban; no gazette entry found in the December 2026 check.') } },
  { book: 8, where: "country_code='PL'", srcs: [S.kornik], patch: {
    description: 'Possession of Animal Farm was a punishable offence in communist Poland, and underground editions circulated, among them a Warsaw printing of 1979 (Kórnik Library catalogue). The start year of 1948 and the date of a formal release (reported as 1988) have no source.' } },
  { book: 8, where: "country_code='AE'", srcs: [S.tes, S.ala], patch: {
    description: 'In 2002 the UAE Ministry of Education and Youth barred Animal Farm from private schools (126 titles reviewed), saying it contained material contrary to Islamic and Arab values; it stayed on sale in shops (The Guardian, 14 Feb 2002; Tes). The ban is reported to be no longer enforced.' } },
  { book: 8, where: "country_code='US' and year_started=1987", opt: true, srcs: [S.ala], patch: { year_ended: 1987 } },
  // ── Lord of the Flies (23) ──
  { book: 23, where: "country_code='AU' and year_started=1980", patch: { confidence: 'unverified', description: need('no education-department, customs or school record for an Australian ban in 1980 was found in the December 2026 check.') } },
  { book: 23, where: "country_code='US' and year_started=1974", opt: true, srcs: [S.ala], patch: { action_type: 'challenged' } },
  { book: 23, where: "country_code='US' and year_started=1981", opt: true, srcs: [S.ala], patch: { action_type: 'challenged' } },
  // ── Fahrenheit 451 (24) ──
  { book: 24, where: "country_code='US' and year_started=1992", srcs: [S.irvine], patch: { action_type: 'restricted',
    description: 'In 1992 students at Venado Middle School in Irvine, California, received copies of Fahrenheit 451 in which a teacher had blacked out words; the copies were later discontinued. This was expurgation of the school copies, not removal of the book.' } },
  // ── Catcher in the Rye (14) ──
  { book: 14, where: "country_code='US' and year_started=1961", patch: { confidence: 'unverified',
    description: need('this row repeats the Tulsa 1960 case (Wikipedia only). The teacher resigned in 1960 when officials gave her no backing; she was not fired.') } },
  { book: 14, where: "country_code='US' and year_started=1960", srcs: [S.coplac], patch: {
    description: 'In spring 1960 parents at Edison Preparatory High School in Tulsa, Oklahoma, objected to the book; it was taken out of teacher Beatrice Levin\'s class and she resigned after officials declined to back her. The case was reported to a US Senate committee in March 1961. No school-board record has been found.' } },
  { book: 14, where: "country_code='IE' and year_started=1951", srcs: [S.irexam], patch: {
    description: 'The Irish Censorship of Publications Board prohibited The Catcher in the Rye in 1951 (Irish Examiner; October per Wikipedia, citing the Irish Times of 25 Aug 1967, which was not read). No Board order has been located and the end of the prohibition is not documented.' } },
  // ── Doctor Zhivago (56) ──
  { book: 56, where: "country_code='SU' and year_started=1957", srcs: [S.rgani, S.rgali, S.blum, S.upi], patch: {
    description: 'Novyi Mir rejected the novel in 1956 and it was published abroad in 1957. A Central Committee memorandum of 16 January 1957 planned to retrieve the manuscript in Italy; the publisher cancelled Pasternak\'s domestic contract in December 1957, and letters in his name demanding that Feltrinelli and Gallimard stop work are held in the archive. Foreign copies went into special collections, and a Leningrad Glavlit statement of June 1978 said it was not for distribution. No formal Glavlit order has been found. Serialisation in Novyi Mir began in January 1988.' } },
  // ── Ulysses (52) ──
  { book: 52, where: "country_code='GB' and year_started=1918", srcs: [S.irishtimes], patch: { year_started: 1923,
    description: 'Britain barred imports of Ulysses within a year of its 1922 publication: a Home Office legal adviser noted on 10 January 1923 that a copy printed abroad had been detained by customs. The ban ended in November 1936, after the Bodley Head edition was published (the warrant against the book was cancelled on 12 November 1936).' } },
  { book: 52, where: "country_code='US' and year_started=1922", srcs: [S.woolsey], patch: { year_ended: 1933,
    description: 'In the latter part of 1922 New York customs seized about 500 copies of the Paris edition. The import bar ended when Judge Woolsey ruled on 6 December 1933 that the book was not obscene (United States v. One Book Called Ulysses).' } },
  { book: 52, where: "country_code='US' and year_started=1921 and country_code='US'", opt: true, patch: {
    description: 'In February 1921 the Little Review editors Margaret Anderson and Jane Heap were convicted in New York for publishing episodes of Ulysses after a complaint by John Sumner of the Society for the Suppression of Vice, and fined $50 each; earlier instalments had already been seized by the Post Office in 1919–20.' } },
  { book: 52, where: "country_code='JP' and year_started=1934", patch: { confidence: 'reported',
    description: 'Japan prohibited the second volume of the first Japanese translation of Ulysses in 1934 as offending public morals (Home Ministry catalogue, as cited by Japanese sources; the exact date has not been confirmed).' } },
  { book: 52, where: "country_code='DE' and year_started=1933", patch: { confidence: 'unverified', description: need('Joyce appears only as a bare author name in lists derived from the 1938 Nazi list; no source names Ulysses.') } },
  // ── Origin of Species (760) ──
  { book: 760, where: "country_code='US' and year_started=1925", srcs: [], patch: { action_type: 'restricted',
    description: 'In 1925 Tennessee prosecuted John Scopes under the Butler Act for teaching evolution in a public school. The law restricted teaching, not the sale or possession of Darwin\'s book.' } },
]
type Item = { book: number; cc: string; scope: string; year: number; yearEnded: number | null; action: 'banned' | 'restricted' | 'challenged'; status: 'historical' | 'active'; reason: string; conf: string; actor?: string; institution?: string; region?: string; desc: string; srcs: Src[] }
const ITEMS: Item[] = [
  { book: 8, cc: 'CS', scope: 'government', year: 1948, yearEnded: null, action: 'banned', status: 'historical', reason: 'political', conf: 'reported', actor: 'Communist government of Czechoslovakia',
    desc: 'A Czech translation appeared in Prague in 1946, but after the communist takeover of 1948 Animal Farm was prohibited in Czechoslovakia; it reached readers through samizdat (a typescript edition in 1976) and an exile edition in Cologne (1981), and was published openly only after 1989. No censorship order naming the book has been found.', srcs: [S.strak, S.karp] },
  { book: 8, cc: 'DE', scope: 'government', year: 1947, yearEnded: null, action: 'restricted', status: 'historical', reason: 'political', conf: 'reported', actor: 'US military authorities in occupied Germany', region: 'Munich',
    desc: 'A Ukrainian-language edition of Animal Farm printed in Munich in 1947 for refugees was reportedly stopped by US soldiers, who handed copies to Soviet repatriation officials (retrospective accounts; no order or seizure record has been found). The case concerns one edition, not the book in Germany.', srcs: [S.uil] },
  { book: 23, cc: 'CA', scope: 'school', year: 1988, yearEnded: null, action: 'challenged', status: 'historical', reason: 'racial', conf: 'reported', institution: 'Toronto Board of Education', region: 'Ontario',
    desc: 'In 1988 the Toronto Board of Education\'s Race Relations Committee recommended withdrawing Lord of the Flies from the curriculum over its portrayal of race; the book was retained and teachers were alerted to the concerns.', srcs: [S.ala, S.csl] },
  { book: 24, cc: 'US', scope: 'school', year: 1987, yearEnded: null, action: 'banned', status: 'historical', reason: 'other', conf: 'reported', institution: 'Bay County School District', region: 'Florida',
    desc: 'In 1987 the Bay County superintendent placed Fahrenheit 451 and dozens of other titles in a category barred from ordinary classroom instruction; parents sued in federal court (Education Week, May 1987).', srcs: [S.edweek] },
  { book: 8, cc: 'US', scope: 'school', year: 1987, yearEnded: 1987, action: 'banned', status: 'historical', reason: 'political', conf: 'reported', institution: 'Bay County School District', region: 'Florida',
    desc: 'In 1987 the Bay County superintendent banned Animal Farm at middle and high school level; the board reinstated it after parents sued over the unconstitutional policy (ALA).', srcs: [S.ala] },
  { book: 14, cc: 'US', scope: 'school', year: 1989, yearEnded: null, action: 'restricted', status: 'historical', reason: 'language', conf: 'verified', institution: 'Boron High School (Muroc Joint Unified School District)', region: 'California',
    desc: 'In August 1989 the Muroc Joint Unified School District board voted 4–1 to remove The Catcher in the Rye from the Boron High School reading list after parent complaints; library copies were kept.', srcs: [S.lat89] },
  { book: 14, cc: 'US', scope: 'school', year: 1987, yearEnded: null, action: 'restricted', status: 'historical', reason: 'language', conf: 'reported', institution: 'Napoleon High School', region: 'North Dakota',
    desc: 'In 1987 the novel was removed from the required sophomore English reading list at Napoleon High School after complaints from local parents (reported in the Banned Books Week list quoted by the Los Angeles Times).', srcs: [S.lat88] },
  { book: 14, cc: 'US', scope: 'school', year: 1978, yearEnded: null, action: 'restricted', status: 'historical', reason: 'language', conf: 'reported', institution: 'Issaquah School District', region: 'Washington',
    desc: 'In 1978 the Issaquah School District removed The Catcher in the Rye from an optional high-school reading list after a controversy; a board vote and a later recall of board members, sometimes reported, have not been confirmed.', srcs: [S.ala, S.issrep] },
  { book: 14, cc: 'US', scope: 'school', year: 1981, yearEnded: null, action: 'challenged', status: 'historical', reason: 'language', conf: 'reported', institution: 'Buncombe County Schools', region: 'North Carolina',
    desc: 'In February 1981 parents in the Buncombe County school district challenged The Catcher in the Rye; the county board of education was to decide within two months and the outcome is not known.', srcs: [S.bmnews] },
  { book: 52, cc: 'AU', scope: 'customs', year: 1941, yearEnded: 1953, action: 'restricted', status: 'historical', reason: 'obscenity', conf: 'reported', actor: 'Minister for Customs (Customs Act 1901, s. 52(c)); Attorney-General H. V. Evatt',
    desc: 'In September 1941 the Minister for Customs, Eric Harrison, banned Ulysses as blasphemous and obscene after twenty years of free circulation. Attorney-General Evatt soon lifted the proclamation, but the book stayed restricted to universities, libraries and serious students until 1953.', srcs: [S.moore, S.molloy] },
  { book: 52, cc: 'AU', scope: 'customs', year: 1929, yearEnded: 1937, action: 'banned', status: 'historical', reason: 'obscenity', conf: 'reported', actor: 'Customs (prohibited import); Literary Censorship Board',
    desc: 'Ulysses was reported as a prohibited import in Australia from 1929 until the Literary Censorship Board lifted the ban in 1937; secondary sources only, the original list has not been seen.', srcs: [S.molloy, S.moore] },
]
async function main() {
  console.log(`\n── round 4 classics ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  const pg = newPgClient(); await pg.connect()
  try {
    const backups: unknown[] = []; const targets: { id: number; p: Patch }[] = []
    for (const p of PATCHES) {
      const rs = (await pg.query(`select * from bans where book_id=$1 and ${p.where}`, [p.book])).rows
      if (rs.length === 0 && p.opt) { console.log(`  (skip, no row) b${p.book} ${p.where}`); continue }
      if (rs.length !== 1) throw new Error(`patch book ${p.book} '${p.where}' matched ${rs.length} rows`)
      backups.push(rs[0]); targets.push({ id: rs[0].id, p })
      console.log(`  #${rs[0].id} b${p.book} ${rs[0].country_code}: ` + Object.entries(p.patch).filter(([k, v]) => rs[0][k] !== v).map(([k, v]) => k === 'description' ? 'description' : `${k}: ${JSON.stringify(rs[0][k])} → ${JSON.stringify(v)}`).join('; '))
    }
    for (const it of ITEMS) {
      const sc = (await pg.query(`select id from scopes where slug=$1`, [it.scope])).rows[0]?.id
      const ex = (await pg.query(`select id from bans where book_id=$1 and country_code=$2 and year_started=$3 and scope_id=$4 and coalesce(institution,'')=$5`, [it.book, it.cc, it.year, sc, it.institution ?? ''])).rows[0]
      console.log(`  ${ex ? 'EXISTS #' + ex.id : 'ADD'} b${it.book} ${it.cc} ${it.year}${it.yearEnded ? '–' + it.yearEnded : ''} ${it.action}`)
    }
    if (!APPLY) return
    await fs.writeFile('data/classics-round4-backup-2026-12-15.json', JSON.stringify(backups, null, 1))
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
      const ex = (await pg.query(`select id from bans where book_id=$1 and country_code=$2 and year_started=$3 and scope_id=$4 and coalesce(institution,'')=$5`, [it.book, it.cc, it.year, sc, it.institution ?? ''])).rows[0]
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
