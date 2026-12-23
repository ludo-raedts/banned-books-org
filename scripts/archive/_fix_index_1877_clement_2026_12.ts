#!/usr/bin/env tsx
// One-off (2026-12-23): the Index 1877 import dated "App. Ind. Trid." to 1564. The preface of the
// edition says it marks the Index of Clement VIII (1596); "Ind. Trid." alone is Pius IV (1564).
// Four bans in the same set are later decrees that picked up a neighbouring entry's mark.
// List: data/index-1877-clement-1596-2026-12-23.json (review version: the .md next to it).
// Only year_started and description change. JSON backup before writing, one transaction.
// APPLIED 2026-12-23 (689 bans, after the three-findings script). Do not run again.
//   npx tsx --env-file=.env.local scripts/archive/_fix_index_1877_clement_2026_12.ts   # dry-run (read only)
//   … --apply                                                                           # persist
// After --apply: refresh_all_materialized_views(), scripts/audit-integrity.ts, bust the changed pages.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../../src/lib/wikipedia/importer'
import { isApply } from '../lib/cli'

const APPLY = isApply()
const INPUT = 'data/index-1877-clement-1596-2026-12-23.json'
const BACKUP = 'data/index-1877-clement-1596-backup-2026-12-23.json'

type Change = { book_id: number; ban_id: number; title: string; action: string; to_year: number; basis: 'clement' | 'decree' }

const TRID = 'Listed in the Tridentine Index (1564)'
const CLEMENT = 'Listed in the Index of Clement VIII (1596)'

// The three-findings script (_fix_index_1877_three_findings_2026_12.ts) may have run first: it
// rewrites the Ferus ban (keep that text, move only the year) and deletes the Assertio ban.
const FERUS_BAN = 51377
const ASSERTIO_BAN = 51757

async function main() {
  const { source, changes }: { source: number; changes: Change[] } = JSON.parse(readFileSync(INPUT, 'utf8'))
  const pg = newPgClient()
  await pg.connect()
  await pg.query(APPLY ? 'begin' : 'begin read only')
  const rows = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows

  try {
    const banIds = changes.map((c) => c.ban_id)
    const before = await rows(
      `select b.*, exists (select 1 from ban_source_links l where l.ban_id = b.id and l.source_id = $2) from_source
         from bans b where b.id = any($1) order by b.id`, [banIds, source])
    const bans = new Map(before.map((b) => [Number(b.id), b]))

    const problems: string[] = []
    if (new Set(banIds).size !== banIds.length) problems.push('a ban is listed twice')
    const updates: { c: Change; description: string }[] = []
    for (const c of changes) {
      const b = bans.get(c.ban_id)
      if (!b) {
        if (c.ban_id !== ASSERTIO_BAN) problems.push(`ban #${c.ban_id} is gone`)
        continue
      }
      const rewritten = c.ban_id === FERUS_BAN && !b.description.startsWith(TRID) && b.action_type === 'restricted'
      if (Number(b.book_id) !== c.book_id || b.country_code !== 'VA' || !b.from_source
        || Number(b.year_started) !== 1564 || (!rewritten && (b.action_type !== c.action || !b.description.startsWith(TRID)))) {
        problems.push(`ban #${c.ban_id} (book #${c.book_id}) is not as reviewed: ${b.year_started} ${b.action_type}`)
        continue
      }
      const description = rewritten ? b.description
        : c.basis === 'clement' ? b.description.replace(TRID, CLEMENT)
        : `Prohibited by a decree of ${c.to_year}, as recorded in the Index Librorum Prohibitorum (Rome, 1877 edition).`
      updates.push({ c, description })
    }

    // Moving a year must not put two VA bans of one book in the same year.
    const clash = await rows(
      `select b.book_id from unnest($1::bigint[], $2::int[]) t(ban_id, year)
         join bans o on o.id = t.ban_id
         join bans b on b.book_id = o.book_id and b.country_code = 'VA' and b.year_started = t.year and b.id <> o.id`,
      [updates.map((u) => u.c.ban_id), updates.map((u) => u.c.to_year)])
    if (clash.length) problems.push(`already a ban in the new year on books ${clash.map((r) => r.book_id).join(', ')}`)
    if (problems.length) throw new Error(`${problems.length} mismatches:\n  ${problems.slice(0, 40).join('\n  ')}`)

    const sql = `update bans set year_started = $2, description = $3 where id = $1`
    const years = new Map<number, number>()
    for (const u of updates) years.set(u.c.to_year, (years.get(u.c.to_year) ?? 0) + 1)
    console.log(`bans to update: ${updates.length} (on ${new Set(updates.map((u) => u.c.book_id)).size} books)`)
    for (const [y, n] of [...years].sort((a, b) => a[0] - b[0])) console.log(`  ${String(n).padStart(4)}  1564 → ${y}`)
    console.log(`  restricted among them: ${updates.filter((u) => bans.get(u.c.ban_id)!.action_type === 'restricted').length}`)
    console.log('rows inserted: 0, rows deleted: 0, action_type changes: 0')
    const now = await rows(
      `select b.year_started y, count(*)::int n from bans b join ban_source_links l on l.ban_id = b.id
        where l.source_id = $1 and b.country_code = 'VA' and b.year_started in (1564, 1596) group by 1 order by 1`, [source])
    console.log(`1877 bans now: ${now.map((r) => `${r.y}: ${r.n}`).join(', ')}`)

    if (!APPLY) {
      await pg.query(`prepare dry_u as ${sql}`)
      await pg.query('deallocate dry_u')
      await pg.query('rollback')
      console.log('\nDry-run: nothing written. Add --apply to persist.')
      return
    }

    if (existsSync(BACKUP)) throw new Error(`${BACKUP} already exists`)
    writeFileSync(BACKUP, JSON.stringify({ bans: before }, null, 1))
    for (const u of updates) {
      const r = await pg.query(sql, [u.c.ban_id, u.c.to_year, u.description])
      if (r.rowCount !== 1) throw new Error(`ban #${u.c.ban_id}: ${r.rowCount} rows`)
    }
    await pg.query('commit')
    console.log(`\nApplied: ${updates.length} bans updated. Backup: ${BACKUP}`)
  } catch (e) {
    await pg.query('rollback')
    throw e
  } finally {
    await pg.end()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
