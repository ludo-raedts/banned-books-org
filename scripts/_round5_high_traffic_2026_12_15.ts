#!/usr/bin/env tsx
/** 2026-12-15 round 5: Satanic Verses (6), Da Vinci Code (11), Anarchist Cookbook (558), Handmaid's Tale (9).
 *  Basis: data/classics-verification-r3-{satanic-verses,dvc-anarchist,handmaids-tale}-2026-12-15.md.
 *  Doctrine as before: nothing deleted; wrong wording/years rewritten (old row in the backup); unverified + 'Source needed' where nothing found.
 *  Also publishes the four censorship histories (narrative_curated) and aligns description_ban.
 *    pnpm tsx --env-file=.env.local scripts/_round5_high_traffic_2026_12_15.ts [--apply] */
import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { commitNewBanForBook } from '../src/lib/imports/review-commit'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply()
type Src = { name: string; url: string; type: string }
type Patch = { id: number; book: number; patch: Record<string, unknown>; srcs?: Src[] }
const S = {
  kep13: { name: 'Jaksa Agung RI, Keputusan KEP-013/J.A/2/1989 (27 Feb 1989): Larangan beredarnya buku The Satanic Verses', url: 'https://jdih.kejaksaan.go.id/inventaris/berkas/berkas_3329.pdf', type: 'government' },
  kep21: { name: 'Jaksa Agung RI, Keputusan KEP-021/J.A/3/1989 (14 Mar 1989): same title', url: 'https://jdih.kejaksaan.go.id/inventaris/berkas/berkas_3412.pdf', type: 'government' },
  myList: { name: 'JAKIM: Senarai judul buku berunsur Islam yang diwartakan perintah larangan hingga 2013 (P.U.(A) 94, 30.03.1989)', url: 'https://www.islam.gov.my/images/garis-panduan/Senarai_Judul_Buku_Berunsur_Islam_Yang_Diwartakan_Perintah_Larangan_Hingga_2013.pdf', type: 'government' },
  bn: { name: 'Brunei, Undesirable Publications Act Cap. 25, schedule of prohibited publications (GN 328/89), 2010 revised edition', url: 'https://www.importlicensing.wto.org/sites/default/files/Undesirable_Publications_Act_1986_01.01.2010.pdf', type: 'government' },
  dhc: { name: 'Delhi High Court, W.P.(C) 4676/2019, order of 5 Nov 2024 (mirror)', url: 'https://www.concernedhistorians.org/content_files/file/le/828.pdf', type: 'court' },
  laros: { name: 'Ted Laros: Literature and Law in South Africa 1910-2010 (open access), pp. 182-184', url: 'https://www.eur.nl/en/esl/media/2021-01-literature-and-law-insouth-africa-1910-2010-open-access-ted-laros', type: 'reference' },
  wwrn: { name: 'The Age, 15 Jan 2002 (via WWRN): South Africa lifts ban on Satanic Verses', url: 'https://wwrn.org/articles/5590/', type: 'news' },
  sg: { name: 'Singapore MHA, ministerial statement on restricting hate speech, 2019, para 154', url: 'https://www.mha.gov.sg/media-room/newsroom/ministerial-statement-on-restricting-hate-speech-to-maintain-racial-and-religious-harmony-in-singapore-speech-by-mr-k-shanmugam-minister-for-home-affairs-and-minister-for-law/', type: 'government' },
  hw: { name: 'Helsinki Watch, Turkey report, Feb 1990', url: 'https://www.hrw.org/reports/pdfs/t/turkey/turkey.902/tky290.pdf', type: 'reference' },
  un: { name: 'UN special procedures communication AL IRN 16/2022, pp. 2-3', url: 'https://spcommreports.ohchr.org/TMResultsBase/DownLoadPublicCommunicationFile?gId=27526', type: 'reference' },
  time: { name: 'Time, 27 Feb 1989: Hunted by an angry faith', url: 'https://time.com/archive/6701961/hunted-by-an-angry-faith', type: 'news' },
  keHansard: { name: 'Kenya National Assembly Hansard, 11 June 1997 (list of prohibited publications)', url: 'https://hansardna.parliament.go.ke/server/api/core/bitstreams/d4d7b968-cf8f-4638-b809-67dbf9e684d0/content', type: 'government' },
  lbJaz: { name: 'Al Jazeera, 15 Sep 2004: Best-selling novel banned in Lebanon', url: 'https://www.aljazeera.com/news/2004/9/15/best-selling-novel-banned-in-lebanon', type: 'news' },
  irReu: { name: 'Reuters via OneIndia, 26 Jul 2006: Iran bans Da Vinci Code after Christians complain', url: 'https://www.oneindia.com/2006/07/26/iran-bans-da-vinci-code-after-christians-complain-1153905155.html', type: 'news' },
  irJaz: { name: 'Al Jazeera, 27 Jul 2006: Iranians rush to buy Da Vinci Code', url: 'https://www.aljazeera.com/news/2006/7/27/iranians-rush-to-buy-da-vinci-code', type: 'news' },
  egState: { name: 'US State Department, International Religious Freedom Report 2006: Egypt (copy)', url: 'https://jewishvirtuallibrary.org/egypt-religious-freedom-report-2006', type: 'government' },
  egYnet: { name: 'Ynet, 13 Jun 2006: Egypt culture minister on The Da Vinci Code', url: 'https://www.ynetnews.com/articles/1,7340,L-3262603,00.html', type: 'news' },
  joZawya: { name: 'Zawya, 2 Jun 2005: The Da Vinci Code book banned', url: 'https://www.zawya.com/en/business/the-da-vinci-code-book-banned-what-will-happen-to-the-movie-m74k25xu', type: 'news' },
  pkDawn: { name: 'Guardian, 5 Jun 2006: Pakistan bans the film The Da Vinci Code', url: 'https://www.theguardian.com/film/2006/jun/05/news1', type: 'news' },
  rediff: { name: 'Rediff/PTI, 8 Jul 2006: Madras High Court overturns Tamil Nadu film ban', url: 'https://www.rediff.com/news/report/tn/20060708.htm', type: 'news' },
  rc: { name: 'Refused-Classification.com: banned crime and violence publications (Australia)', url: 'https://www.refused-classification.com/censorship/publication/crime-violence/', type: 'reference' },
  nz: { name: 'NZ Classification Office: Books banned in Aotearoa (Sep 2025 list; IPT 94-115)', url: 'https://www.classificationoffice.govt.nz/media/documents/date_20250922_Books_banned_in_Aotearoa.pdf', type: 'government' },
  dico: { name: 'Le Dicopathe: Des livres dangereux, The Anarchist Cookbook (quotes the arrêté of 23 June 1971)', url: 'https://www.dicopathe.com/des-livres-dangereux-1ere-partie-the-anarchist-cookbook/', type: 'reference' },
  uk: { name: 'Independent Reviewer of Terrorism Legislation: The Terrorism Acts in 2021, para 7.20', url: 'https://www.gov.uk/government/publications/the-terrorism-acts-in-2021/the-terrorism-acts-in-2021-report-of-the-independent-reviewer-of-terrorism-legislation-accessible', type: 'government' },
  sharifi: { name: 'Sima Sharifi, Globe and Mail, 27 Apr 2018: How Atwood\'s The Handmaid\'s Tale resonates in Iran', url: 'https://www.theglobeandmail.com/opinion/article-how-atwoods-the-handmaids-tale-resonates-in-iran/', type: 'news' },
  upi: { name: 'UPI, 22 Mar 2006: School head pulls out book from curriculum (Judson ISD)', url: 'https://www.upi.com/Top_News/2006/03/22/School-head-pulls-out-book-from-curriculum/57351143050731/', type: 'news' },
  marshall: { name: 'Marshall University Libraries: banned books, The Handmaid\'s Tale', url: 'https://www.marshall.edu/library/bannedbooks/the-handmaids-tale/', type: 'reference' },
  tobs: { name: 'Toronto Observer, 8 Mar 2009: Fundraiser fetes Freedom to Read week', url: 'https://torontoobserver.ca/2009/03/08/fundraiser-fetes-freedom-to-read-week/', type: 'news' },
  ftr: { name: 'Freedom to Read (Canada): The Handmaid\'s Tale', url: 'https://www.freedomtoread.ca/challenged-works/the-handmaids-tale/', type: 'reference' },
}
const PATCHES: Patch[] = [
  // ── Satanic Verses (6)
  { id: 958, book: 6, patch: { year_started: 1989, confidence: 'verified', description: 'The Attorney General, Sukarton Marmosudjono, signed decree KEP-013/J.A/2/1989 on 27 February 1989 prohibiting the import and circulation of the novel throughout Indonesia and ordering holders to hand their copies to the prosecutor\'s office. A second decree with the same operative text, KEP-021/J.A/3/1989, followed on 14 March 1989. The official register still lists the first decree as in force.' }, srcs: [S.kep13, S.kep21] },
  { id: 26694, book: 6, patch: { confidence: 'verified', description: 'The Home Ministry gazetted a prohibition order, P.U.(A) 94 of 30 March 1989, against the Viking/Penguin edition under the Printing Presses and Publications Act 1984; the official register of prohibited Islamic-content titles still listed it in 2013.' }, srcs: [S.myList] },
  { id: 13076, book: 6, patch: { year_started: 1989, confidence: 'verified', description: 'Government Notice 328/89 under the Undesirable Publications Act (Cap. 25, s. 3) prohibits the import, sale and circulation of the Viking/Penguin edition; the notice is in the schedule of the 2010 revised law. The exact day is not printed in the schedule.' }, srcs: [S.bn] },
  { id: 955, book: 6, patch: { year_started: 1988, year_ended: 2024, status: 'unclear', confidence: 'reported', description: 'India barred import by a customs notification cited as No. 405/12/88-CUS-III of 5 October 1988 (the petitioner\'s description, as recited by the court). On 5 November 2024 the Delhi High Court recorded that no authority could produce the notification, presumed that it did not exist, and disposed of the petition; it did not quash or repeal anything. The book has since been on sale.' }, srcs: [S.dhc] },
  { id: 13073, book: 6, patch: { confidence: 'verified', description: 'A Publications Committee banned the novel in 1988 under the Publications Act 1974. In January 2002 the Film and Publication Board announced that it was no longer banned, after a library asked; the Board then restricted retail sale (see the 2002 row).' }, srcs: [S.laros, S.wwrn] },
  { id: 13077, book: 6, patch: { year_started: 1989, confidence: 'verified', description: 'In 2019 Singapore\'s Home Affairs Minister told Parliament "We banned Satanic Verses in 1989". No instrument or day has been found.' }, srcs: [S.sg] },
  { id: 29445, book: 6, patch: { year_started: 1989, confidence: 'reported', description: 'Helsinki Watch reported that Turkey\'s cabinet officially banned the novel in October 1989, without giving reasons, and that smugglers would be tried. It has never been legally published in Turkish.' }, srcs: [S.hw] },
  { id: 4, book: 6, patch: { year_started: null, confidence: 'unverified', description: 'Source needed: no Iranian ban instrument has been found. Ayatollah Khomeini\'s fatwa of 14 February 1989 called for the killing of the author and publishers; it was not a ban on the text.' }, srcs: [S.un] },
  { id: 956, book: 6, patch: { year_started: 1989, confidence: 'reported', description: 'Reported as banned after the 1989 fatwa (UN experts\' letter). In June 1997 a minister tabled a list of prohibited publications that included the book, but no Gazette notice banning it has been located.' }, srcs: [S.un, S.keHansard] },
  { id: 1056, book: 6, patch: { year_started: 1988, confidence: 'reported', description: 'Reported as banned by the end of 1988 (UN experts\' letter). No instrument or day has been found.' }, srcs: [S.un] },
  { id: 5046, book: 6, patch: { year_started: 1988, confidence: 'reported', description: 'Reported as banned by the end of 1988 (UN experts\' letter). No instrument or day has been found.' }, srcs: [S.un] },
  { id: 13072, book: 6, patch: { year_started: 1988, confidence: 'reported', description: 'Reported as banned by the end of 1988 (UN experts\' letter). No instrument or day has been found.' }, srcs: [S.un] },
  { id: 5048, book: 6, patch: { year_started: 1989, confidence: 'reported', description: 'Reported as banned after the 1989 fatwa (UN experts\' letter). No instrument or day has been found.' }, srcs: [S.un] },
  { id: 957, book: 6, patch: { year_started: 1989, confidence: 'reported', description: 'Reported as banned after the 1989 fatwa (UN experts\' letter). No instrument or day has been found.' }, srcs: [S.un] },
  { id: 13078, book: 6, patch: { year_started: 1989, confidence: 'reported', description: 'Reported as banned after the 1989 fatwa (UN experts\' letter). No instrument or day has been found.' }, srcs: [S.un] },
  { id: 1017, book: 6, patch: { year_started: 1988, confidence: 'reported', description: 'Reported by Time (27 February 1989) as having followed India in banning the book; no instrument, year or day has been found, so 1988 is approximate.' }, srcs: [S.time] },
  { id: 1055, book: 6, patch: { year_started: 1988, confidence: 'reported', description: 'Reported by Time (27 February 1989) as having followed India in banning the book; no instrument, year or day has been found, so 1988 is approximate.' }, srcs: [S.time] },
  { id: 1016, book: 6, patch: { year_started: 1988, confidence: 'reported', description: 'Reported by Time (27 February 1989) as having followed India in banning the book; no instrument, year or day has been found, so 1988 is approximate.' }, srcs: [S.time] },
  ...[[1136, 'Qatar'], [13075, 'Somalia'], [5041, 'Kuwait'], [29552, 'Jordan']].map(([id, n]) => ({ id: id as number, book: 6, patch: { confidence: 'unverified', description: `Source needed: no reliable source naming ${n} has been found; earlier exact dates came from a general list and are not supported.` } })),
  // ── Da Vinci Code (11)
  { id: 17, book: 11, patch: { confidence: 'reported', description: 'In September 2004 Lebanon\'s General Security had the novel taken off sale after the Catholic Information Centre told it the book harmed Christian beliefs; bookshops were told to remove the Arabic, English and French editions. It was an administrative decision, not a court order.' }, srcs: [S.lbJaz] },
  { id: 987, book: 11, patch: { year_started: 2006, confidence: 'reported', description: 'On 25–26 July 2006 the Ministry of Culture and Islamic Guidance, at the request of three Christian clerics, banned further printing of the Persian translation after eight editions; copies already on sale were not withdrawn.' }, srcs: [S.irReu, S.irJaz] },
  { id: 959, book: 11, patch: { year_started: 2005, confidence: 'reported', description: 'In 2005 Jordanian authorities confiscated copies from a local publisher, and the head of the Publications Department called the book harmful to Christianity (Zawya, 2 June 2005).' }, srcs: [S.joZawya] },
  { id: 13127, book: 11, patch: { confidence: 'unverified', description: 'Source needed: the 2006 Indian state bans (Nagaland and others) concerned the film; no state ban on the novel has been found.' }, srcs: [S.rediff] },
  { id: 1135, book: 11, patch: { confidence: 'unverified', description: 'Source needed: Pakistan\'s June 2006 ban concerned the film; no ban on the novel has been found.' }, srcs: [S.pkDawn] },
  ...[[1018, 'Russia'], [1134, 'Qatar'], [1019, 'Saudi Arabia']].map(([id, n]) => ({ id: id as number, book: 11, patch: { confidence: 'unverified', description: `Source needed: no state action against the novel in ${n} has been found; church or political calls for a ban and film actions are not book bans.` } })),
  // ── Anarchist Cookbook (558)
  { id: 572, book: 558, patch: { confidence: 'verified', description: 'The Classification Board refused classification to the 1971 paperback in May 1985; later editions were refused again in July 1990, August 2000 (diskette) and October 2016 under the National Classification Code, Publications table 1(c) (promoting or instructing in crime or violence).' }, srcs: [S.rc] },
  { id: 595, book: 558, patch: { confidence: 'verified', description: 'The Indecent Publications Tribunal classified it "Unconditionally Indecent" under reference IPT 94-115; the Classification Office still lists it among banned books (2025). The year follows the reference number; the decision date is not printed.' }, srcs: [S.nz] },
  { id: 28983, book: 558, patch: { year_started: 1971, confidence: 'reported', description: 'An arrêté of 23 June 1971 banned circulation, distribution and sale in France of the English-language Lyle Stuart edition and of any new edition in any language, by any publisher (quoted by Le Dicopathe). The Journal officiel entry, the legal basis and any later repeal have not been checked.' }, srcs: [S.dico] },
  { id: 13143, book: 558, patch: { confidence: 'unverified', description: 'Source needed: a Canadian customs restriction lifted in 2002 is mentioned only by a Wikipedia citation to an Edmonton Journal item (15 Dec 2002) that could not be opened; no customs record has been found.' } },
  { id: 573, book: 558, patch: { action_type: 'challenged', confidence: 'verified', description: 'Not a ban: the book is not a prohibited publication in the UK. It has been used as evidence in prosecutions under section 58 of the Terrorism Act 2000 (possessing information useful to terrorists), for example in 2021 (Independent Reviewer of Terrorism Legislation).' }, srcs: [S.uk] },
  // ── Handmaid's Tale (9)
  { id: 1141, book: 9, patch: { confidence: 'unverified', description: 'Source needed: no Iranian ban has been found. A Persian translation was published, and a Vancouver writer reports that it omitted a passage on female activists (Globe and Mail, 2018).' }, srcs: [S.sharifi] },
]
const DESC_BAN: Record<number, string> = {
  6: 'Banned or restricted from late 1988 in many Muslim-majority countries for passages read as blasphemous, among them India (import), Indonesia, Malaysia, Brunei, South Africa and Turkey; Iran\'s 1989 fatwa called for the author\'s killing, which is not a ban on the book.',
  11: 'Banned in Lebanon (2004), Egypt (2006) and Iran (2006, further printing barred) after Christian leaders complained about the thriller\'s account of Church history; Jordan confiscated copies in 2005.',
  558: 'Refused classification in Australia, listed as indecent in New Zealand and banned in France in 1971, because it contains instructions for making explosives and weapons; in the UK it has been used as evidence in terrorism possession prosecutions.',
  9: 'Challenged in US schools for sexual content, language and religious themes; most challenges end with the book retained, but removals have occurred in several districts since 2021.',
}
const CTX: Record<number, string> = {
6: `Salman Rushdie's novel *The Satanic Verses* (1988) angered many Muslims, who read passages as blasphemous. India barred its import soon after publication; a customs notification dated 5 October 1988 is cited in court, but in November 2024 the Delhi High Court recorded that officials could not produce it and presumed it did not exist. Indonesia's Attorney General signed a decree on 27 February 1989 prohibiting the book nationwide and ordering copies handed to prosecutors, and a second decree followed on 14 March. Malaysia gazetted a prohibition order on 30 March 1989, and Brunei lists the book among its prohibited publications. In South Africa a publications committee banned it in 1988; the Film and Publication Board announced in January 2002 that the ban was over, then restricted retail sale after complaints. Helsinki Watch reported that Turkey's cabinet banned it in October 1989, and Singapore's government has said it banned the book in 1989. A UN experts' letter lists further countries, including Bangladesh, Sri Lanka, Sudan, Kenya, Tanzania, Thailand and Venezuela. These are separate from the fatwa that Iran's Ayatollah Khomeini issued on 14 February 1989, which called for the killing of the author and publishers but was not a ban on the book, and from later attacks on translators and publishers.`,
11: `Dan Brown's 2003 thriller about a secret history of the Church has been restricted in a small number of countries, mostly after complaints from Christian leaders. In Lebanon, General Security had the book taken off sale in September 2004 after the Catholic Information Centre said it harmed Christian beliefs. Bookshops were told to remove the Arabic, English and French editions. In Jordan, authorities confiscated copies from a local publisher in 2005, and the head of the Publications Department called the book harmful to Christianity. In Egypt, the culture minister told parliament in June 2006 that copies would be confiscated, and the US State Department later reported that the Ministry of Culture's censorship department had banned the English and Arabic editions. In Iran, the Ministry of Culture ruled in July 2006 that the Persian translation could not be printed again, after three Christian clerics asked for this. Copies already in shops stayed on sale.

These actions concern the novel. The 2006 film was banned separately in Pakistan, Egypt and some Indian states; those film bans are not book bans. We have found no evidence of a state ban on the book in India, Russia or the Gulf states.`,
558: `The Anarchist Cookbook was written by William Powell in 1969 and published by Lyle Stuart in New York in 1971. It gives instructions for making explosives and weapons. It has been restricted in a few countries. In Australia, the Classification Board refused classification to the 1971 paperback in May 1985, and later editions were refused again in 1990, 2000 and October 2016. Such publications cannot legally be sold there. In New Zealand, the Indecent Publications Tribunal classified it "Unconditionally Indecent" under reference IPT 94-115, and it still appears on the Classification Office's list of banned books. In France, an order of the Interior Ministry dated 23 June 1971 banned the English edition and any new edition in any language, according to a French reference site; we could not yet check the Journal officiel entry or when the order ended.

In the United Kingdom the book is not banned. It has, however, been used as evidence in prosecutions under section 58 of the Terrorism Act 2000, which covers possessing information useful to terrorists. Those are criminal cases, not a book ban.

Powell converted to Anglicanism in 1976 and asked his publisher to stop printing the book. The publisher refused because it held the copyright. In 2013 he publicly called for it to go out of print.`,
9: `Margaret Atwood's The Handmaid's Tale (1985) has been challenged in schools and libraries, mostly in the United States, usually over sexual content, language, or religion. Most cases are single districts and many ended with the book staying. In March 2006 a Texas superintendent pulled it from an AP English course, and the school board overturned him the same month. In Toronto, a parent's 2008-09 complaint failed, and the school board kept it in Grades 11 and 12. In November 2021 a Kansas district paused checkout of 29 titles, including the novel, and reversed two days later. Removals that stood include Madison County, Virginia, which took it out of its high-school library in January 2023, and Hanover County, Virginia, which listed it among 75 books for removal in late 2023. In 2025 Alberta's school-library order led Edmonton Public Schools to list it for removal before the province paused the order. A separate graphic-novel edition has its own record of removals. In Iran a Persian translation was published, and a Vancouver writer reports it omitted a passage on female activists. Atwood and her publisher marked the controversy in 2022 with a fireproof copy, which sold for $130,000 to benefit PEN America.`,
}
const CTX_NOTE = 'hand-written from source-checked verification reports 2026-12-15 (data/classics-verification-r3-*.md); single-source and unverified claims removed or hedged; see report "Check by a human"'
const ITEMS = [
  { book: 6, cc: 'ZA', scope: 'government', year: 2002, yearEnded: null as number | null, action: 'restricted', status: 'active', reason: 'religious', conf: 'verified', actor: 'Film and Publication Board',
    desc: 'After lifting the 1988 ban in January 2002, the Film and Publication Board, following complaints from Muslim groups, barred commercial retail distribution of the novel except to university, college and legal-deposit libraries; personal possession and import stayed free.', srcs: [S.laros] },
  { book: 11, cc: 'EG', scope: 'government', year: 2006, yearEnded: null, action: 'banned', status: 'active', reason: 'religious', conf: 'verified', actor: 'Ministry of Culture, Department of Artistic Censorship',
    desc: 'In June 2006 the Ministry of Culture\'s censorship department banned the English and Arabic editions of the novel together with the film; the culture minister told parliament that copies would be confiscated (US State Department report; Ynet, 13 June 2006).', srcs: [S.egState, S.egYnet] },
  { book: 9, cc: 'US', scope: 'school', year: 2006, yearEnded: 2006, action: 'challenged', status: 'historical', reason: 'sexual', conf: 'verified', institution: 'Judson Independent School District', region: 'Texas',
    desc: 'In March 2006 the superintendent removed the novel from AP English after a parent complained; the school board overturned the decision the same month.', srcs: [S.upi, S.marshall] },
  { book: 9, cc: 'CA', scope: 'school', year: 2008, yearEnded: 2009, action: 'challenged', status: 'historical', reason: 'language', conf: 'verified', institution: 'Toronto District School Board (Lawrence Park Collegiate)', region: 'Ontario',
    desc: 'A parent complained in 2008 about the novel in a Grade 12 English class (profanity, anti-Christian overtones, sexual content); a review committee rejected the complaint in early 2009 and the novel stayed in Grades 11 and 12.', srcs: [S.tobs, S.ftr] },
]
async function main() {
  console.log(`\n── round 5 high-traffic books ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  const pg = newPgClient(); await pg.connect()
  try {
    const backups: unknown[] = []
    for (const p of PATCHES) {
      const rs = (await pg.query(`select * from bans where id=$1 and book_id=$2`, [p.id, p.book])).rows
      if (rs.length !== 1) throw new Error(`ban ${p.id} not in book ${p.book}`)
      backups.push(rs[0])
      console.log(`  #${p.id} b${p.book} ${rs[0].country_code}: ` + Object.entries(p.patch).filter(([k, v]) => rs[0][k] !== v && k !== 'description').map(([k, v]) => `${k}: ${JSON.stringify(rs[0][k])} → ${JSON.stringify(v)}`).join('; '))
    }
    const books = (await pg.query(`select id,slug,description_ban,description_ban_status,censorship_context,censorship_context_unsourced,censorship_context_status from books where id=any($1)`, [Object.keys(CTX).map(Number)])).rows
    for (const b of books) console.log(`  book ${b.id} ${b.slug} ctx ${b.censorship_context_status}/${(b.censorship_context ?? '').length} → ${CTX[b.id].split(/\s+/).length} words`)
    for (const it of ITEMS) {
      const sc = (await pg.query(`select id from scopes where slug=$1`, [it.scope])).rows[0].id
      const ex = (await pg.query(`select id from bans where book_id=$1 and country_code=$2 and year_started=$3 and scope_id=$4 and coalesce(institution,'')=$5`, [it.book, it.cc, it.year, sc, (it as any).institution ?? ''])).rows[0]
      console.log(`  ${ex ? 'EXISTS #' + ex.id : 'ADD'} b${it.book} ${it.cc} ${it.year} ${it.action}`)
    }
    if (!APPLY) return
    await fs.writeFile('data/classics-round5-backup-2026-12-15.json', JSON.stringify({ bans: backups, books }, null, 1))
    const addSrc = async (banId: number, s: Src) => {
      const sid = (await pg.query(`insert into ban_sources (source_name,source_url,source_type,verification_status,accessed_at) values ($1,$2,$3,'unverified',now()) on conflict (source_url) do update set accessed_at=now() returning id`, [s.name, s.url, s.type])).rows[0].id
      await pg.query(`insert into ban_source_links (ban_id,source_id) values ($1,$2) on conflict do nothing`, [banId, sid])
    }
    await pg.query('BEGIN')
    try {
      for (const p of PATCHES) {
        const keys = Object.keys(p.patch)
        await pg.query(`update bans set ${keys.map((k, i) => `${k}=$${i + 2}`).join(',')} where id=$1`, [p.id, ...keys.map(k => p.patch[k])])
        for (const s of p.srcs ?? []) await addSrc(p.id, s)
      }
      for (const b of books) await pg.query(`update books set description_ban=$2, description_ban_status='human_curated', censorship_context=$3, censorship_context_unsourced=coalesce(censorship_context_unsourced,$4), censorship_context_status='narrative_curated', censorship_context_checked_at=now(), censorship_context_check_note=$5 where id=$1`, [b.id, DESC_BAN[b.id], CTX[b.id], b.censorship_context, CTX_NOTE])
      await pg.query('COMMIT')
    } catch (e) { await pg.query('ROLLBACK'); throw e }
    for (const it of ITEMS) {
      const sc = (await pg.query(`select id from scopes where slug=$1`, [it.scope])).rows[0].id
      const ex = (await pg.query(`select id from bans where book_id=$1 and country_code=$2 and year_started=$3 and scope_id=$4 and coalesce(institution,'')=$5`, [it.book, it.cc, it.year, sc, (it as any).institution ?? ''])).rows[0]
      if (ex) continue
      const r = await commitNewBanForBook({ book_id: it.book, country_code: it.cc, scope_slug: it.scope, action_type: 'banned', ban_status: it.status, year: it.year, reason_slug: it.reason, description_ban: it.desc, source_url: it.srcs[0].url, source_name: it.srcs[0].name, source_type: it.srcs[0].type }, pg)
      for (const s of it.srcs.slice(1)) await addSrc(r.ban_id, s)
      await pg.query(`update bans set action_type=$2, year_ended=$3, confidence=$4, actor=coalesce($5, actor), institution=coalesce($6, institution), region=coalesce($7, region) where id=$1`, [r.ban_id, it.action, it.yearEnded, it.conf, (it as any).actor ?? null, (it as any).institution ?? null, (it as any).region ?? null])
      console.log(`     → ban #${r.ban_id}`)
    }
    try { await pg.query('select refresh_all_materialized_views()'); console.log('MVs refreshed') } catch (e) { console.log('MV skip', (e as Error).message) }
    await bustPaths(books.map(b => `/books/${b.slug}`))
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
