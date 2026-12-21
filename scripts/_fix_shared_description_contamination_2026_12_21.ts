#!/usr/bin/env tsx
// One-off: NULL description_book (+ source type/url) on 24 books whose blurb
// belongs to a different work (found by audit-integrity 'shared-desc-contamination',
// 45 groups; 2026-12-21 hand review). The correct member of each group keeps its
// text (Robinson Crusoe 26131, NRSV Bible 18596, The Tempest 26365, My Forbidden
// Face 26817, Gibran's The Prophet 996). Manga/series volumes sharing a series
// blurb and same-work edition pairs were left alone.
// JSON backup first. Re-runnable (skips rows already null).
// Usage: npx tsx --env-file=.env.local scripts/_fix_shared_description_contamination_2026_12_21.ts [--apply]
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const IDS = [3995, 6754, 7205, 9681, 18560, 4239, 18166, 104, 3636, 10590, 10598, 2974, 2978, 3650, 7215,
  4207, 18043, 3853, 6381, 7298, 4273, 1022, 6781, 6915]
const APPLY = isApply()

async function main() {
  const pg = newPgClient(); await pg.connect()
  const { rows } = await pg.query(`select id, slug, title, description_book, description_source_type, description_source_url, ai_drafted
    from books where id = any($1::bigint[]) and description_book is not null order by id`, [IDS])
  console.log(`${APPLY ? 'APPLY' : 'DRY-RUN'}: ${rows.length} of ${IDS.length} still carry a description`)
  for (const r of rows) console.log(`  #${r.id} ${r.title.slice(0, 45)} ← "${r.description_book.slice(0, 70).replace(/\s+/g, ' ')}"`)
  if (APPLY && rows.length) {
    writeFileSync('data/shared-description-contamination-backup-2026-12-21.json', JSON.stringify(rows, null, 1))
    const res = await pg.query(`update books set description_book = null, description_source_type = null, description_source_url = null
      where id = any($1::bigint[])`, [rows.map((r) => r.id)])
    console.log(`cleared ${res.rowCount}`)
  }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
