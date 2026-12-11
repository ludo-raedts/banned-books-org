#!/usr/bin/env tsx
/**
 * Import Finland 1944–46 public-library withdrawals from the Stap-0 seed
 * (data/finland-1944-46-<date>.json, built by scripts/build-finland-1944-stage0.ts).
 * Source = Kai Ekholm, "Kielletyt kirjat 1944–1946" (JYX, open access), Liite 5.
 *
 * Thin reader over the Portugal pattern: author-verified match-before-create
 * (Finnish-title slug, then English-title slug if supplied), strict author
 * agreement, otherwise CREATE. Rows that cannot be attributed safely are HELD
 * (not imported) in data/finland-1944-46-needs-review-<date>.json:
 *   - no author / surname-only author / OCR-uncertain author
 *   - corporate/collective authors
 * Rows with skip_reason (periodicals, regulations, serial runs) are never imported.
 *
 * Year doctrine: Ekholm gives only the campaign period (1944–46), not a per-title
 * year. bans.year_started = 1944 and the description states the 1944–46 window;
 * first_published_year stays NULL.
 *
 * Usage:
 *   npx tsx --env-file=.env.local scripts/import-finland-1944.ts <seed>            # dry-run
 *   npx tsx --env-file=.env.local scripts/import-finland-1944.ts <seed> --apply
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Client } from 'pg'
import { newPgClient } from '../src/lib/wikipedia/importer'
import {
  commitParsedRow,
  commitNewBanForBook,
  type CommitInput,
  type AddBanInput,
} from '../src/lib/imports/review-commit'
import { slugify } from '../src/lib/imports/slugify'

type SeedRow = {
  source_row_n: number
  title: string
  authors: string[]
  author_raw: string
  author_collective: boolean
  author_org: string | null
  author_partial: boolean
  libraries_count: number
  country_code: string
  scope_slug: string
  action_type: string
  reason_slug: string
  title_english_meaningful: string | null
  skip_reason: string | null
  source_name: string
  source_url: string
}

const SOURCE_TYPE = 'academic'
const BAN_STATUS = 'historical' as const
const BAN_YEAR = 1944
const INCLUSION_RATIONALE =
  'Withdrawn from Finnish public libraries in 1944–46 on the orders of the Allied Control Commission ' +
  'and at the initiative of the Ministry of Justice (literature hostile to the Soviet Union), as documented ' +
  'title by title in Kai Ekholm, "Kielletyt kirjat 1944–1946" (University of Jyväskylä).'

const APPLY = process.argv.includes('--apply')
const fileArg = process.argv.slice(2).find((a) => !a.startsWith('--'))
const today = new Date().toISOString().slice(0, 10)
const FILE = resolve(__dirname, '..', fileArg ?? `data/finland-1944-46-${today}.json`)

function banDescription(r: SeedRow): string {
  return (
    'Withdrawn from Finnish public libraries between 1944 and 1946, on the orders of the Allied Control ' +
    'Commission and at the initiative of the Ministry of Justice, as literature hostile to the Soviet Union. ' +
    `Ekholm records the title as withdrawn in ${r.libraries_count} of 403 communities. ` +
    'Libraries received no official list, so the selection varied between communities. ' +
    'The ban year (1944) marks the start of the 1944–46 campaign; no per-title year is recorded.'
  )
}

const normName = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()

function authorsAgree(rowAuthors: string[], bookAuthors: string[]): boolean {
  for (const ra of rowAuthors) {
    const a = normName(ra)
    if (!a) continue
    const aLast = a.split(' ').filter(Boolean).pop() ?? a
    for (const ba of bookAuthors) {
      const b = normName(ba)
      if (!b) continue
      if (a === b) return true
      const bLast = b.split(' ').filter(Boolean).pop() ?? b
      if (aLast.length >= 4 && aLast === bLast) return true
    }
  }
  return false
}

// Books created earlier in THIS run, keyed by their final slug. Lets the
// dry-run faithfully preview in-seed slug collisions (three distinct "Lenine"
// books, same-author re-listings collapsing) that the DB alone can't show
// because nothing is committed in dry-run. In apply mode it also saves a
// round-trip and keeps behaviour identical to dry-run.
type Known = { id: number; authors: string[] }
const runLedger = new Map<string, Known>()
let synthId = 0 // negative synthetic ids for dry-run-created books

async function dbLookup(pg: Client, slug: string): Promise<number | null> {
  const direct = await pg.query<{ id: number }>('select id from books where slug = $1', [slug])
  if (direct.rows.length > 0) return direct.rows[0].id
  const alias = await pg.query<{ book_id: number }>(
    'select book_id from book_slug_aliases where slug = $1',
    [slug],
  )
  return alias.rows.length > 0 ? alias.rows[0].book_id : null
}

async function bookAuthorNames(pg: Client, bookId: number): Promise<string[]> {
  const res = await pg.query<{ display_name: string }>(
    `select a.display_name
       from book_authors ba join authors a on a.id = ba.author_id
      where ba.book_id = $1`,
    [bookId],
  )
  return res.rows.map((r) => r.display_name)
}

// Unified resolution: in-run ledger first, then the DB.
async function lookupBySlug(pg: Client, slug: string): Promise<Known | null> {
  const fromRun = runLedger.get(slug)
  if (fromRun) return fromRun
  const id = await dbLookup(pg, slug)
  if (id === null) return null
  return { id, authors: await bookAuthorNames(pg, id) }
}

async function slugFree(pg: Client, slug: string): Promise<boolean> {
  return !runLedger.has(slug) && (await dbLookup(pg, slug)) === null
}

async function main(): Promise<void> {
  const raw = JSON.parse(readFileSync(FILE, 'utf8')) as { rows: SeedRow[]; source_name: string; source_url: string }
  const rows = raw.rows
  console.log(`\n── Finland 1944–46 import ── ${APPLY ? 'APPLY' : 'DRY-RUN'} — ${rows.length} seed rows`)

  const pg = newPgClient()
  await pg.connect()

  let createdBooks = 0
  let createdBans = 0
  let mergedPt = 0
  let mergedEn = 0
  let reusedBans = 0
  let disambiguated = 0
  let skipped = 0
  const held: Array<SeedRow & { hold_reason: string }> = []

  try {
    for (const r of rows) {
      if (r.skip_reason) { skipped++; continue }
      const holdWhy = r.author_collective ? 'corporate/collective author' : r.authors.length === 0 ? 'no author' : r.author_partial ? 'surname-only/OCR-uncertain author' : null
      if (holdWhy) { held.push({ ...r, hold_reason: holdWhy }); continue }
      const authors = r.authors
      const ptSlug = slugify(r.title)
      if (!ptSlug) {
        skipped++
        console.log(`\n[${r.source_row_n}] ${r.title} — SKIP (empty slug)`)
        continue
      }

      // 1. Finnish-title slug, author-verified
      let mergeId: number | null = null
      let mergeKind: 'pt' | 'en' | null = null
      let ptHit = await lookupBySlug(pg, ptSlug)
      if (!(ptHit && authorsAgree(authors, ptHit.authors))) {
        // re-run safety: a previous run may have stored this book under the author-disambiguated slug
        const lastSlug0 = slugify(authors[0]?.split(' ').filter(Boolean).pop() ?? '') || 'x'
        const h2 = await lookupBySlug(pg, `${ptSlug}-${lastSlug0}`)
        if (h2 && authorsAgree(authors, h2.authors)) ptHit = h2
      }
      if (ptHit && authorsAgree(authors, ptHit.authors)) {
        mergeId = ptHit.id
        mergeKind = 'pt'
      }

      // 2. English-title slug (Option A cross-language), author-verified
      if (!mergeId && r.title_english_meaningful) {
        const enSlug = slugify(r.title_english_meaningful)
        if (enSlug) {
          const enHit = await lookupBySlug(pg, enSlug)
          if (enHit && authorsAgree(authors, enHit.authors)) {
            mergeId = enHit.id
            mergeKind = 'en'
          }
        }
      }

      if (mergeId) {
        if (mergeKind === 'en') mergedEn++
        else mergedPt++
        console.log(
          `\n[${r.source_row_n}] ${r.title} — MERGE→book_${mergeId} (${mergeKind === 'en' ? 'cross-lang: ' + r.title_english_meaningful : 'pt-slug'})`,
        )
        if (!APPLY) continue
        const add: AddBanInput = {
          book_id: mergeId,
          country_code: r.country_code,
          scope_slug: r.scope_slug,
          action_type: 'banned',
          ban_status: BAN_STATUS,
          year: BAN_YEAR,
          reason_slug: r.reason_slug,
          description_ban: banDescription(r),
          source_url: r.source_url,
          source_name: r.source_name,
          source_type: SOURCE_TYPE,
        }
        const res = await commitNewBanForBook(add, pg)
        if (res.created) { createdBans++; console.log(`   + ban_${res.ban_id}`) }
        else { reusedBans++; console.log(`   = reused ban_${res.ban_id}`) }
        continue
      }

      // 3. NEW book — disambiguate the slug if it collides with a different book.
      // Dup-risk guard: the author already exists in the DB but the title did not match —
      // probably a translated edition of a work we hold. Hold for a human verdict.
      {
        const ax = await pg.query<{ id: number }>(
          `select a.id from authors a join book_authors ba on ba.author_id = a.id
            where lower(a.display_name) = any($1::text[])
              and not exists (select 1 from bans b where b.book_id = ba.book_id and b.country_code = 'FI')
            limit 1`,
          [authors.map((x) => x.toLowerCase())],
        )
        if (ax.rows.length > 0) { held.push({ ...r, hold_reason: 'author already in DB — check for translated-title duplicate' }); continue }
      }
      let overrideSlug: string | null = null
      if (!(await slugFree(pg, ptSlug))) {
        const lastSlug = slugify(authors[0]?.split(' ').filter(Boolean).pop() ?? '') || 'x'
        let cand = `${ptSlug}-${lastSlug}`
        let n = 2
        while (!(await slugFree(pg, cand))) { cand = `${ptSlug}-${lastSlug}-${n++}` }
        overrideSlug = cand
        disambiguated++
      }

      console.log(
        `\n[${r.source_row_n}] ${r.title} — NEW book${overrideSlug ? ` [slug=${overrideSlug}]` : ''}` +
          `\n   ${r.country_code} ${BAN_YEAR} ${r.scope_slug}/${r.action_type}/${r.reason_slug}` +
          `${r.title_english_meaningful ? `  en="${r.title_english_meaningful}"` : ''}` +
          `  author=${authors.join('/')}`,
      )
      const finalSlug = overrideSlug ?? ptSlug
      if (!APPLY) {
        createdBooks++
        createdBans++
        runLedger.set(finalSlug, { id: --synthId, authors })
        continue
      }

      const input: CommitInput = {
        title: r.title,
        title_english_meaningful: r.title_english_meaningful,
        slug_override: overrideSlug,
        authors,
        original_language: null,
        year: BAN_YEAR,
        first_published_year: null,
        country_code: r.country_code,
        scope_slug: r.scope_slug,
        action_type: 'banned',
        ban_status: BAN_STATUS,
        reason_slug: r.reason_slug,
        description_ban: banDescription(r),
        inclusion_rationale: INCLUSION_RATIONALE,
        source_url: r.source_url,
        source_name: r.source_name,
        source_type: SOURCE_TYPE,
      }
      const res = await commitParsedRow(input, pg)
      createdBooks++
      createdBans++
      runLedger.set(finalSlug, { id: res.book_id, authors })
      console.log(`   + book_${res.book_id} + ban_${res.ban_ids[0]}`)
    }

    if (held.length) {
      const f = resolve(__dirname, '..', `data/finland-1944-46-needs-review-${today}.json`)
      writeFileSync(f, JSON.stringify({ held: held.length, rows: held }, null, 1))
      console.log(`\nHeld for review (not imported): ${held.length} → ${f}`)
    }
    const tail =
      `\n${APPLY ? 'Done' : 'Dry-run complete'}. ` +
      `New books: ${createdBooks}, new bans: ${createdBans}. ` +
      `Merged: ${mergedPt} pt-slug + ${mergedEn} cross-lang (${reusedBans} idempotent reuse). ` +
      `Disambiguated slugs: ${disambiguated}. Skipped (not books): ${skipped}. Held: ${held.length}.` +
      (APPLY ? '' : '\nRe-run with --apply.')
    console.log(tail)
  } finally {
    await pg.end()
  }
}

main().catch((err) => {
  console.error('FAILED:', err)
  process.exit(1)
})
