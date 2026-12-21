// _fix_title_year_2026_12_20.ts — one-off, by hand, cited.
//
// Two pre-existing errors spotted while ranking the top 40 for the essay
// /essays/banned-books-made-into-movies (ranks 24 and 36 on 2026-12-20).
//
// ── Book 752 "Hubert Selby Jr.: Last Exit to Brooklyn" — AUTHOR IN TITLE ─────
// title and title_native both carried the author's name as a prefix. The slug
// is already `last-exit-to-brooklyn`, and the old slug
// `hubert-selby-jr-last-exit-to-brooklyn` already has a book_slug_aliases row
// (source='title'), so no slug or alias change is needed: only the two title
// columns. The novel is Hubert Selby Jr., *Last Exit to Brooklyn*, Grove Press,
// 1964 (first_published_year 1964 is already correct).
//
// ── Book 6496 "My Secret Life" — EDITION YEAR AS FIRST PUBLICATION ───────────
// first_published_year held 1976, the year of a modern reprint. The row's own
// bans start in 1932 (US), which a 1976 book cannot have. "Walter"'s memoir was
// first printed privately in Amsterdam in eleven volumes, beginning c. 1888 and
// completed over the following years (sources give 1888–1894/95).
//   Sources: https://en.wikipedia.org/wiki/My_Secret_Life_(memoir)
//            https://victorianweb.org/authors/mysecretlife/primary.html
// Set to 1888, the year the first volumes were printed.
//
// Sticky: every enricher that writes first_published_year only fills NULLs
// (enrich-ol-harvest `.is('first_published_year', null)`, enrich-gb-harvest
// proposes a year only when it is null, enrich-orphan-years skips rows with an
// isbn13), and none of them writes books.title.
//
// Guards: exact-state per row (the row must still hold the audited value).
// Before the first write a JSON backup of the current rows goes to data/.
//
// Usage:
//   npx tsx --env-file=.env.local scripts/_fix_title_year_2026_12_20.ts            # dry-run
//   npx tsx --env-file=.env.local scripts/_fix_title_year_2026_12_20.ts --apply

import { writeFileSync } from 'node:fs'
import { adminClient } from '../src/lib/supabase'
import { isApply } from './lib/cli'
import { bustChangedPages } from './lib/revalidate'

const APPLY = isApply()

type Fix = {
  id: number
  slug: string
  expect: Record<string, string | number | null>
  set: Record<string, string | number | null>
}

const FIXES: Fix[] = [
  {
    id: 752,
    slug: 'last-exit-to-brooklyn',
    expect: {
      title: 'Hubert Selby Jr.: Last Exit to Brooklyn',
      title_native: 'Hubert Selby Jr.: Last Exit to Brooklyn',
    },
    set: { title: 'Last Exit to Brooklyn', title_native: 'Last Exit to Brooklyn' },
  },
  {
    id: 6496,
    slug: 'my-secret-life',
    expect: { title: 'My Secret Life', first_published_year: 1976 },
    set: { first_published_year: 1888 },
  },
]

async function main() {
  const sb = adminClient()
  console.log(`Mode: ${APPLY ? 'APPLY' : 'DRY-RUN'}\n`)

  const ids = FIXES.map((f) => f.id)
  const { data: before, error } = await sb
    .from('books')
    .select('id, slug, title, title_native, first_published_year')
    .in('id', ids)
    .order('id')
  if (error) throw new Error(`read failed: ${error.message}`)
  console.log('BEFORE')
  for (const r of before ?? []) console.log('  ', JSON.stringify(r))

  let applied = 0
  let skipped = 0
  const changedSlugs: string[] = []

  if (APPLY) {
    const backupPath = `data/fix-title-year-backup-2026-12-20.json`
    writeFileSync(backupPath, `${JSON.stringify(before, null, 2)}\n`)
    console.log(`\nBackup of ${before?.length ?? 0} rows → ${backupPath}`)
  }

  console.log('')
  for (const f of FIXES) {
    const cur = (before ?? []).find((r) => r.id === f.id) as Record<string, unknown> | undefined
    if (!cur || cur.slug !== f.slug) {
      skipped++
      console.log(`  skip #${f.id}: row not found or slug changed`)
      continue
    }
    const drift = Object.entries(f.expect).filter(([k, v]) => cur[k] !== v)
    if (drift.length > 0) {
      skipped++
      console.log(`  skip #${f.id}: state changed since audit (${drift.map(([k]) => `${k}=${JSON.stringify(cur[k])}`).join(', ')})`)
      continue
    }
    const summary = Object.entries(f.set).map(([k, v]) => `${k}: ${JSON.stringify(cur[k])} → ${JSON.stringify(v)}`).join('; ')
    if (!APPLY) {
      applied++
      console.log(`  would fix #${f.id} ${f.slug} — ${summary}`)
      continue
    }
    let q = sb.from('books').update(f.set).eq('id', f.id)
    for (const [k, v] of Object.entries(f.expect)) q = q.eq(k, v as string | number)
    const { data: upd, error: uErr } = await q.select('id')
    if (uErr) throw new Error(`update #${f.id} failed: ${uErr.message}`)
    if ((upd ?? []).length !== 1) {
      skipped++
      console.log(`  skip #${f.id}: guarded update matched ${(upd ?? []).length} rows`)
      continue
    }
    applied++
    changedSlugs.push(f.slug)
    console.log(`  fixed #${f.id} ${f.slug} — ${summary}`)
  }

  console.log(`\n${APPLY ? 'Applied' : 'Would apply'}: ${applied}  Skipped: ${skipped}`)

  if (APPLY) {
    const { data: after, error: aErr } = await sb
      .from('books')
      .select('id, slug, title, title_native, first_published_year')
      .in('id', ids)
      .order('id')
    if (aErr) throw new Error(`verify read failed: ${aErr.message}`)
    console.log('\nAFTER')
    for (const r of after ?? []) console.log('  ', JSON.stringify(r))
    if (changedSlugs.length > 0) {
      const ok = await bustChangedPages({ bookSlugs: changedSlugs, authorSlugs: [] })
      console.log(`\nCache bust for ${changedSlugs.length} book pages: ${ok ? 'ok' : 'not confirmed'}`)
    }
  } else {
    console.log('Re-run with --apply to persist.')
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
