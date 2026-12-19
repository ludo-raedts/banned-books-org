/**
 * British Mandate Palestine, June 1946 — import ban on four Pierre van Paassen books.
 *
 * NYT, 14 Jun 1946 (dispatch of 13 Jun, archived transcription on
 * coveringpalestine.org): "Seven books and pamphlets published in New York three
 * to seven years ago, including four publications by Pierre Van Paassen, were
 * officially banned today by the censor from importation into Palestine. Mr. Van
 * Paassen's books are 'Battle for Jerusalem,' 'That Day Alone,' 'The Forgotten
 * Ally' and 'Days of Our Years.'" JTA, 16 Jun 1946, corroborates (the Palestine
 * censor's order against the books of van Paassen and Goldstein's pamphlet).
 *
 * Modelled as country PS (the territory) with actor = the Mandate's censor, per
 * the research advice to keep territory and authority apart; no separate
 * Mandate country entity exists in `countries`.
 * Author: reuses the existing author "P. Van Paassen" (#17086) so no duplicate
 * author row is created (cosmetic canonical-name cleanup left for later).
 *
 * HELD (pamphlets / no author, outside the books-only gate): Goldstein "Prepare
 * the Way" (NYT: pamphlet), Zvi "Palestine Is a Mandated, Not British
 * Territory" (pamphlet), "Mufti Over the Middle East" (Hansard: pamphlet, author
 * unknown, March 1947). The seventh item of the 1946 order is unnamed.
 *
 *   npx tsx --env-file=.env.local scripts/import-mandate-palestine-1946.ts          # dry-run
 *   npx tsx --env-file=.env.local scripts/import-mandate-palestine-1946.ts --apply
 */
import type { Client } from 'pg'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { matchExistingBook } from '../src/lib/imports/verifier'
import { commitParsedRow } from '../src/lib/imports/review-commit'
import { isApply } from './lib/cli'

const APPLY = isApply()
const NYT = { url: 'https://coveringpalestine.org/clippings/1940s', name: 'The New York Times, 14 Jun 1946 (dispatch of 13 Jun; archived transcription, Covering Palestine)', type: 'news' }
const JTA = { url: 'https://www.jta.org/archive/two-ships-seized-in-palestine-for-transporting-jews-censor-bans-u-s-books', name: 'Jewish Telegraphic Agency, 16 Jun 1946', type: 'news' }
const ACTOR = 'British Mandate Palestine censor'
const TITLES = ['Battle for Jerusalem', 'That Day Alone', 'The Forgotten Ally', 'Days of Our Years']
const DESC =
  "In June 1946 the Palestine censor of the British Mandate government (Defence (Emergency) Regulations 1945) banned the importation into Palestine of seven books and pamphlets published in the United States, among them four books by Pierre van Paassen, a pro-Zionist author. The New York Times reported the order on 13 June 1946; no order number or text has been found, and the end date is unknown. Imposed by the British Mandate authorities, not by a Palestinian or Israeli authority."

async function main() {
  const pg: Client = newPgClient()
  await pg.connect()
  console.log(`── import-mandate-palestine-1946 ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  try {
    const cnt = async () => (await pg.query(`select count(*)::int n from bans where country_code='PS'`)).rows[0].n
    console.log(`before: PS bans=${await cnt()}`)
    for (const title of TITLES) {
      const hit = await matchExistingBook({ title, englishTitle: title })
      if (hit) { console.log(`  HOLD   "${title}" matches existing #${hit.id} (${hit.status}) — review`); continue }
      console.log(`  CREATE "${title}" — P. Van Paassen (PS 1946)`)
      if (!APPLY) continue
      const res = await commitParsedRow({
        title, title_english_meaningful: title, original_language: 'en', authors: ['P. Van Paassen'],
        year: 1946, first_published_year: null, country_code: 'PS', scope_slug: 'government', action_type: 'banned',
        ban_status: 'historical', reason_slug: 'political', description_ban: DESC, inclusion_rationale: DESC,
        source_url: NYT.url, source_name: NYT.name, source_type: NYT.type,
      }, pg)
      await pg.query(`update bans set actor=$2 where id = any($1)`, [res.ban_ids, ACTOR])
      for (const id of res.ban_ids) {
        const r = await pg.query(
          `insert into ban_sources (source_name, source_url, source_type) values ($1,$2,$3)
           on conflict (source_url) do update set source_url = excluded.source_url returning id`, [JTA.name, JTA.url, JTA.type])
        await pg.query(`insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing`, [id, r.rows[0].id])
      }
      console.log(`    → book ${res.book_id}, bans ${res.ban_ids.join(',')}`)
    }
    console.log(`after:  PS bans=${await cnt()}`)
    if (!APPLY) console.log('DRY-RUN — nothing written.')
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
