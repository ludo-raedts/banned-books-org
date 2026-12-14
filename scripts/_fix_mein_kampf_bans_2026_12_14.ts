#!/usr/bin/env tsx
/** One-off 2026-12-14: Mein Kampf (book 557) ban-row corrections + Turkey 2007, from
 *  data/mein-kampf-ban-research-2026-12-14.md. Missing evidence is not proof of falsity: unsupported rows are
 *  downgraded to confidence='unverified' with a 'Source needed' note, only demonstrable misdescriptions reworded.
 *  Backup first; all writes in ONE transaction.
 *    pnpm tsx --env-file=.env.local scripts/_fix_mein_kampf_bans_2026_12_14.ts [--apply] */
import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { commitNewBanForBook } from '../src/lib/imports/review-commit'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply()
const BOOK = 557
const PATCHES: { id: number; cc: string; patch: Record<string, unknown> }[] = [
  { id: 589, cc: 'AT', patch: { confidence: 'unverified',
    description: 'Reported as banned in Austria under the Verbotsgesetz (1945, re-enacted 1947), which prohibits the revival of National Socialist activity. Source needed: no source found names Mein Kampf under that law or documents a specific ban on printing or distributing it.' } },
  { id: 590, cc: 'NL', patch: { status: 'active', year_ended: null,
    description: 'Sale and printing of the unannotated text are reported as prohibited in the Netherlands (reported start 1974; some sources give the 1980s). The prohibition has been narrowed by case law rather than repealed: on 14 February 2017 the Supreme Court (ECLI:NL:HR:2017:220) finally acquitted an antiquarian seller, and an annotated edition (\'Mijn Strijd\', Prometheus) appeared in 2018.' } },
  { id: 592, cc: 'CZ', patch: { action_type: 'restricted', status: 'historical', year_started: 2000, year_ended: null,
    description: 'In March 2000 publisher Michal Zitko (Otakar II) issued a Czech edition and was prosecuted under the penal-code provision against promoting movements that suppress human rights. He was convicted, the Supreme Court set the sentence aside, and after retrials received a reduced, suspended sentence (2002-2004, sources differ on the sequence). No standing nationwide ban on the book was found.' } },
  { id: 55325, cc: 'FI', patch: { year_ended: 1946 } },
  { id: 13115, cc: 'LV', patch: { confidence: 'reported' } },
]
const TR_DESC = 'In August 2007, after a two-year suit brought by the Free State of Bavaria (holder of the German copyright), Turkish courts banned the publication and sale of Mein Kampf. By 2016 the book was back on sale in Turkey. The court and the exact end of the ban are not documented in the sources found.'
async function main() {
  console.log(`\n── Mein Kampf fixes ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  const pg = newPgClient(); await pg.connect()
  try {
    const count = async () => (await pg.query(`select count(*)::int n from bans where book_id=$1`, [BOOK])).rows[0].n
    console.log('bans on book 557 before:', await count())
    const backups: unknown[] = []
    for (const p of PATCHES) {
      const r = (await pg.query(`select * from bans where id=$1 and book_id=$2 and country_code=$3`, [p.id, BOOK, p.cc])).rows[0]
      if (!r) throw new Error(`ban ${p.id} (${p.cc}) drift`)
      backups.push(r)
      console.log(`  ban ${p.id} ${p.cc}: ` + Object.entries(p.patch).filter(([k, v]) => r[k] !== v).map(([k, v]) => `${k}: ${JSON.stringify(r[k])?.slice(0, 40)} → ${JSON.stringify(v).slice(0, 60)}`).join('; '))
    }
    const tr = (await pg.query(`select id from bans where book_id=$1 and country_code='TR'`, [BOOK])).rows[0]
    console.log(tr ? `  TR exists (#${tr.id}), skip` : '  ADD TR 2007 government banned/historical, 2 sources')
    if (!APPLY) return
    await fs.writeFile('data/mein-kampf-ban-fixes-backup-2026-12-14.json', JSON.stringify(backups, null, 1))
    await pg.query('BEGIN')
    try {
      for (const p of PATCHES) {
        const keys = Object.keys(p.patch)
        await pg.query(`update bans set ${keys.map((k, i) => `${k}=$${i + 2}`).join(',')} where id=$1`, [p.id, ...keys.map(k => p.patch[k])])
      }
      await pg.query('COMMIT')
    } catch (e) { await pg.query('ROLLBACK'); throw e }
    if (!tr) {
      const r = await commitNewBanForBook({
        book_id: BOOK, country_code: 'TR', scope_slug: 'government', action_type: 'banned', ban_status: 'historical',
        year: 2007, reason_slug: 'other', description_ban: TR_DESC,
        source_url: 'https://www.hnn.us/article/42267', source_name: 'History News Network: Turkish court bans Mein Kampf after Bavarian suit (2007)', source_type: 'news',
      }, pg)
      const s2 = await pg.query(
        `insert into ban_sources (source_name, source_url, source_type, verification_status, accessed_at)
         values ($1,$2,'news','unverified',now()) on conflict (source_url) do update set accessed_at=now() returning id`,
        ['Daily Sabah: Hitler\'s Mein Kampf back in Turkey amid Jewish protestations (7 Mar 2016)', 'https://www.dailysabah.com/life/2016/03/07/hitlers-mein-kampf-back-in-turkey-amid-jewish-protestations'])
      await pg.query(`insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing`, [r.ban_id, s2.rows[0].id])
      await pg.query(`update bans set confidence='reported' where id=$1`, [r.ban_id])
      console.log('  TR ban #' + r.ban_id)
    }
    console.log('bans on book 557 after:', await count())
    try { await pg.query('select refresh_all_materialized_views()'); console.log('MVs refreshed') } catch (e) { console.log('MV refresh skipped:', (e as Error).message) }
    await bustPaths(['/books/mein-kampf'])
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
