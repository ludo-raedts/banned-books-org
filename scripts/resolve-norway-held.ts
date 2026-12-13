#!/usr/bin/env tsx
/**
 * Norway 1944 'Beslaglagte bøker' — the 12 rows the importer held because a same-title book by a
 * DIFFERENT author already exists (generic titles: Stalin, Karl Marx, Thomas Mann, Det tredje riket…).
 * Reviewed: all are distinct works → create as separate books (slug disambiguated with the author's
 * surname). Idempotent: re-runs reuse a book that already exists with the same slug + author.
 *
 * Usage: npx tsx --env-file=.env.local scripts/resolve-norway-held.ts [--apply]
 */
import { readFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { commitParsedRow, commitNewBanForBook } from '../src/lib/imports/review-commit'
import { slugify } from '../src/lib/imports/slugify'
import { isApply } from './lib/cli'

const APPLY = isApply()
const SEED = 'data/norway-beslaglagte-1944-2026-12-13.json'
const KEYS = [67, 76, 160, 179, 192, 197, 251, 371, 374, 436, 444, 489].map((n) => `NO-1944-${n}`)

// reviewed merges: same work already in the DB under the full author name
const MERGE: Record<string, number> = { 'NO-1944-436': 34150 } // Souvarine, Stalin = Boris Souvarine 'Stalin' (FI 1944)

async function main() {
  const rows = JSON.parse(readFileSync(SEED, 'utf8')).rows.filter((r: { key: string }) => KEYS.includes(r.key))
  const pg = newPgClient(); await pg.connect()
  let created = 0, reused = 0
  try {
    for (const r of rows) {
      const authors: string[] = r.authors.map((a: { display_name: string }) => a.display_name)
      const base = slugify(r.title)
      const last = slugify((authors[0] ?? 'x').split(' ').pop() ?? 'x')
      const cands = [base, `${base}-${last}`]
      const ex = await pg.query(
        `select b.id, b.slug, array_agg(lower(a.display_name)) names from books b
           join book_authors ba on ba.book_id=b.id join authors a on a.id=ba.author_id
          where b.slug = any($1) group by b.id, b.slug`, [cands])
      const merged = MERGE[r.key] ? { id: MERGE[r.key] } : null
      const same = merged ?? ex.rows.find((e) => authors.some((a) => e.names.includes(a.toLowerCase())))
      const taken = ex.rows.some((e) => e.slug === base)
      console.log(`${r.key} "${r.title}" — ${authors.join('/')}${same ? ` = exists #${same.id}` : taken ? ` → new slug ${cands[1]}` : ' → new'}`)
      const ban = { country_code: 'NO', scope_slug: r.scope_slug, action_type: r.action_type, ban_status: r.ban_status, year: r.year, reason_slug: r.reason_slug, description_ban: r.description_ban, source_url: r.source_url, source_name: r.source_name, source_type: r.source_type }
      if (same) { if (APPLY) await commitNewBanForBook({ book_id: same.id, ...ban }, pg); reused++; continue }
      if (APPLY) {
        await commitParsedRow({
          title: r.title, title_english_meaningful: null, slug_override: taken ? cands[1] : null, authors: r.authors,
          original_language: null, first_published_year: null, inclusion_rationale: r.description_ban, ...ban,
        }, pg)
      }
      created++
    }
    console.log(`\n${APPLY ? 'APPLIED' : 'DRY-RUN'}: created ${created}, reused ${reused}`)
  } finally { await pg.end() }
}
main().catch((e) => { console.error(e); process.exit(1) })
