#!/usr/bin/env tsx
// One-off (2026-12-21): two single-person credits stored with an "et al." garble, each beside
// the real author row → fold into it (book_authors moved, alias row keeps the old slug alive).
//   9498  "Rubel, Maximilien (Et al)"  → "Rubel, Maximilien" #9497 (slug rubel-maximilien)
//   28249 "Yrjö et al. Jylhä"          → Yrjö Jylhä #28248
// JSON backup first. Usage: npx tsx --env-file=.env.local scripts/_fix_et_al_author_merges_2026_12_21.ts [--apply]
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const APPLY = isApply()
const MERGES: { from: number; toSlug: string }[] = [
  { from: 9498, toSlug: 'rubel-maximilien' },
  { from: 28249, toSlug: 'yrjo-jylha' },
]

async function main() {
  const pg = newPgClient(); await pg.connect()
  const plan: any[] = []
  for (const m of MERGES) {
    const f = (await pg.query(`select id, slug, display_name from authors where id = $1`, [m.from])).rows[0]
    const t = (await pg.query(`select id, slug, display_name from authors where slug = $1`, [m.toSlug])).rows[0]
    if (!f) { console.log(`  = #${m.from} already gone`); continue }
    if (!t) throw new Error(`target ${m.toSlug} not found`)
    const ba = (await pg.query(`select * from book_authors where author_id = $1`, [m.from])).rows
    plan.push({ from: f, to: t, bookAuthors: ba })
    console.log(`  ${APPLY ? '' : '(dry) '}"${f.display_name}" #${f.id} → "${t.display_name}" #${t.id}, ${ba.length} book(s)`)
  }
  if (APPLY && plan.length) {
    writeFileSync('data/et-al-author-merges-backup-2026-12-21.json', JSON.stringify(plan, null, 1))
    await pg.query('begin')
    try {
      for (const p of plan) {
        await pg.query(`insert into book_authors (book_id, author_id, role) select book_id, $2, role from book_authors where author_id = $1 on conflict do nothing`, [p.from.id, p.to.id])
        await pg.query(`delete from book_authors where author_id = $1`, [p.from.id])
        await pg.query(`insert into author_slug_aliases (slug, author_id, source) values ($1, $2, 'merge') on conflict do nothing`, [p.from.slug, p.to.id])
        await pg.query(`delete from authors where id = $1`, [p.from.id])
      }
      await pg.query('commit'); console.log(`merged ${plan.length}`)
    } catch (e) { await pg.query('rollback'); throw e }
  }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
