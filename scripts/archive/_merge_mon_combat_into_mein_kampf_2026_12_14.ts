#!/usr/bin/env tsx
/** One-off 2026-12-14: fold "Mon combat" (#14815, French translation, Liste Otto 1940-44) into Mein Kampf (#557).
 *  Same work. Template: merge-cross-language-dupes.ts mergeBook, but bans are MOVED regardless of country+scope:
 *  that script dedups on country+scope, which would collapse the 1940 Liste Otto ban into the 1934 court ruling (both FR/government).
 *    pnpm tsx --env-file=.env.local scripts/_merge_mon_combat_into_mein_kampf_2026_12_14.ts [--apply] */
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
import { promises as fs } from 'node:fs'
const APPLY = isApply(); const KEEP = 557; const DROP = 14815
const CURATED = ['bbw_featured_selections', 'reading_club_classics', 'reading_club_currently_challenged', 'reading_club_international', 'reading_club_theme_books', 'reading_club_young_readers']
const ENRICH = ['first_published_year', 'isbn13', 'openlibrary_work_id', 'cover_url', 'archive_org_id', 'gutenberg_id']
async function main() {
  console.log(APPLY ? 'APPLY' : 'DRY-RUN')
  const pg = newPgClient(); await pg.connect()
  try {
    const keep = (await pg.query(`select * from books where id=$1`, [KEEP])).rows[0]
    const drop = (await pg.query(`select * from books where id=$1`, [DROP])).rows[0]
    if (!drop) { console.log('DROP already gone, no-op'); return }
    if (keep.slug !== 'mein-kampf' || drop.slug !== 'mon-combat') throw new Error('slug drift')
    for (const t of CURATED) if ((await pg.query(`select 1 from ${t} where book_id=$1 limit 1`, [DROP])).rows.length) throw new Error('curated: ' + t)
    const dropBans = (await pg.query(`select * from bans where book_id=$1`, [DROP])).rows
    const keepBans = (await pg.query(`select id,country_code,year_started,scope_id,region,institution from bans where book_id=$1`, [KEEP])).rows
    for (const b of dropBans) {
      const clash = keepBans.find((k: any) => k.country_code === b.country_code && k.year_started === b.year_started && k.scope_id === b.scope_id && k.region === b.region && k.institution === b.institution)
      if (clash) throw new Error(`ban ${b.id} would clash with ${clash.id}`)
      console.log(`  MOVE ban ${b.id} ${b.country_code} ${b.year_started} → #${KEEP}`)
    }
    const enrich: Record<string, unknown> = {}
    for (const f of ENRICH) if (keep[f] == null && drop[f] != null) enrich[f] = drop[f]
    console.log('  enrich KEEP nulls:', Object.keys(enrich).join(',') || 'none', '| alias mon-combat → mein-kampf | remove book #' + DROP)
    console.log('bans on KEEP before:', keepBans.length, '| moving:', dropBans.length)
    if (!APPLY) return
    await fs.writeFile('data/mon-combat-merge-backup-2026-12-14.json', JSON.stringify({ book: drop, bans: dropBans }, null, 1))
    await pg.query('BEGIN')
    try {
      for (const b of dropBans) await pg.query(`update bans set book_id=$1 where id=$2`, [KEEP, b.id])
      await pg.query(`update book_slug_aliases set book_id=$1 where book_id=$2`, [KEEP, DROP])
      await pg.query(`insert into book_slug_aliases(slug,book_id,source) values($1,$2,'legacy_slug') on conflict do nothing`, [drop.slug, KEEP])
      const k = Object.keys(enrich)
      if (k.length) await pg.query(`update books set ${k.map((x, i) => `${x}=$${i + 2}`).join(',')} where id=$1`, [KEEP, ...k.map(x => enrich[x])])
      await pg.query(`delete from books where id=$1`, [DROP])
      await pg.query('COMMIT')
    } catch (e) { await pg.query('ROLLBACK'); throw e }
    console.log('bans on KEEP after:', (await pg.query(`select count(*)::int n from bans where book_id=$1`, [KEEP])).rows[0].n)
    try { await pg.query('select refresh_all_materialized_views()'); console.log('MVs refreshed') } catch (e) { console.log('MV skip', (e as Error).message) }
    await bustPaths(['/books/mein-kampf', '/books/mon-combat', '/authors/adolf-hitler'])
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
