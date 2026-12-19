/**
 * Palestine (PS) — Palestinian-authority book bans: corrections + 1 new title.
 *
 * Hand-curated from the primary-source research of 2026-12-19
 * (palestine-book-bans-primary-source-research-2026-12-19.md/.csv; copy in
 * data/source-research/). Scope: ONLY acts by Palestinian authorities (PA and
 * the Hamas de facto administration in Gaza). Israeli-military and British-
 * Mandate material in the same report is a separate jurisdiction/batch.
 *
 *  1. UPDATE the 5 existing PS bans: factual description (dates, territory,
 *     issuing authority, edition scope), bans.actor, year_ended where the
 *     source gives one (Speak, Bird: reversed 2007-03-10), extra sources.
 *  2. CREATE "Oslo II: Peace Without Land" (Said, Arabic, Cairo 1995) — the
 *     second of the two Arabic collections seized in 1996 (Irish Times names
 *     both). The existing "Peace and Its Discontents" ban is the other one
 *     (Arabic precursor "Gaza–Jericho: An American Peace"), so these are
 *     distinct works, not a duplicate.
 *  HELD (not imported, see the .md): Forbidden Pleasure (author unestablished,
 *  seizure disputed), Darb al-Sadeqin (isolated seizure/blocked launch, needs
 *  scope review).
 *
 *   npx tsx --env-file=.env.local scripts/import-palestine-authorities-2026-12.ts          # dry-run
 *   npx tsx --env-file=.env.local scripts/import-palestine-authorities-2026-12.ts --apply
 */
import type { Client } from 'pg'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { commitParsedRow } from '../src/lib/imports/review-commit'
import { isApply } from './lib/cli'

const APPLY = isApply()

interface Src { url: string; name: string; type: string }

const IRISH_TIMES: Src = { url: 'https://www.irishtimes.com/news/ban-reported-on-books-by-leading-intellectual-said-1.79371', name: 'The Irish Times (23 Aug 1996)', type: 'news' }
const HRW_1997: Src = { url: 'https://www.hrw.org/reports/1997/israel/Israel-06.htm', name: 'Human Rights Watch (1997)', type: 'human_rights_report' }
const ALJADID: Src = { url: 'https://aljadid.com/content/said%E2%80%99s-books-banned-palestine-compiled-and-edited', name: 'Al Jadid (Aug 1996)', type: 'media' }
const USDOS_1996: Src = { url: 'https://www.refworld.org/reference/annualreport/usdos/1997/39329', name: 'US State Department 1996 country report (Refworld)', type: 'government' }
const PCHR_2011: Src = { url: 'https://pchrgaza.org/ministry-of-interior-in-gaza-confiscates-copies-of-novels-claiming-their-violation-islamic-sharia/', name: 'PCHR (Ref 02/2011, 26 Jan 2011)', type: 'ngo' }
const MEZAN_2011: Src = { url: 'https://mezan.org/en/post/38755/Internal-Security-Apparatus-and-Police-in-Gaza-Confiscate-Novels-from-Bookshops-in-Gaza-City', name: 'Al Mezan (Jan 2011)', type: 'ngo' }
const PCHR_FREEDOM_2011: Src = { url: 'https://pchrgaza.org/wp-content/uploads/2024/09/freedom-2011.pdf#page=17', name: 'PCHR annual report on freedom of expression, 2011 (p. 17)', type: 'ngo' }
const HRW_2011: Src = { url: 'https://www.hrw.org/news/2011/03/07/gaza-lift-restrictions-books-newspapers', name: 'Human Rights Watch', type: 'ngo' }
const REUTERS_2007: Src = { url: 'https://www.oneindia.com/2007/03/07/hamas-school-ministry-bans-book-angering-some-1173248704.html', name: 'Reuters (7 Mar 2007)', type: 'news' }
const AP_2007: Src = { url: 'https://www.hnn.us/article/hamas-ban-on-folktales-reversed-but-not-before-150', name: 'AP via HNN (11 Mar 2007)', type: 'news' }
const PALINFO_2007: Src = { url: 'https://palinfo.com/news/2007/03/08/68339/', name: 'Palinfo (8 Mar 2007)', type: 'news' }
const DOOZ_2017: Src = { url: 'https://www.dooz.ps/p/89632', name: 'WAFA statement via Dooz (6 Feb 2017)', type: 'news' }
const PNN_2017: Src = { url: 'https://pnn.ps/news/197140', name: 'Ministry of Culture statement via PNN (16 Feb 2017)', type: 'news' }
const INDEX_2018: Src = { url: 'https://journals.sagepub.com/doi/full/10.1177/0306422018769582', name: 'Index on Censorship (9 Apr 2018)', type: 'academic' }

