#!/usr/bin/env tsx
// One-off (2026-12-23): restrictions in the Index 1877 import ("Donec corrig.", "Nisi …", "Non
// permittitur, nisi …", margin-brace decrees) that are recorded as plain bans, plus two bans whose
// year and action come from a neighbouring group. Every value was read on the scan; the list is
// data/index-1877-restrictions-2026-12-23.json (review version: the .md next to it).
// JSON backup before writing, one transaction, every ban must still look as reviewed.
// APPLIED 2026-12-23 (backup data/index-1877-restrictions-backup-2026-12-23.json). Do not run again.
//   npx tsx --env-file=.env.local scripts/archive/_fix_index_1877_restrictions_2026_12.ts   # dry-run (read only)
//   … --apply                                                                               # persist
// After --apply: refresh_all_materialized_views(), scripts/audit-integrity.ts, bust the changed pages.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../../src/lib/wikipedia/importer'
import { isApply } from '../lib/cli'

const APPLY = isApply()
const INPUT = 'data/index-1877-restrictions-2026-12-23.json'
const BACKUP = 'data/index-1877-restrictions-backup-2026-12-23.json'

type State = { year: number; action: string }
type Change = {
  book_id: number
  ban_id: number
  title: string
  kind: string
  from: State
  to: State & { basis: 'decree' | 'trid'; donec_corrigatur: boolean }
  /** The current text already states the restriction (hand-written): only the action changes. */
  keep_description?: string
}

/** Wording of scripts/archive/import-index-1877.ts; "(donec corrigatur)" only where the print says so. */
function describe(year: number, action: string, basis: 'decree' | 'trid', latin: boolean): string {
  const until = action === 'restricted' ? ` until corrected${latin ? ' (donec corrigatur)' : ''}` : ''
  return basis === 'trid'
    ? `Listed in the Tridentine Index (1564)${until}; still listed in the 1877 edition of the Index Librorum Prohibitorum.`
    : `Prohibited${until} by a decree of ${year}, as recorded in the Index Librorum Prohibitorum (Rome, 1877 edition).`
}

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
    for (const c of changes) {
      const b = bans.get(c.ban_id)
      const basis = c.from.year === 1564 ? 'trid' : 'decree'
      if (!b) problems.push(`ban #${c.ban_id} is gone`)
      else if (Number(b.book_id) !== c.book_id || b.country_code !== 'VA' || !b.from_source
        || Number(b.year_started) !== c.from.year || b.action_type !== c.from.action
        || b.description !== (c.keep_description ?? describe(c.from.year, c.from.action, basis, c.from.action === 'restricted'))) {
        problems.push(`ban #${c.ban_id} (book #${c.book_id}) is not as reviewed: ${b.year_started} ${b.action_type}`)
      }
    }
    if (problems.length) throw new Error(`${problems.length} mismatches:\n  ${problems.join('\n  ')}`)

    const sql = `update bans set year_started = $2, action_type = $3, description = $4 where id = $1`
    const args = (c: Change) => [c.ban_id, c.to.year, c.to.action, c.keep_description ?? describe(c.to.year, c.to.action, c.to.basis, c.to.donec_corrigatur)]

    const tally = (key: (c: Change) => string) => {
      const n = new Map<string, number>()
      for (const c of changes) n.set(key(c), (n.get(key(c)) ?? 0) + 1)
      return [...n].map(([k, v]) => `  ${String(v).padStart(3)}  ${k}`).join('\n')
    }
    console.log(`bans to update: ${changes.length} (on ${new Set(changes.map((c) => c.book_id)).size} books)`)
    console.log(tally((c) => `${c.from.action} → ${c.to.action}`))
    console.log(`  of which year changes: ${changes.filter((c) => c.from.year !== c.to.year).length}`)
    console.log(tally((c) => c.keep_description ? 'description: kept as it is'
      : `description: ${c.to.basis === 'trid' ? 'Tridentine Index' : 'decree'}${c.to.donec_corrigatur ? ', donec corrigatur' : ''}`))
    console.log('rows inserted: 0, rows deleted: 0')
    const actions = await rows(
      `select b.action_type, count(*)::int n from bans b join ban_source_links l on l.ban_id = b.id
        where l.source_id = $1 and b.country_code = 'VA' group by 1 order by 1`, [source])
    console.log(`1877 bans now: ${actions.map((r) => `${r.action_type} ${r.n}`).join(', ')}`)

    if (!APPLY) {
      await pg.query(`prepare dry_u as ${sql}`)
      await pg.query('deallocate dry_u')
      await pg.query('rollback')
      console.log('\nDry-run: nothing written. Add --apply to persist.')
      return
    }

    if (existsSync(BACKUP)) throw new Error(`${BACKUP} already exists`)
    writeFileSync(BACKUP, JSON.stringify({ bans: before }, null, 1))
    let done = 0
    for (const c of changes) {
      const r = await pg.query(sql, args(c))
      if (r.rowCount !== 1) throw new Error(`ban #${c.ban_id}: ${r.rowCount} rows`)
      done++
    }
    await pg.query('commit')
    console.log(`\nApplied: ${done} bans updated. Backup: ${BACKUP}`)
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
