/**
 * Israeli military censorship in the occupied West Bank, 1986 — small hand-verified batch.
 *
 * Source: Al-Haq, preface to the 2nd issue of Falloon's "Excessive Secrecy, Lack
 * of Guidelines: A Report on Military Censorship in the West Bank" (Ramallah,
 * Nov 1986), as reproduced in the Reagan Library file below (printed p. 2):
 * "In June 1986 the list of banned publications was again increased to include
 * sixty-seven new titles. Military Order 101 was adjusted through Amendments
 * 70–76 to ban such books as 'An Arab in Israel' (in Arabic) by Fawzi al-Asmar,
 * 'The Daboia Operation …' (Arabic) by Darwish Naser …, as well as the
 * introductions to the Arabic editions of Weizman's 'The War for Peace' and
 * Hareven's 'Is There a Solution for the Palestinian Problem?', and the entire
 * fourteen volumes of the 'Palestinian Encyclopedia', edited by Ahmed al-Mar'ashali."
 * Cross-check: B'Tselem 1990/91 report p. 130 (Weizman; Begin's The Revolt).
 *
 * Context: 11 titles from B'Tselem's 1989 English list are already in the DB
 * (country IL, year NULL; ids 3578–3588). Hareven ("Can the Palestinian Problem
 * be Solved?" = #3578) and Weizman ("The Battle for Peace" = #3579) are the same
 * books as the Al-Haq titles → UPDATE those bans (year 1986, edition scope), do
 * not create duplicates.
 *
 * HELD (not imported): Begin "The Revolt" (introduction only, no year stated),
 * Beirut children's "Merchant of Venice" and "Christian Preaching and
 * Imperialism" (Index on Censorship 1980 — page not retrievable for
 * verification, no author).
 *
 *   npx tsx --env-file=.env.local scripts/import-israel-military-censorship-2026-12.ts          # dry-run
 *   npx tsx --env-file=.env.local scripts/import-israel-military-censorship-2026-12.ts --apply
 */
import type { Client } from 'pg'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { matchExistingBook } from '../src/lib/imports/verifier'
import { commitParsedRow } from '../src/lib/imports/review-commit'
import { isApply } from './lib/cli'

const APPLY = isApply()
const SRC = {
  url: 'https://www.reaganlibrary.gov/public/2024-05/40-219-6927378-013-010-2024.pdf#page=82',
  name: 'Al-Haq (Nov 1986), reprint of Falloon, "Military Censorship in the West Bank" (Reagan Library file)',
  type: 'human_rights_report',
}
const BTSELEM_9091 = {
  url: 'https://www.btselem.org/sites/default/files/sites/default/files2/violations__of_human_rights_in_the_occupied_territories_1990_1991.pdf#page=134',
  name: "B'Tselem, Violations of Human Rights in the Occupied Territories 1990/1991 (p. 130)",
  type: 'human_rights_report',
}
const BASIS = 'Military Order 101 (1967), Amendments 70–76 (June 1986), under the Defence (Emergency) Regulations 1945'
const ACTOR = 'IDF / Israeli military authorities'

const UPDATES = [
  {
    ban_id: 3262, book_id: 3578, sources: [SRC],
    description:
      `Prohibited in the Israeli-occupied West Bank. Al-Haq reports that the introduction to the Arabic edition was banned in June 1986 (${BASIS}); B'Tselem's 1989 list names the title. Distribution of the book itself is not shown to be banned independently of that edition.`,
  },
  {
    ban_id: 3263, book_id: 3579, sources: [SRC, BTSELEM_9091],
    description:
      `Prohibited in the Israeli-occupied West Bank. Al-Haq reports that the introduction to the Arabic edition ('The War for Peace') was banned in June 1986 (${BASIS}); B'Tselem lists the title among banned books and records the IDF's explanation that some books were banned because of material added by the translator, not the original text.`,
  },
]

const NEW = [
  {
    key: 'asmar', title: 'An Arab in Israel', authors: ['Fawzi al-Asmar'], lang: null as string | null,
    desc: `The Arabic edition was banned in the Israeli-occupied West Bank in June 1986 (${BASIS}), as reported by Al-Haq.`,
  },
  {
    key: 'daboia', title: 'The Daboia Operation in the Words of Those Who Carried It Out', authors: ['Darwish Naser'], lang: 'ar',
    desc: `Arabic book by the Jerusalem lawyer Darwish Naser, who defended the accused in the court case; banned in the Israeli-occupied West Bank in June 1986 (${BASIS}), as reported by Al-Haq. Title as rendered by Al-Haq; the original Arabic title has not been verified.`,
  },
  {
    key: 'encyc', title: 'Palestinian Encyclopedia', authors: ["Ahmed al-Mar'ashali"], lang: 'ar',
    desc: `All fourteen volumes of the Palestinian Encyclopedia, edited by Ahmed al-Mar'ashali, were banned in the Israeli-occupied West Bank in June 1986 (${BASIS}), as reported by Al-Haq.`,
  },
]

async function link(pg: Client, banId: number, s: typeof SRC) {
  const r = await pg.query(
    `insert into ban_sources (source_name, source_url, source_type) values ($1,$2,$3)
     on conflict (source_url) do update set source_url = excluded.source_url returning id`, [s.name, s.url, s.type])
  await pg.query(`insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing`, [banId, r.rows[0].id])
}

async function main() {
  const pg: Client = newPgClient()
  await pg.connect()
  console.log(`── import-israel-military-censorship-2026-12 ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  try {
    const cnt = async () => (await pg.query(`select count(*)::int n, count(distinct book_id)::int b from bans where country_code='IL'`)).rows[0]
    const before = await cnt()
    console.log(`before: IL bans=${before.n}, books=${before.b}`)
    for (const u of UPDATES) {
      const ok = (await pg.query(`select 1 from bans where id=$1 and book_id=$2 and country_code='IL'`, [u.ban_id, u.book_id])).rows[0]
      if (!ok) throw new Error(`ban ${u.ban_id}/book ${u.book_id} not an IL ban — abort`)
      console.log(`  UPDATE ban ${u.ban_id} (book ${u.book_id}) year_started=1986 actor="${ACTOR}"`)
      if (!APPLY) continue
      await pg.query(`update bans set year_started=1986, actor=$2, description=$3 where id=$1`, [u.ban_id, ACTOR, u.description])
      for (const s of u.sources) await link(pg, u.ban_id, s)
    }
    for (const n of NEW) {
      const hit = await matchExistingBook({ title: n.title, englishTitle: n.title })
      if (hit) { console.log(`  HOLD   ${n.key}: matches existing #${hit.id} (${hit.status}) — review`); continue }
      console.log(`  CREATE ${n.key}: "${n.title}" — ${n.authors.join(', ')} (IL 1986)`)
      if (!APPLY) continue
      const res = await commitParsedRow({
        title: n.title, title_english_meaningful: n.title, original_language: n.lang, authors: n.authors,
        year: 1986, first_published_year: null, country_code: 'IL', scope_slug: 'government', action_type: 'banned',
        ban_status: 'historical', reason_slug: 'political', description_ban: n.desc, inclusion_rationale: n.desc,
        source_url: SRC.url, source_name: SRC.name, source_type: SRC.type,
      }, pg)
      await pg.query(`update bans set actor=$2 where id = any($1)`, [res.ban_ids, ACTOR])
      console.log(`    → book ${res.book_id}, bans ${res.ban_ids.join(',')}`)
    }
    const after = await cnt()
    console.log(`after:  IL bans=${after.n}, books=${after.b}`)
    if (!APPLY) console.log('DRY-RUN — nothing written.')
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