interface Update { ban_id: number; book_id: number; actor: string; year_ended?: number; description: string; sources: Src[] }

const UPDATES: Update[] = [
  {
    ban_id: 29784, book_id: 17015, actor: 'Palestinian Authority security services',
    description:
      "In August 1996 Palestinian security services confiscated two Arabic essay collections by Edward Said on the Oslo accords from bookshops in Ramallah (East Jerusalem reportedly too): 'Gaza–Jericho: An American Peace' (1994), the abbreviated Arabic precursor of this work, and 'Oslo II: Peace Without Land'. A legislator, Ziad Abu Amr, was reported to hold the order; the Palestinian justice minister and the Ministry of Information denied a ban, so the issuer is disputed and no order text has been found. The books had not been restored when Human Rights Watch reported in 1997. The seizure concerns the Arabic editions; it is not shown to cover other editions or other Said titles.",
    sources: [IRISH_TIMES, HRW_1997, ALJADID, USDOS_1996],
  },
  {
    ban_id: 29786, book_id: 728, actor: 'Palestinian Authority Ministry of Education', year_ended: 2007,
    description:
      "On 6 February 2007 the Palestinian Authority's Ministry of Education, then under the Hamas-led government, ordered the Arabic edition of this folktale collection removed from, and destroyed in, government-school libraries in both the West Bank and Gaza, over content described as sexually explicit (Reuters saw the written order). Minister Nasser al-Shaer reversed the order on 10 March 2007 after public protest; AP reported that around 1,500 copies had already been destroyed (not an audited figure). A school-library order only: the book stayed on sale in shops.",
    sources: [REUTERS_2007, AP_2007, PALINFO_2007],
  },
  {
    ban_id: 29783, book_id: 17014, actor: 'Hamas Interior Ministry (Gaza)',
    description:
      "On 23 January 2011 police of the Hamas-run Interior Ministry in Gaza (General Investigation Bureau) acted on a ministry confiscation order naming three novels, among them Chicago: copies of two titles were seized from two Gaza City bookshops and a third shop was ordered not to sell them; officers alleged violation of Islamic law. No court order. PCHR's December 2011 report said the titles still could not be sold; no later end date has been found.",
    sources: [PCHR_2011, MEZAN_2011, PCHR_FREEDOM_2011],
  },
  {
    ban_id: 29785, book_id: 861, actor: 'Hamas Interior Ministry (Gaza)',
    description:
      "On 23 January 2011 police of the Hamas-run Interior Ministry in Gaza (General Investigation Bureau) acted on a ministry confiscation order naming three novels, among them A Banquet for Seaweed: copies of two titles were seized from two Gaza City bookshops and a third shop was ordered not to sell them; officers alleged violation of Islamic law. No court order. PCHR's December 2011 report said the titles still could not be sold; no later end date has been found.",
    sources: [PCHR_2011, MEZAN_2011, PCHR_FREEDOM_2011],
  },
  {
    ban_id: 29782, book_id: 17013, actor: 'Palestinian Authority Attorney General',
    description:
      "On 6 February 2017 the Palestinian Authority's Attorney General ordered copies of the novel on sale in the West Bank seized and summoned the author and publisher, citing public morality (the statement names the Press and Publications Law, the Penal Code and child-protection legislation); the novel depicts sex and a gay character. On 16 February the Ministry of Culture described it as a precautionary seizure pending investigation, not a final confiscation, which would need a court decision. The author still described the book as banned in April 2018; no later status has been found.",
    sources: [DOOZ_2017, PNN_2017, INDEX_2018],
  },
]

