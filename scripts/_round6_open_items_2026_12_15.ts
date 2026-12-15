#!/usr/bin/env tsx
/** 2026-12-15 round 6: applies the closed 'check by a human' items (data/classics-verification-r3b-open-items-*.md).
 *  Ban-row patches (backup first, one transaction) + exact-text edits to the published censorship_context (aborts if a quoted sentence is missing).
 *    pnpm tsx --env-file=.env.local scripts/_round6_open_items_2026_12_15.ts [--apply] */
import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply()
type Src = { name: string; url: string; type: string }
type Patch = { book: number; where: string; patch: Record<string, unknown>; srcs?: Src[] }
const S = {
  rg: { name: 'Resmî Gazete No. 20297, 29 Sep 1989 (Council of Ministers decision 89/14479 of 24 Aug 1989)', url: 'https://www.resmigazete.gov.tr/arsiv/20297.pdf', type: 'government' },
  ak: { name: 'Ahsan & Kidwai (eds.), Sacrilege versus Civility: Muslim perspectives on The Satanic Verses affair (1991), chronology pp. 10-14', url: 'https://archive.org/details/sacrilege-versus-civility-muslim-perspectives-on-the-satanic-verses-affair-by-m.', type: 'reference' },
  rf: { name: 'Appignanesi & Maitland (eds.), The Rushdie File (1989), p. 28 (Sunday Times, 19 Feb 1989) and chronology', url: 'https://archive.org/details/rushdiefile0000unse', type: 'reference' },
  rs: { name: 'Rajya Sabha, written answer to starred question 33, 3 Nov 1988 (import ban on The Satanic Verses)', url: 'https://archive.org/details/rsdebate.nic.in.274250', type: 'government' },
  jt: { name: 'Jordan Times, 1989 volume (items on bans of The Satanic Verses)', url: 'https://archive.org/details/JordanTimes1989JordanEnglish', type: 'news' },
  a19: { name: 'Article 19: Information Freedom and Censorship, World Report 1991', url: 'https://archive.org/details/informationfreed0000unse', type: 'reference' },
  ifla: { name: 'IFLA/FAIFE World Report 2007: Lebanon', url: 'https://www.ifla.org/wp-content/uploads/2019/05/assets/faife/publications/ifla-world-report/75_ifla-faife_2007_cr_-_lebanon.pdf', type: 'reference' },
  nzg: { name: 'New Zealand Gazette, 15 Dec 1994, no. 135, p. 4431: Indecent Publications Tribunal Decision 115/94 (mirror)', url: 'https://gazette.howison.co.nz/nzg/1994/issue/135/page/4431', type: 'government' },
  ce: { name: 'Conseil d\'État, avis n° 380.902 of 10 Jan 2008 (art. 14 of the 1881 press law; abolished by decree 2004-1044 of 4 Oct 2004)', url: 'http://www.conseil-etat.fr/content/download/1068/3232/version/1/file/380902.pdf', type: 'government' },
  caus: { name: 'Australian Classification: The Anarchist Cookbook (decisions 10 May 1985, 17 Jul 1990, 16 Aug 2000, 31 Oct 2016)', url: 'https://www.classification.gov.au/titles/anarchist-cookbook-0', type: 'government' },
  hnn: { name: 'Margaret Atwood, "Go ahead and ban my book" (repost of The Atlantic, Feb 2023), History News Network', url: 'https://www.historynewsnetwork.org/article/margaret-atwood-go-ahead-and-ban-my-book', type: 'news' },
}
const D1988 = 'Reported (Sacrilege versus Civility chronology; The Rushdie File); no instrument has been found.'
const PATCHES: Patch[] = [
  { book: 6, where: 'id=29445', patch: { confidence: 'verified', description: 'Cabinet decision 89/14479 of 24 August 1989, under article 31 of Press Law 5680, prohibited bringing the novel into Turkey and distributing it; the first title on the list, published in Resmî Gazete No. 20297 on 29 September 1989. It has never been legally published in Turkish.' }, srcs: [S.rg] },
  { book: 6, where: 'id=13073', patch: { description: 'A Publications Committee banned the novel in November 1988 under the Publications Act 1974. In mid-January 2002 the Film and Publication Board lifted the ban after a Cape Town library asked; the Board then restricted retail sale (see the 2002 row).' } },
  { book: 6, where: 'id=13072', patch: { description: `Banned in Sudan in November 1988. ${D1988}` }, srcs: [S.ak, S.rf] },
  { book: 6, where: 'id=1056', patch: { description: `Banned in Bangladesh in November 1988. ${D1988}` }, srcs: [S.ak, S.rf] },
  { book: 6, where: 'id=5046', patch: { description: `Banned in Sri Lanka in December 1988. ${D1988}` }, srcs: [S.ak] },
  { book: 6, where: 'id=956', patch: { description: 'Reported banned in March 1989 (Sacrilege versus Civility; UN experts\' letter). In June 1997 a minister tabled a list of prohibited publications that included the book, but no Gazette notice banning it has been located.' }, srcs: [S.ak] },
  { book: 6, where: 'id=5048', patch: { description: `Banned in Thailand in March 1989. ${D1988}` }, srcs: [S.ak] },
  { book: 6, where: 'id=957', patch: { description: `Banned in Tanzania in March 1989. ${D1988}` }, srcs: [S.ak] },
  { book: 6, where: 'id=13078', patch: { description: 'A Venezuelan judge banned publication in June 1989 in a class action brought by the country\'s Islamic centre; possession was reportedly punishable by imprisonment. Reported; the court order itself has not been seen.' }, srcs: [S.ak, S.jt] },
  { book: 6, where: 'id=29552', patch: { year_started: 1988, confidence: 'reported', description: 'The Ministry of Information banned the novel by an order of November 1988 (Jordan Times, 1989); the order itself has not been seen.' }, srcs: [S.jt] },
  { book: 6, where: 'id=1136', patch: { year_started: 1988, confidence: 'reported', description: 'Reported by the Sunday Times (19 Feb 1989) among the countries that followed India within weeks; year approximate (late 1988 or early 1989); no instrument found.' }, srcs: [S.rf] },
  { book: 6, where: 'id=13075', patch: { year_started: 1988, confidence: 'reported', description: 'Reported by the Sunday Times (19 Feb 1989) among the countries that followed India within weeks; year approximate (late 1988 or early 1989); no instrument found.' }, srcs: [S.rf] },
  { book: 6, where: 'id=1055', patch: { description: 'Reported by the Sunday Times (19 Feb 1989) among the countries that followed India within weeks; a 1989 Jordan Times item has Benazir Bhutto saying "the previous government" banned it, so before December 1988, while Article 19 gives 8 February 1989: the date is unsettled. No instrument found.' }, srcs: [S.rf, S.jt, S.a19] },
  { book: 6, where: 'id=955', patch: { description: 'India barred import by an instruction of the Finance Ministry under a standing customs notification (No. 77 of 22 September 1956), as the Home Minister told the Rajya Sabha on 3 November 1988. A notification cited as No. 405/12/88-CUS-III of 5 October 1988 is the petitioner\'s description in court. On 5 November 2024 the Delhi High Court recorded that no authority could produce it, presumed that it did not exist, and disposed of the petition; it did not quash or repeal anything. The book has since been on sale.' }, srcs: [S.rs] },
  { book: 6, where: 'id=13077', patch: { description: 'In 2019 Singapore\'s Home Affairs Minister told Parliament "We banned Satanic Verses in 1989". A Straits Times front page of 15 March 1989 reports the ban; the instrument has not been read.' } },
  { book: 11, where: 'id=959', patch: { description: 'By mid-May 2005 Jordanian authorities had confiscated copies from a publishing house in Amman, and the head of the Publications Department called the book harmful to Christianity (Zawya, 2 June 2005; UPI citing al-Ghad).' } },
  { book: 11, where: 'id=17', patch: { description: 'In September 2004 Lebanon\'s General Security had the novel taken off sale after the Catholic Information Centre told it the book harmed Christian beliefs; bookshops were told to remove the Arabic, English and French editions. It was an administrative decision, not a court order. No lifting has been found, and in 2007 IFLA reported the book still unavailable.' }, srcs: [S.ifla] },
  { book: 558, where: 'id=572', patch: { description: 'The Classification Board refused classification to the 1971 paperback on 10 May 1985; later editions were refused again on 17 July 1990, 16 August 2000 (diskette) and 31 October 2016 under the National Classification Code, Publications table 1(c) (promoting or instructing in crime or violence).' }, srcs: [S.caus] },
  { book: 558, where: 'id=595', patch: { description: 'On 25 November 1994 the Indecent Publications Tribunal classified it "Unconditionally Indecent" (Decision 115/94, reference IPT 94-115; New Zealand Gazette, 15 December 1994); the Classification Office still lists it among banned books (2025).' }, srcs: [S.nzg] },
  { book: 558, where: 'id=28983', patch: { year_ended: 2004, status: 'historical', description: 'An arrêté of 23 June 1971 banned circulation, distribution and sale in France of the English-language Lyle Stuart edition and of any new edition in any language, by any publisher (quoted by Le Dicopathe). The legal basis was article 14 of the 1881 press law (as rewritten in 1939) on foreign publications, which France abolished by decree on 4 October 2004. The arrêté itself has not been read in the Journal officiel.' }, srcs: [S.ce] },
  { book: 558, where: 'id=13143', patch: { description: 'Source needed: no source shows a Canadian customs ban; a lifting in 2002 is mentioned only by a Wikipedia citation to an Edmonton Journal item (15 Dec 2002) that could not be opened.' } },
  { book: 9, where: 'id=1141', patch: { year_started: 2003, action_type: 'restricted', confidence: 'reported', description: 'Not a ban: a Persian translation by Soheil Sommi appeared in Tehran in 2003 and circulates freely, but a scholar who compared the texts reports that passages on women\'s activism were left out (Sharifi, thesis and Globe and Mail, 2018).' } },
  { book: 9, where: 'id=32259', patch: { description: 'On 12 January 2023 the Madison County school board voted to remove 21 titles, including this novel, from the high-school library; Atwood wrote about it in February 2023. A 2025 state survey still counted the removals.' }, srcs: [S.hnn] },
  { book: 9, where: 'id=19503', patch: { description: 'In November 2023 administrators ordered 75 titles, this novel among them, removed from Hanover County school libraries as sexually explicit, under a policy the board adopted in June 2023; removal was due by 22 December 2023. No board vote on the list has been found.' } },
  { book: 12, where: "country_code='IE'", patch: { confidence: 'reported', description: 'Ireland\'s Censorship of Publications Board prohibited the book; the prohibition order was published on 8 March 1932 and later revoked on appeal, in a year that has not been established (Adams, Banned in Ireland; Hepburn).' } },
]
const EDITS: Record<number, [string, string][]> = {
  6: [
    ["Helsinki Watch reported that Turkey's cabinet banned it in October 1989, and", "Turkey's cabinet decided on 24 August 1989 to bar the book from being brought in or distributed, and the order appeared in the official gazette on 29 September 1989."],
    ["and presumed it did not exist.", "and presumed it did not exist. Parliament had been told on 3 November 1988 that the Finance Ministry had instructed customs to bar its import under a standing 1956 customs notification."],
    ["In South Africa a publications committee banned it in 1988; the Film and Publication Board announced in January 2002 that the ban was over, then restricted retail sale after complaints.", "In South Africa a publications committee banned it in November 1988; the Film and Publication Board lifted the ban in mid-January 2002 after a request from a Cape Town library, then restricted retail sale after complaints."],
    ["A UN experts' letter lists further countries, including Bangladesh, Sri Lanka, Sudan, Kenya, Tanzania, Thailand and Venezuela.", "Contemporary chronologies and a later UN experts' letter report further bans: Bangladesh and Sudan in November 1988, Sri Lanka in December 1988, Kenya, Thailand and Tanzania in March 1989, and a court ban on publication in Venezuela in June 1989."],
  ],
  11: [
    ["Bookshops were told to remove the Arabic, English and French editions.", "Bookshops were told to remove the Arabic, English and French editions, and an international library survey reported in 2007 that the book was still unavailable."],
    ["confiscated copies from a local publisher in 2005,", "confiscated copies from a publishing house in May 2005,"],
    ["told parliament in June 2006 that copies would be confiscated, and the US State Department later reported that the Ministry of Culture's censorship department had banned the English and Arabic editions.", "told parliament on 13 June 2006 that copies would be confiscated, and the US State Department later reported that the Ministry of Culture's censorship department had banned the English and Arabic editions, which had been on sale since 2003. We found no report of copies actually being seized."],
  ],
  558: [
    ["in May 1985, and later editions were refused again in 1990, 2000 and October 2016.", "on 10 May 1985, and later editions were refused again in July 1990, August 2000 and October 2016."],
    ['classified it "Unconditionally Indecent"', 'classified it on 25 November 1994 as "Unconditionally Indecent"'],
    ["we could not yet check the Journal officiel entry or when the order ended.", "The order rested on a rule on foreign publications in the 1881 press law, which France abolished by decree on 4 October 2004 after its highest administrative court found it incompatible with free-expression law. We have not read the order itself in the Journal officiel."],
    ["Powell converted to Anglicanism in 1976 and asked his publisher to stop printing the book. The publisher refused because it held the copyright.", "In the mid-1970s Powell asked his publisher to stop printing the book; the publisher refused."],
  ],
  9: [
    ["and the school board overturned him the same month.", "and on 23 March the school board overruled him by five votes to two."],
    ["Madison County, Virginia, which took it out of its high-school library in January 2023, and Hanover County, Virginia, which listed it among 75 books for removal in late 2023.", "Madison County, Virginia, where the school board voted on 12 January 2023 to take it out of the high-school library with 20 other titles, and Hanover County, Virginia, where administrators ordered 75 titles, this one among them, out of school libraries in November 2023 under a policy the board adopted that June. A 2025 state survey still counted both counties' removals. Volusia County, Florida, also appears on the state's 2023-24 removal list."],
    ["In 2025 Alberta's school-library order led Edmonton Public Schools to list it for removal before the province paused the order.", "In 2025 Edmonton Public Schools put it on a list of more than 200 books to remove under a provincial order; the province then rewrote the order to cover only explicit images, and nothing shows the novel was taken off shelves. In Iowa, a 2023 state law reportedly led districts such as Council Bluffs to remove it in 2024; after two court injunctions the law took effect again in April 2026."],
    ["In Iran a Persian translation was published, and a Vancouver writer reports it omitted a passage on female activists.", "In Iran the novel appeared in a Persian translation in 2003 that, according to a scholar who compared the texts, left out passages on women's activism; it was not banned."],
  ],
  52: [
    ["In Australia it was reportedly banned from 1929 and freed in 1937; the Customs Minister banned it again in September 1941, and the resulting restriction was lifted in 1953.", "In Australia it was banned from 1929 and released in 1937; on 18 September 1941 the Customs Minister, Eric Harrison, banned it again after complaints that it was indecent, and the restriction is reported to have ended in 1953."],
    ["Ireland never formally banned it, though it stayed effectively unavailable for decades.", "Ireland's censorship board never banned it; a customs exclusion order kept it out until that order was withdrawn in 1932, and it stayed hard to buy for decades."],
  ],
  12: [
    ["Our database also records a ban in Ireland in 1932. No order, reason or end date has been found, so we give none.", "Ireland's Censorship of Publications Board banned it in 1932; the prohibition order was published on 8 March. The order was later lifted on appeal, in a year we have not established."],
  ],
  14: [
    ["Ireland's censorship system prohibited it in 1951.", "Ireland's censorship board prohibited it in the early 1950s (sources give 1951 or 1953)."],
  ],
  47: [
    ["He was released on a conditional pardon in March 1862, on condition that he leave the state.", "He was granted a conditional pardon on 6 March 1862, on condition that he leave the state, and was released in April 1862."],
    [" Our records also note a claim that the novel was banned across the Confederate states from 1852, but it rests on one general reference work and we have not confirmed it.", ""],
  ],
  27: [
    ["reversed the decision, and said a committee would review the book under the policy for instructional materials.", "reversed the decision: the superintendent said on 1 February 2010 that the book would stay in English classes, possibly at a different grade, and that a committee would review the reading lists."],
  ],
  24: [
    ["and Ballantine stopped printing it in 1978, according to the Library of America's textual note.", "and from 1973 to 1979 it was the only edition in print, until Bradbury objected and the original text was restored."],
  ],
}
async function main() {
  console.log(`\n── round 6 open items ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  const pg = newPgClient(); await pg.connect()
  try {
    const backups: unknown[] = []; const targets: { id: number; p: Patch }[] = []
    for (const p of PATCHES) {
      const rs = (await pg.query(`select * from bans where book_id=$1 and ${p.where}`, [p.book])).rows
      if (rs.length !== 1) throw new Error(`patch b${p.book} '${p.where}' matched ${rs.length}`)
      backups.push(rs[0]); targets.push({ id: rs[0].id, p })
      console.log(`  #${rs[0].id} b${p.book} ${rs[0].country_code}: ` + Object.entries(p.patch).filter(([k, v]) => rs[0][k] !== v && k !== 'description').map(([k, v]) => `${k}: ${JSON.stringify(rs[0][k])} → ${JSON.stringify(v)}`).join('; '))
    }
    const books = (await pg.query(`select id,slug,censorship_context from books where id=any($1)`, [Object.keys(EDITS).map(Number)])).rows
    const newCtx = new Map<number, string>(); let missing = 0
    for (const b of books) {
      let t: string = b.censorship_context
      for (const [o, n] of EDITS[b.id]) {
        if (!t.includes(o)) { console.log(`  MISSING in ${b.slug}: ${o.slice(0, 70)}…`); missing++; continue }
        t = t.replace(o, n)
      }
      newCtx.set(b.id, t); console.log(`  ctx ${b.slug}: ${b.censorship_context.split(/\s+/).length} → ${t.split(/\s+/).length} words`)
    }
    if (missing) throw new Error(`${missing} quoted sentence(s) not found, nothing written`)
    if (!APPLY) return
    await fs.writeFile('data/classics-round6-backup-2026-12-15.json', JSON.stringify({ bans: backups, contexts: books }, null, 1))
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
      for (const [id, t] of newCtx) await pg.query(`update books set censorship_context=$2, censorship_context_checked_at=now(), censorship_context_check_note=coalesce(censorship_context_check_note,'') || ' | round 6 (2026-12-15): open items closed, see data/classics-verification-r3b-*.md' where id=$1`, [id, t])
      await pg.query('COMMIT')
    } catch (e) { await pg.query('ROLLBACK'); throw e }
    try { await pg.query('select refresh_all_materialized_views()'); console.log('MVs refreshed') } catch (e) { console.log('MV skip', (e as Error).message) }
    const touched = new Set<number>([...PATCHES.map(p => p.book), ...newCtx.keys()])
    const slugs = (await pg.query(`select slug from books where id=any($1)`, [[...touched]])).rows.map(r => `/books/${r.slug}`)
    await bustPaths(slugs)
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
