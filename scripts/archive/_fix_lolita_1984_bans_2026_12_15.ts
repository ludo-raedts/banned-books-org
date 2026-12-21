#!/usr/bin/env tsx
/** One-off 2026-12-15: corrections to existing ban rows on Lolita (book 51) and 1984 (book 4), from
 *  data/lolita-ban-research-2026-12-15.md and data/1984-ban-research-2026-12-15.md.
 *  Rule (as for Mein Kampf): missing evidence is not proof of falsity, so unsupported rows are downgraded to
 *  confidence='unverified' with a 'Source needed' note; only demonstrable misdescriptions are reworded.
 *  Backup first; all writes in ONE transaction. The duplicate Catawba row (19017) is folded into 13112.
 *    pnpm tsx --env-file=.env.local scripts/_fix_lolita_1984_bans_2026_12_15.ts [--apply] */
import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply()
type P = { id: number; book: number; patch: Record<string, unknown> }
const PATCHES: P[] = [
  // ── Lolita (51) ──
  { id: 58, book: 51, patch: { year_ended: 1959, actor: 'French Interior Minister (order under art. 14 of the 1881 press law)', confidence: 'verified',
    description: 'In December 1956 the French Interior Minister banned 25 titles published by Maurice Girodias\'s Olympia Press, Lolita among them, under the 1881 press law. The Paris administrative court annulled the ban on 14 January 1958, but the Conseil d\'État reversed that on 17 December 1958 and upheld it. After Girodias dropped his damages claim, the Minister lifted the ban on Lolita alone on 21 July 1959; the other 24 titles stayed banned. Gallimard\'s French translation appeared in April 1959.' } },
  { id: 59, book: 51, patch: { actor: 'Home Office / Customs; Attorney-General; Director of Public Prosecutions',
    description: 'From late 1955 the Home Office had Customs seize copies of the Olympia Press edition entering Britain, and in 1958 the Attorney-General warned the publisher Weidenfeld & Nicolson that publication would be prosecuted. No British edition appeared until after the Obscene Publications Act of 1959, when the Director of Public Prosecutions decided on 5 November 1959 not to prosecute. (An earlier version of this entry mentioned a 1956 Bow Street conviction of a bookseller; no source for that could be found.)' } },
  { id: 1039, book: 51, patch: { year_started: 1958, year_ended: 1965, actor: 'Commonwealth Customs (Customs Act 1901)',
    description: 'Lolita was prohibited from import under the Customs Act 1901 from 1958; the ban was reviewed in 1963 and was still in force in June 1964. It was reported lifted in 1965. Dates are from the National Archives of Australia and AustLit (read through search summaries): confirm against the original record before relying on the exact day.' } },
  { id: 1040, book: 51, patch: { year_started: 1959, year_ended: 1964, actor: 'Minister of Customs; Supreme Court',
    description: 'The Minister of Customs prohibited the import of Lolita in 1959 (some sources say 1960). The Supreme Court found it indecent in 1960, and the Court of Appeal upheld that in March 1961. On 11 August 1964 the Indecent Publications Tribunal ruled by majority that it was not indecent, which ended the prohibition. The 1959 start rests on secondary sources.' } },
  { id: 1041, book: 51, patch: { year_started: 1959, actor: 'Municipalidad de Buenos Aires',
    description: 'After Editorial Sur published the Spanish translation in mid-1959, the city of Buenos Aires declared it immoral, ordered the edition seized and in July 1959 banned its sale and circulation; copies were seized and some destroyed. A prosecutor brought a criminal complaint against the publisher, printers and translator, and on 27 December 1963 the Supreme Court confirmed the municipal decision. When the ban ended is not established.' } },
  { id: 1809, book: 51, patch: { year_started: 1974, year_ended: 1982, confidence: 'unverified',
    description: 'Reported as banned in South Africa under apartheid censorship from 1974 to 1982 (a single secondary source, the Serbian weekly Vreme). Source needed: no Government Gazette notice or Publications Board record has been found, and the earlier start year of 1955 given elsewhere has no source.' } },
  { id: 31485, book: 51, patch: { action_type: 'banned',
    description: 'In spring or summer 2023 the Canby School District in Oregon removed Lolita from all its school libraries, part of a removal of about 36 titles. The Oregon Library Association found the district had followed its own review policy only in part.' } },
  { id: 19832, book: 51, patch: { institution: 'Howard-Suamico School District' } },
  // ── 1984 (4) ──
  { id: 565, book: 4, patch: { action_type: 'restricted', year_started: 1985, year_ended: 1988, status: 'historical', confidence: 'reported',
    description: 'Not a ban in the usual sense. A Chinese translation ran in a periodical for internal circulation in 1979, the first book edition (1985, Guangzhou) was a restricted-circulation publication, and an open edition was issued by Huacheng in 1988; the novel has been on open sale in state bookshops since. In 2018 the search terms "1984" and "Animal Farm" were blocked on Chinese social media, but the book itself stayed on sale.' } },
  { id: 585, book: 4, patch: { year_ended: 1988,
    description: 'The novel could not be published in the Soviet Union in any language until 1988; a translation was printed in a few hundred numbered copies for senior officials in 1958, and people caught with samizdat copies risked prosecution under Article 70. The first legal Soviet printing was in 1988 (Kodry, Moldavian SSR) or 1989 (Golyshev translation). The start year 1950 has no source of its own.' } },
  { id: 971, book: 4, patch: { status: 'unclear', confidence: 'unverified',
    description: 'Source needed: reported as unavailable in Cuba for decades, but no formal ban order, list or start date (1959 is unsourced) has been found, and a Cuban edition was reportedly published around 2016 (to be verified).' } },
  { id: 1108, book: 4, patch: { action_type: 'restricted', year_ended: 1989,
    description: 'No legal Hungarian edition appeared until 1989 (Európa, translated by Szíjgyártó); until then it circulated in samizdat. No formal ban order has been found.' } },
  { id: 5884, book: 4, patch: { confidence: 'unverified',
    description: 'Source needed: a single list entry says the book could not obtain certification for publication in Vietnam; no further source or date has been found.' } },
  { id: 1822, book: 4, patch: { confidence: 'unverified',
    description: 'Source needed: reported as banned under Argentina\'s military junta (1976), but no decree, list or seizure record naming this book has been found.' } },
  { id: 29683, book: 4, patch: { year_ended: 1988,
    description: 'Blocked by the censors in communist Poland and circulated in samizdat and in the émigré edition (Instytut Literacki, Paris, 1953). The first official Polish edition appeared in 1988. No censorship-office decision naming the book has been found.' } },
  { id: 2, book: 4, patch: { action_type: 'restricted', status: 'historical',
    description: 'In 1981 a school district in Jackson County, Florida restricted high-school students\' access to the novel as pro-communist and sexually explicit. It is recorded as no longer banned. No court ruling or end date has been found.' } },
]
const DUP_KEEP = 13112, DUP_DROP = 19017   // Catawba County, Lolita 2023
async function main() {
  console.log(`\n── fix Lolita + 1984 ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  const pg = newPgClient(); await pg.connect()
  try {
    const count = async (b: number) => (await pg.query(`select count(*)::int n from bans where book_id=$1`, [b])).rows[0].n
    console.log('bans before: Lolita', await count(51), '1984', await count(4))
    const backups: unknown[] = []
    for (const p of PATCHES) {
      const r = (await pg.query(`select * from bans where id=$1 and book_id=$2`, [p.id, p.book])).rows[0]
      if (!r) throw new Error(`ban ${p.id} (book ${p.book}) drift`)
      backups.push(r)
      console.log(`  ban ${p.id} ${r.country_code}: ` + Object.entries(p.patch).filter(([k, v]) => r[k] !== v).map(([k, v]) => `${k}: ${JSON.stringify(r[k])?.slice(0, 30)} → ${JSON.stringify(v).slice(0, 40)}`).join('; '))
    }
    const keep = (await pg.query(`select * from bans where id=$1 and book_id=51`, [DUP_KEEP])).rows[0]
    const drop = (await pg.query(`select * from bans where id=$1 and book_id=51`, [DUP_DROP])).rows[0]
    if (!keep || !drop || keep.institution?.slice(0, 7) !== 'Catawba' || drop.year_started !== keep.year_started) throw new Error('Catawba duplicate drift')
    const dropSrc = (await pg.query(`select source_id from ban_source_links where ban_id=$1`, [DUP_DROP])).rows
    const dropReasons = (await pg.query(`select * from ban_reason_links where ban_id=$1`, [DUP_DROP])).rows
    backups.push({ droppedBan: drop, sourceLinks: dropSrc, reasonLinks: dropReasons })
    console.log(`  MERGE Catawba #${DUP_DROP} → #${DUP_KEEP}: moves ${dropSrc.length} source link(s), drops ${dropReasons.length} reason link(s)`)
    if (!APPLY) return
    await fs.writeFile('data/lolita-1984-ban-fixes-backup-2026-12-15.json', JSON.stringify(backups, null, 1))
    await pg.query('BEGIN')
    try {
      for (const p of PATCHES) {
        const keys = Object.keys(p.patch)
        await pg.query(`update bans set ${keys.map((k, i) => `${k}=$${i + 2}`).join(',')} where id=$1`, [p.id, ...keys.map(k => p.patch[k])])
      }
      for (const s of dropSrc) await pg.query(`insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing`, [DUP_KEEP, s.source_id])
      await pg.query(`delete from ban_source_links where ban_id=$1`, [DUP_DROP])
      await pg.query(`delete from ban_reason_links where ban_id=$1`, [DUP_DROP])
      await pg.query(`delete from bans where id=$1`, [DUP_DROP])
      await pg.query('COMMIT')
    } catch (e) { await pg.query('ROLLBACK'); throw e }
    console.log('bans after: Lolita', await count(51), '1984', await count(4))
    try { await pg.query('select refresh_all_materialized_views()'); console.log('MVs refreshed') } catch (e) { console.log('MV refresh skipped:', (e as Error).message) }
    await bustPaths(['/books/lolita', '/books/1984'])
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
