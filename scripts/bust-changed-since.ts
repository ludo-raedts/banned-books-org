/**
 * Bust the detail pages of every book/author changed since a timestamp (what enrich-all does at the end of a run).
 * Use after a scoped enrichment that did not go through enrich-all.
 *   npx tsx --env-file=.env.local scripts/bust-changed-since.ts --since=2026-12-13T14:00:00Z [--apply]
 * Without --apply it only reports how many pages would be busted.
 */
import { changedSince } from './lib/changed-rows'
import { bustChangedPages } from './lib/revalidate'
import { flagValue, isApply } from './lib/cli'

async function main() {
  const since = flagValue('since')
  if (!since) throw new Error('Pass --since=<ISO timestamp>')
  const changed = await changedSince(since)
  console.log(`changed since ${since}: ${changed.bookSlugs.length} books, ${changed.authorSlugs.length} authors`)
  if (!isApply()) { console.log('dry-run — pass --apply to bust'); return }
  await bustChangedPages(changed)
}
main().catch((e) => { console.error(e); process.exit(1) })