async function linkSource(pg: Client, banId: number, s: Src) {
  const src = await pg.query(
    `insert into ban_sources (source_name, source_url, source_type) values ($1,$2,$3)
     on conflict (source_url) do update set source_url = excluded.source_url returning id`,
    [s.name, s.url, s.type],
  )
  await pg.query(`insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing`, [banId, src.rows[0].id])
}

async function main() {
  const pg: Client = newPgClient()
  await pg.connect()
  console.log(`── import-palestine-authorities-2026-12 ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  try {
    const before = (await pg.query(`select count(*)::int n, count(distinct book_id)::int b from bans where country_code='PS'`)).rows[0]
    console.log(`before: PS bans=${before.n}, books=${before.b}`)

    for (const u of UPDATES) {
      const row = (await pg.query(`select id from bans where id=$1 and book_id=$2 and country_code='PS'`, [u.ban_id, u.book_id])).rows[0]
      if (!row) throw new Error(`ban ${u.ban_id} / book ${u.book_id} not found as PS ban — abort`)
      console.log(`  UPDATE ban ${u.ban_id} (book ${u.book_id}) actor="${u.actor}"${u.year_ended ? ` year_ended=${u.year_ended}` : ''} +${u.sources.length} sources`)
      if (!APPLY) continue
      await pg.query(`update bans set description=$2, actor=$3, year_ended=coalesce($4, year_ended) where id=$1`, [u.ban_id, u.description, u.actor, u.year_ended ?? null])
      for (const s of u.sources) await linkSource(pg, u.ban_id, s)
    }

    const exists = (await pg.query(`select id from books where slug='oslo-ii-peace-without-land'`)).rows[0]
    if (exists) {
      console.log(`  SKIP create: book #${exists.id} already exists`)
    } else {
      console.log(`  CREATE "Oslo II: Peace Without Land" — Edward W. Said (ar, 1995), PS 1996`)
      if (APPLY) {
        const res = await commitParsedRow(
          {
            title: 'Oslo II: Peace Without Land',
            title_native: 'أوسلو 2: سلام بلا أرض',
            title_english_meaningful: 'Oslo II: Peace Without Land',
            slug_override: 'oslo-ii-peace-without-land',
            original_language: 'ar',
            authors: ['Edward W. Said'],
            year: 1996,
            first_published_year: 1995,
            country_code: 'PS',
            scope_slug: 'government',
            action_type: 'banned',
            ban_status: 'historical',
            reason_slug: 'political',
            description_book:
              "Arabic collection of Edward Said's essays criticising the Oslo accords, first published in Cairo in 1995 by Dar al-Mustaqbal al-Arabi.",
            description_ban:
              "In August 1996 Palestinian security services confiscated this Arabic essay collection, together with Said's 'Gaza–Jericho: An American Peace', from bookshops in Ramallah (East Jerusalem reportedly too). A legislator, Ziad Abu Amr, was reported to hold the order; the justice minister and the Ministry of Information denied a ban, so the issuer is disputed and no order text has been found. Not restored when Human Rights Watch reported in 1997. Concerns the Arabic edition only.",
            inclusion_rationale: 'Title named in the Irish Times report of the 1996 confiscation; HRW 1997 corroborates.',
            source_url: IRISH_TIMES.url, source_name: IRISH_TIMES.name, source_type: IRISH_TIMES.type,
          },
          pg,
        )
        await pg.query(`update bans set actor=$2 where id = any($1)`, [res.ban_ids, 'Palestinian Authority security services'])
        for (const id of res.ban_ids) for (const s of [HRW_1997, ALJADID, USDOS_1996]) await linkSource(pg, id, s)
        console.log(`    → book ${res.book_id}, bans ${res.ban_ids.join(',')}`)
      }
    }

    const after = (await pg.query(`select count(*)::int n, count(distinct book_id)::int b from bans where country_code='PS'`)).rows[0]
    console.log(`after:  PS bans=${after.n}, books=${after.b}`)
    if (!APPLY) console.log('DRY-RUN — nothing written.')
  } finally {
    await pg.end()
  }
}

main().catch(e => { console.error(e); process.exit(1) })
