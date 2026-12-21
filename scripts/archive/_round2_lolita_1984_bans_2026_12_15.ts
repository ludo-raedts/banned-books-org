#!/usr/bin/env tsx
/** 2026-12-15 round 2: ban rows for Lolita (51) and 1984 (4) after the ChatGPT + second-LLM research was checked by
 *  verification agents (data/lolita-verification-2026-12-15.md, data/1984-verification-2026-12-15.md).
 *  Patches (backup first, one transaction) + 3 new bans. Held back on purpose: Elizabeth CO (1984 was on the district's 'sensitive'
 *  list but is not shown to be among the 19 removed titles), Czechoslovakia (no start year), Cuba (Rialta page unread),
 *  Austria/Canada/Burma (single unadorned sentences), Lolita USSR details (LA Times / Washington Post not opened).
 *    pnpm tsx --env-file=.env.local scripts/_round2_lolita_1984_bans_2026_12_15.ts [--apply] */
import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { commitNewBanForBook } from '../src/lib/imports/review-commit'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply()
type Src = { name: string; url: string; type: string }
type Patch = { book: number; where: string; args: unknown[]; patch: Record<string, unknown>; srcs?: Src[] }
const CONTACT: Src = { name: 'Contact (Cape Town), 7 Mar 1959, "Censors\' Choice" column, p. 13', url: 'https://sahistory.org.za/sites/default/files/archive-files4/Ctv2n559.pdf', type: 'news' }
const THESIS: Src = { name: 'Brevis, Taboo Topics in Fiction (MEd thesis, University of the Western Cape, 2014)', url: 'https://files.core.ac.uk/download/58914932.pdf', type: 'academic' }
const UN: Src = { name: 'UN General Assembly A/78/327 (Special Rapporteur on Belarus, 25 Aug 2023), para. 44', url: 'https://digitallibrary.un.org/nanna/record/4023133/files/A_78_327-EN.pdf', type: 'government' }
const HANSARD: Src = { name: 'Hansard, House of Commons, 16 Dec 1958: Obscene Publications', url: 'https://api.parliament.uk/historic-hansard/commons/1958/dec/16/obscene-publications', type: 'government' }
const SCROLL: Src = { name: 'Scroll.in: When Jawaharlal Nehru read Lolita to decide whether an obscene book should be allowed in India', url: 'https://scroll.in/article/1024765/when-jawaharlal-nehru-read-lolita-to-decide-whether-an-obscene-book-should-be-allowed-in-india', type: 'news' }
const LC: Src = { name: 'Loison-Charles, Nabokov et la censure, Miranda 15 (2017), from the Gallimard archives', url: 'https://journals.openedition.org/miranda/11223', type: 'academic' }
const VAZQUEZ: Src = { name: 'Micaela Vázquez: La huella de la censura franquista en la primera traducción española de 1984', url: 'https://vasoscomunicantes.ace-traductores.org/2020/05/29/la-huella-de-la-censura-franquista-la-primera-traduccion-espanola-de-1984-micaela-vazquez/', type: 'academic' }
const PATCHES: Patch[] = [
  { book: 51, where: 'id=1809', args: [], srcs: [CONTACT, THESIS], patch: { year_started: 1959, year_ended: 1982, confidence: 'reported', actor: 'Publications Board / Directorate of Publications',
    description: 'A contemporary list of books banned in South Africa in 1939–59 (Contact, 7 March 1959) names both volumes of Lolita, so the ban dates from 1959 at the latest; the start year is a lower bound and the authority is not named. A 2014 thesis reports a Publications Board finding of 15 November 1962 (its statutory attribution is unreliable) and, on the strength of a 1989 official letter, that a review committee found the book not undesirable in Government Gazette no. 8458, notice 2559, of 26 November 1982; distribution was afterwards reportedly limited to adults. The thesis gives conflicting days for the 1982 decision.' } },
  { book: 51, where: 'id=1041', args: [], patch: {
    description: 'After Editorial Sur published the Spanish translation in mid-1959, the city of Buenos Aires declared it immoral under its municipal law of 1882 (no. 1260) and decree 115 of 1958, ordered the edition seized and in July 1959 banned its sale and circulation; copies were seized and some destroyed. One source cites the measure as municipal resolution 7718/1959; a scholarly article read in full does not give a number. A prosecutor brought a criminal complaint against the publisher, printers and translator, and on 27 December 1963 the Supreme Court confirmed the municipal decision (Fallos 257:275). When the ban ended is not established.' } },
  { book: 51, where: 'country_code=\'BE\' and year_started=1960 and scope_id=4', args: [], patch: { actor: 'Royal decrees on the proposal of the Minister of the Interior',
    description: 'Belgian authorities banned the sale, display, import and distribution of Lolita by royal decree on 15 February 1960 (on the Interior Minister\'s proposal) and lifted the ban by a second decree on 28 March 1960, after a supplementary inquiry; the revoking decree is quoted from the Moniteur belge. Publisher Maurice Girodias had written an open letter to the Interior Minister on 11 March 1960. The legal basis (probably the 1936 law on foreign publications) and the Moniteur issue dates were not matched to these decrees.' } },
  { book: 51, where: 'id=59', args: [], srcs: [HANSARD], patch: {
    description: 'From late 1955 the Home Office had Customs seize copies of the Olympia Press edition entering Britain, and in 1958 the Attorney-General warned the publisher Weidenfeld & Nicolson that publication would be prosecuted (publisher Nigel Nicolson spoke of the threat in the Commons on 16 December 1958). No British edition appeared until after the Obscene Publications Act of 1959, when the Director of Public Prosecutions decided on 5 November 1959 not to prosecute. In the same debate an MP asserted that Lolita had been the subject of two successful Bow Street prosecutions in 1956; no record of such prosecutions has been found.' } },
  { book: 4, where: 'id=62222', args: [], srcs: [UN], patch: { confidence: 'verified', actor: 'Belarusian authorities (issuer not identified)',
    description: 'A UN Special Rapporteur reported in 2023 that 1984 had been "de facto banned since 2021" in Belarus without any court decision declaring it extremist material. In May 2022 bookshops were ordered to withdraw all editions from sale by 19 May; the publisher was detained on 16 May and about 200 copies were seized (Nasha Niva, relayed by Kyiv Post, Lit Hub and others). Some private shops reportedly kept selling it. The issuing body and the order itself have not been seen, and it has not been added to the extremist-materials list.' } },
  { book: 4, where: 'id=2', args: [], patch: { action_type: 'challenged',
    description: 'In 1981 a school board in Jackson County, Florida was asked to remove the novel as pro-communist and sexually explicit. ALA records this as a challenge; no removal or court ruling has been found.' } },
  { book: 4, where: 'id=1108', args: [], patch: {
    description: 'No legal Hungarian edition appeared until 1989 (Európa, translated by Szíjgyártó). In 1984 the publisher Európa tried to publish it and, according to its director, was discouraged by the authorities; a samizdat edition circulated, and a Hungarian-language edition appeared in 1986 in Novi Sad, Yugoslavia (Forum). No formal ban order has been found.' } },
  { book: 4, where: 'id=29424', args: [], patch: {
    description: 'In 2018 reports listed Orwell among the books banned by the Kuwaiti Ministry of Information, and one publisher\'s Kuwaiti edition was reported banned while another publisher\'s edition of the same title was allowed. The claim is contested: a Kuwaiti blogger reported finding both 1984 and Animal Farm on sale in English and Arabic. Year and current status are unclear.' } },
]
type Item = { book: number; cc: string; scope: string; year: number; yearEnded: number | null; action: 'banned' | 'restricted'; status: 'historical' | 'active'; actor?: string; reason: string; conf: string; desc: string; srcs: Src[] }
const ITEMS: Item[] = [
  { book: 51, cc: 'IN', scope: 'customs', year: 1959, yearEnded: 1959, action: 'restricted', status: 'historical', actor: 'Bombay Customs', reason: 'sexual', conf: 'reported',
    desc: 'On 6 April 1959 the Bombay Collector of Customs detained a consignment of Lolita imported by Jaico Publishing House. Prime Minister Nehru, who read the novel, advised against a ban, and by 10 June 1959 the copies were being released. A temporary customs detention, not a prohibition.',
    srcs: [SCROLL] },
  { book: 51, cc: 'DZ', scope: 'government', year: 1959, yearEnded: null, action: 'restricted', status: 'historical', reason: 'other', conf: 'reported',
    desc: 'On 22 July 1959 Gallimard was told that copies of Lolita had been seized in three bookshops in the Constantine region of French-ruled Algeria. The seizure date and the authority are not stated, and no wider ban is documented.',
    srcs: [LC] },
  { book: 4, cc: 'ES', scope: 'government', year: 1950, yearEnded: 1952, action: 'restricted', status: 'historical', actor: 'Francoist censorship (AGA file 3632)', reason: 'sexual', conf: 'reported',
    desc: 'In 1950 the Francoist censors refused the publisher Destino permission to publish 1984, finding no political objection but objecting to its sexual content. After Destino resubmitted the application and offered to cut the sexual passages, the translation was authorised with cuts (58 interventions were counted, about two thirds of them self-censorship) and appeared in 1952 in a much shortened version. A complete Spanish version came only in 1983. This is censorship by cuts, not a standing ban.',
    srcs: [VAZQUEZ] },
]
async function main() {
  console.log(`\n── round 2 Lolita + 1984 ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  const pg = newPgClient(); await pg.connect()
  try {
    const count = async (b: number) => (await pg.query(`select count(*)::int n from bans where book_id=$1`, [b])).rows[0].n
    console.log('before: Lolita', await count(51), '1984', await count(4))
    const backups: unknown[] = []; const targets: { id: number; p: Patch }[] = []
    for (const p of PATCHES) {
      const rs = (await pg.query(`select * from bans where book_id=$1 and ${p.where}`, [p.book, ...p.args])).rows
      if (rs.length !== 1) throw new Error(`patch '${p.where}' matched ${rs.length} rows`)
      backups.push(rs[0]); targets.push({ id: rs[0].id, p })
      console.log(`  ban ${rs[0].id} ${rs[0].country_code}: ` + Object.entries(p.patch).filter(([k, v]) => rs[0][k] !== v).map(([k, v]) => `${k}: ${JSON.stringify(rs[0][k])?.slice(0, 25)} → ${JSON.stringify(v).slice(0, 35)}`).join('; '))
    }
    for (const it of ITEMS) {
      const ex = (await pg.query(`select id from bans where book_id=$1 and country_code=$2 and year_started=$3`, [it.book, it.cc, it.year])).rows[0]
      console.log(`  ${ex ? 'EXISTS #' + ex.id : 'ADD'} book ${it.book} ${it.cc} ${it.year}${it.yearEnded ? '–' + it.yearEnded : ''} ${it.action}`)
    }
    if (!APPLY) return
    await fs.writeFile('data/lolita-1984-round2-backup-2026-12-15.json', JSON.stringify(backups, null, 1))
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
    for (const it of ITEMS) {
      const ex = (await pg.query(`select id from bans where book_id=$1 and country_code=$2 and year_started=$3`, [it.book, it.cc, it.year])).rows[0]
      if (ex) continue
      const r = await commitNewBanForBook({ book_id: it.book, country_code: it.cc, scope_slug: it.scope, action_type: 'banned', ban_status: it.status,
        year: it.year, reason_slug: it.reason, description_ban: it.desc, source_url: it.srcs[0].url, source_name: it.srcs[0].name, source_type: it.srcs[0].type }, pg)
      for (const s of it.srcs.slice(1)) await addSrc(r.ban_id, s)
      await pg.query(`update bans set action_type=$2, year_ended=$3, confidence=$4, actor=coalesce($5, actor) where id=$1`, [r.ban_id, it.action, it.yearEnded, it.conf, it.actor ?? null])
      console.log(`     → ban #${r.ban_id}`)
    }
    console.log('after: Lolita', await count(51), '1984', await count(4))
    try { await pg.query('select refresh_all_materialized_views()'); console.log('MVs refreshed') } catch (e) { console.log('MV skip', (e as Error).message) }
    await bustPaths(['/books/lolita', '/books/1984'])
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
