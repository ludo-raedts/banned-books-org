/**
 * Publish human-approved redactie drafts: censorship_context = rewrite, literal text → censorship_context_unsourced,
 * sources kept, status 'narrative_curated'. Requires draft.approved === true, an explicit PASS/WARN line for that slug
 * from redactie-gate.ts (re-run here; a crashed gate publishes nothing it did not clear) and a live text that still
 * equals the text the pack was built from. Dry-run by default. Usage: --slugs=a,b [--apply]
 */
import { adminClient } from '../src/lib/supabase'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
import { promises as fs } from 'node:fs'
import { spawnSync } from 'node:child_process'
const APPLY = isApply()
async function main() {
  const slugs = (process.argv.find(a => a.startsWith('--slugs='))?.slice(8) ?? '').split(',').filter(Boolean)
  if (!slugs.length) throw new Error('--slugs=a,b')
  const g = spawnSync('pnpm', ['tsx', '--env-file=.env.local', 'scripts/redactie-gate.ts', `--slugs=${slugs.join(',')}`], { encoding: 'utf8' }); console.log(g.stdout)
  // 0 = all passed, 1 = at least one FAIL or a crash. Anything else means the gate did not run.
  if (g.status !== 0 && g.status !== 1) throw new Error(`gate did not run: ${g.error?.message ?? g.stderr}`)
  if (g.status === 1 && g.stderr) console.error(g.stderr)
  const db = adminClient(); const done: string[] = []
  for (const s of slugs) {
    const d = JSON.parse(await fs.readFile(`data/redactie/drafts/${s}.json`, 'utf8'))
    if (d.approved !== true) { console.log('skip (not approved):', s); continue }
    if (!new RegExp(`^(PASS|WARN) ${s}( |$)`, 'm').test(g.stdout)) { console.log('skip (not cleared by gate):', s); continue }
    const pack = JSON.parse(await fs.readFile(`data/redactie/packs/${s}.json`, 'utf8'))
    const b = (await db.from('books').select('id,censorship_context,censorship_context_status').eq('slug', s).single()).data as any
    if (!b) { console.log('skip (book not found):', s); continue }
    if (b.censorship_context_status !== 'source_verified') { console.log('skip (status', b.censorship_context_status + '):', s); continue }
    if (b.censorship_context !== pack.current_text) { console.log('skip (live text changed since the pack was built):', s); continue }
    console.log(APPLY ? 'publish' : 'would publish', s)
    if (APPLY) { const r = await db.from('books').update({ censorship_context: d.text, censorship_context_unsourced: b.censorship_context, censorship_context_status: 'narrative_curated', censorship_context_checked_at: new Date().toISOString(), censorship_context_check_note: 'redactie rewrite of the source-verified text; sources kept; ' + (d.changes ?? '') }).eq('id', b.id).eq('censorship_context_status', 'source_verified').select('id'); if (r.error) throw r.error
      if (r.data?.length !== 1) { console.log('NOT written (row changed during publish):', s); continue }
      done.push(s) }
  }
  if (APPLY && done.length) await bustPaths(done.map(s => '/books/' + s))
}
main().catch(e => { console.error(e); process.exit(1) })
