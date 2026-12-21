#!/usr/bin/env tsx
/** Follow-up 2026-12-14: Czech ban 592 (Mein Kampf) — Supreme Court finally acquitted publisher Zitko on 10 Mar 2005
 *  (Radio Prague 10 Mar 2005; JTA 14 Mar 2005; confirmed in data/mein-kampf-verification-2026-12-14.md). */
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply()
const DESC = 'In March 2000 publisher Michal Zitko (Otakar II) issued a Czech edition and was prosecuted under the penal-code provision against promoting movements that suppress human rights. He was convicted (December 2000, upheld on appeal in 2001); the Supreme Court set the verdict aside for failing to specify the movement; he was convicted again (2003-early 2004, sources differ) and received a suspended sentence. On 10 March 2005 the Supreme Court acquitted him, finding he had not aimed to propagate racist ideas. No standing nationwide ban on the book was found.'
async function main() {
  const pg = newPgClient(); await pg.connect()
  try {
    const r = (await pg.query(`select id,year_started,year_ended,description from bans where id=592 and book_id=557 and country_code='CZ'`)).rows[0]
    if (!r) throw new Error('ban 592 drift')
    console.log(APPLY ? 'APPLY' : 'DRY-RUN', 'year_ended', r.year_ended, '→ 2005')
    if (!APPLY) return
    await pg.query(`update bans set year_ended=2005, description=$1 where id=592`, [DESC])
    const s = await pg.query(`insert into ban_sources (source_name,source_url,source_type,verification_status,accessed_at) values ($1,$2,'news','unverified',now()) on conflict (source_url) do update set accessed_at=now() returning id`,
      ['Radio Prague: Czech court rejects Mein Kampf publisher conviction (10 Mar 2005)', 'https://english.radio.cz/czech-court-rejects-mein-kampf-publisher-conviction-8512440'])
    await pg.query(`insert into ban_source_links (ban_id,source_id) values (592,$1) on conflict do nothing`, [s.rows[0].id])
    await bustPaths(['/books/mein-kampf'])
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
