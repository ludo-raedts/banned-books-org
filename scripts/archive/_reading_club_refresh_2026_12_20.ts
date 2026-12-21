/**
 * Reading Club refresh, 2026-12-20.
 *
 * The section had not been touched since June 2026. In the meantime the ban
 * records underneath it were re-verified (rows flagged "Source needed" /
 * "Not a ban"), which left guides and discussion questions citing bans we no
 * longer stand behind, and the theme lists still held books auto-pulled by
 * ban count, among them hate propaganda under "Race and racism".
 *
 * Reads data/reading-club-refresh-2026-12-20.json and, with --apply:
 *   1. backs up every reading-club table + the edited content blocks to
 *      data/reading-club-backup-2026-12-20.json
 *   2. unpublishes (published_at = NULL, row kept) entries that no longer hold up
 *   3. upserts the International and Classics line-ups (new books + order)
 *   4. inserts the replacement theme books
 *   5. sets custom blurbs, repairs four stale discussion questions, corrects
 *      young-readers blurbs and their publisher audience lines/links
 *   6. rewrites seven content blocks (markdown + precomputed html)
 *
 * The ALA challenge counts are a separate step (--step=ala-counts), so they
 * can be re-checked against ALA's page on their own.
 *
 * Usage:
 *   npx tsx --env-file=.env.local scripts/_reading_club_refresh_2026_12_20.ts            (dry-run)
 *   npx tsx --env-file=.env.local scripts/_reading_club_refresh_2026_12_20.ts --apply
 *   npx tsx --env-file=.env.local scripts/_reading_club_refresh_2026_12_20.ts --step=ala-counts [--apply]
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { adminClient } from '../src/lib/supabase'
import { renderContentBlockHtml } from '../src/lib/markdown'
import { flagValue, isApply } from './lib/cli'

const DATA_PATH = 'data/reading-club-refresh-2026-12-20.json'
const BACKUP_PATH = 'data/reading-club-backup-2026-12-20.json'
const EDITOR = 'reading-club-refresh-2026-12-20'
const TABLES = [
  'reading_club_currently_challenged',
  'reading_club_international',
  'reading_club_classics',
  'reading_club_young_readers',
  'reading_club_theme_books',
] as const

type Match = Record<string, string | number>
type TrackEntry = { book_id: number; position: number; featured: boolean; title: string; questions?: string[] }
type Data = {
  ala_counts: { year: number; counts: Record<string, number> }
  unpublish: { table: string; match: Match; title: string; why: string }[]
  international: TrackEntry[]
  classics: TrackEntry[]
  theme_books: { theme_slug: string; book_id: number; position: number; title: string; questions: string[] }[]
  theme_blurbs: { theme_slug: string; book_id: number; title: string; custom_blurb: string }[]
  question_fixes: { table: string; match: Match; column: string; title: string; old_starts: string; new: string; why: string }[]
  blocks: { slug: string; body_markdown: string }[]
  ban_note_fixes?: { ban_id: number; book: string; country: string; why: string; old: string; new: string }[]
  young_reader_blurb_fixes?: { book_id: number; title: string; why: string; old: string; new: string }[]
  young_reader_audience?: { book_id: number; title: string; audience_as_published: string; audience_source_url: string }[]
}

const db = adminClient()
const apply = isApply()
const step = flagValue('step')
const WEAK = /^\s*(source needed|not a ban)\b/i

function fail(msg: string): never {
  console.error(`✗ ${msg}`)
  process.exit(1)
}

function checkQuestions(label: string, qs: string[], min: number) {
  if (qs.length < min || qs.length > 15) fail(`${label}: ${qs.length} questions (want ${min}–15)`)
  if (new Set(qs).size !== qs.length) fail(`${label}: duplicate question`)
  for (const q of qs) {
    if (q.length < 40) fail(`${label}: question too short: "${q}"`)
    if (!q.trim().endsWith('?')) fail(`${label}: does not end in a question: "${q.slice(-60)}"`)
  }
}

// Every book we add must be presentable and must have at least one ban row
// that is not an audit note — the whole point of this refresh.
async function checkBook(bookId: number, title: string) {
  const { data: b, error } = await db
    .from('books')
    .select('id, title, slug, cover_url, description_book')
    .eq('id', bookId)
    .maybeSingle()
  if (error) fail(`book ${bookId}: ${error.message}`)
  if (!b) fail(`book ${bookId} (${title}) not found`)
  if (b.title.toLowerCase() !== title.toLowerCase()) fail(`book ${bookId}: expected "${title}", found "${b.title}"`)
  if (!b.cover_url) fail(`book ${bookId} (${title}) has no cover`)
  if (!b.description_book || b.description_book.length < 100) fail(`book ${bookId} (${title}) has no usable description`)
  const { data: bans, error: e2 } = await db.from('bans').select('description').eq('book_id', bookId).limit(1000)
  if (e2) fail(`bans ${bookId}: ${e2.message}`)
  const solid = (bans ?? []).filter(x => !WEAK.test(x.description ?? '')).length
  if (solid === 0) fail(`book ${bookId} (${title}) has no confirmed ban row`)
  return solid
}

async function publishedCount(table: string): Promise<number> {
  const { count, error } = await db.from(table).select('*', { count: 'exact', head: true }).not('published_at', 'is', null)
  if (error) fail(`${table}: ${error.message}`)
  return count ?? 0
}

async function report(label: string) {
  const parts: string[] = []
  for (const t of TABLES) parts.push(`${t.replace('reading_club_', '')}=${await publishedCount(t)}`)
  console.log(`${label} (published rows): ${parts.join('  ')}`)
}

function withMatch<T extends { eq: (k: string, v: string | number) => T }>(q: T, match: Match): T {
  let out = q
  for (const [k, v] of Object.entries(match)) out = out.eq(k, v)
  return out
}

async function runAlaCounts(data: Data) {
  const { year, counts } = data.ala_counts
  console.log(`ALA challenge counts for edition ${year}:`)
  let changed = 0
  for (const [pos, n] of Object.entries(counts)) {
    const { data: row, error } = await db
      .from('reading_club_currently_challenged')
      .select('title, challenge_count')
      .eq('year', year)
      .eq('position', Number(pos))
      .maybeSingle()
    if (error || !row) fail(`cc ${year}/${pos}: ${error?.message ?? 'row missing'}`)
    const same = row.challenge_count === n
    console.log(`  #${pos} ${row.title}: ${row.challenge_count ?? 'null'} → ${n}${same ? ' (unchanged)' : ''}`)
    if (same) continue
    changed++
    if (apply) {
      const { error: e } = await db
        .from('reading_club_currently_challenged')
        .update({ challenge_count: n, updated_at: new Date().toISOString() })
        .eq('year', year)
        .eq('position', Number(pos))
      if (e) fail(`cc ${year}/${pos}: ${e.message}`)
    }
  }
  console.log(`${apply ? 'Updated' : 'Would update'} ${changed} row(s).`)
}

async function main() {
  const data = JSON.parse(readFileSync(DATA_PATH, 'utf8')) as Data
  console.log(apply ? '— APPLY —' : '— DRY-RUN (no writes) —')

  if (step === 'ala-counts') {
    await runAlaCounts(data)
    return
  }
  if (step) fail(`unknown --step=${step}`)

  // ── Pre-flight ────────────────────────────────────────────────────────────
  for (const e of [...data.international, ...data.classics]) {
    const solid = await checkBook(e.book_id, e.title)
    if (e.questions) checkQuestions(e.title, e.questions, 6)
    console.log(`  ok  ${e.title} — ${solid} confirmed ban row(s)${e.questions ? `, ${e.questions.length} new questions` : ''}`)
  }
  for (const e of data.theme_books) {
    const solid = await checkBook(e.book_id, e.title)
    checkQuestions(`${e.theme_slug}/${e.title}`, e.questions, 5)
    console.log(`  ok  ${e.theme_slug} · ${e.title} — ${solid} confirmed ban row(s), ${e.questions.length} questions`)
  }
  for (const b of data.blocks) {
    const { data: row, error } = await db.from('content_blocks').select('slug, status').eq('slug', b.slug).maybeSingle()
    if (error || !row) fail(`content block ${b.slug}: ${error?.message ?? 'missing'}`)
    if (row.status !== 'published') fail(`content block ${b.slug} is ${row.status}, expected published`)
  }

  await report('Before')

  // ── 1. Backup ─────────────────────────────────────────────────────────────
  if (apply && !existsSync(BACKUP_PATH)) {
    const backup: Record<string, unknown> = { taken_at: new Date().toISOString() }
    for (const t of TABLES) {
      const { data: rows, error } = await db.from(t).select('*').limit(1000)
      if (error) fail(`backup ${t}: ${error.message}`)
      backup[t] = rows
    }
    const { data: blocks, error } = await db.from('content_blocks').select('*').in('slug', data.blocks.map(b => b.slug))
    if (error) fail(`backup content_blocks: ${error.message}`)
    backup.content_blocks = blocks
    writeFileSync(BACKUP_PATH, JSON.stringify(backup, null, 1))
    console.log(`Backup → ${BACKUP_PATH}`)
  }

  const now = new Date().toISOString()
  const tally = { unpublished: 0, inserted: 0, reordered: 0, themeInserted: 0, blurbs: 0, questionFixes: 0, blocks: 0, audience: 0, banNotes: 0 }

  // ── 2. Unpublish ──────────────────────────────────────────────────────────
  // Unpublished rows are parked at position 90+ so they never share a slot with
  // a live row; an editor who republishes one picks its place again.
  for (const [i, u] of data.unpublish.entries()) {
    const parked = 90 + i
    const { data: row, error } = await withMatch(db.from(u.table).select('published_at, position'), u.match).maybeSingle()
    if (error) fail(`${u.table} ${u.title}: ${error.message}`)
    if (!row) fail(`${u.table} ${u.title}: row not found`)
    if (row.published_at == null && row.position >= 90) { console.log(`  ·  already unpublished: ${u.title}`); continue }
    console.log(`  −  unpublish ${u.table.replace('reading_club_', '')} · ${u.title} — ${u.why}`)
    tally.unpublished++
    if (apply) {
      const { error: e } = await withMatch(db.from(u.table).update({ published_at: null, featured: false, position: parked, updated_at: now }), u.match)
      if (e) fail(`${u.table} ${u.title}: ${e.message}`)
    }
  }

  // ── 3. International + Classics line-ups ──────────────────────────────────
  for (const [table, entries] of [['reading_club_international', data.international], ['reading_club_classics', data.classics]] as const) {
    for (const e of entries) {
      const { data: row, error } = await db.from(table).select('position, featured, published_at').eq('book_id', e.book_id).maybeSingle()
      if (error) fail(`${table} ${e.title}: ${error.message}`)
      if (!row) {
        if (!e.questions) fail(`${table} ${e.title}: new row without questions`)
        console.log(`  +  ${table.replace('reading_club_', '')} #${e.position} ${e.title}`)
        tally.inserted++
        if (apply) {
          const { error: ins } = await db.from(table).insert({
            book_id: e.book_id, position: e.position, featured: e.featured,
            discussion_questions: e.questions, published_at: now,
          })
          if (ins) fail(`${table} ${e.title}: ${ins.message}`)
        }
        continue
      }
      // Row already there (earlier run, or a pre-existing entry): its questions
      // are left alone, only position/featured are brought in line.
      if (row.position === e.position && row.featured === e.featured) continue
      console.log(`  ~  ${table.replace('reading_club_', '')} ${e.title}: #${row.position}→#${e.position}${row.featured !== e.featured ? `, featured ${row.featured}→${e.featured}` : ''}`)
      tally.reordered++
      if (apply) {
        const { error: up } = await db.from(table).update({ position: e.position, featured: e.featured, updated_at: now }).eq('book_id', e.book_id)
        if (up) fail(`${table} ${e.title}: ${up.message}`)
      }
    }
  }

  // ── 4. Theme replacements ─────────────────────────────────────────────────
  for (const e of data.theme_books) {
    const { data: row, error } = await db
      .from('reading_club_theme_books').select('book_id')
      .eq('theme_slug', e.theme_slug).eq('book_id', e.book_id).maybeSingle()
    if (error) fail(`theme ${e.title}: ${error.message}`)
    if (row) { console.log(`  ·  already on ${e.theme_slug}: ${e.title}`); continue }
    console.log(`  +  theme ${e.theme_slug} #${e.position} ${e.title}`)
    tally.themeInserted++
    if (apply) {
      const { error: ins } = await db.from('reading_club_theme_books').insert({
        theme_slug: e.theme_slug, book_id: e.book_id, position: e.position,
        discussion_questions: e.questions, published_at: now,
      })
      if (ins) fail(`theme ${e.title}: ${ins.message}`)
    }
  }

  // ── 5. Blurbs + question repairs ──────────────────────────────────────────
  for (const b of data.theme_blurbs) {
    const { data: row, error } = await db
      .from('reading_club_theme_books').select('custom_blurb')
      .eq('theme_slug', b.theme_slug).eq('book_id', b.book_id).maybeSingle()
    if (error || !row) fail(`blurb ${b.title}: ${error?.message ?? 'row missing'}`)
    if (row.custom_blurb === b.custom_blurb) continue
    console.log(`  ~  blurb ${b.theme_slug} · ${b.title}`)
    tally.blurbs++
    if (apply) {
      const { error: up } = await db.from('reading_club_theme_books')
        .update({ custom_blurb: b.custom_blurb, updated_at: now })
        .eq('theme_slug', b.theme_slug).eq('book_id', b.book_id)
      if (up) fail(`blurb ${b.title}: ${up.message}`)
    }
  }

  for (const f of data.question_fixes) {
    const { data: row, error } = await withMatch(db.from(f.table).select(f.column), f.match).maybeSingle()
    if (error || !row) fail(`fix ${f.title}: ${error?.message ?? 'row missing'}`)
    const current = ((row as unknown as Record<string, unknown>)[f.column] ?? []) as string[]
    if (current.includes(f.new)) { console.log(`  ·  already repaired: ${f.title}`); continue }
    const idx = current.findIndex(q => q.startsWith(f.old_starts))
    if (idx < 0) fail(`fix ${f.title}: the question to replace was not found`)
    const next = [...current]
    next[idx] = f.new
    console.log(`  ~  question ${idx + 1} of ${f.title} — ${f.why}`)
    tally.questionFixes++
    if (apply) {
      const { error: up } = await withMatch(db.from(f.table).update({ [f.column]: next, updated_at: now }), f.match)
      if (up) fail(`fix ${f.title}: ${up.message}`)
    }
  }

  // Two ban rows whose description is a verification note about the film, not
  // the book, but worded outside the "Not a ban:" convention every reader of
  // bans.description relies on. Only the wording changes.
  for (const f of data.ban_note_fixes ?? []) {
    const { data: row, error } = await db.from('bans').select('description').eq('id', f.ban_id).maybeSingle()
    if (error || !row) fail(`ban ${f.ban_id}: ${error?.message ?? 'row missing'}`)
    if (row.description === f.new) { console.log(`  ·  ban note already normalised: ${f.book} ${f.country}`); continue }
    if (row.description !== f.old) fail(`ban ${f.ban_id}: description changed since this fix was written`)
    console.log(`  ~  ban note · ${f.book} ${f.country} (#${f.ban_id}) — ${f.why}`)
    tally.banNotes++
    if (apply) {
      const { error: up } = await db.from('bans').update({ description: f.new }).eq('id', f.ban_id)
      if (up) fail(`ban ${f.ban_id}: ${up.message}`)
    }
  }

  // Young-readers blurbs: sentence-level corrections where the blurb claimed
  // more than our ban record (or any source we could find) supports.
  for (const f of data.young_reader_blurb_fixes ?? []) {
    const { data: row, error } = await db.from('reading_club_young_readers').select('custom_blurb').eq('book_id', f.book_id).maybeSingle()
    if (error || !row) fail(`blurb ${f.title}: ${error?.message ?? 'row missing'}`)
    const current: string = row.custom_blurb ?? ''
    if (current.includes(f.new)) { console.log(`  ·  blurb already corrected: ${f.title}`); continue }
    if (!current.includes(f.old)) fail(`blurb ${f.title}: the passage to replace was not found`)
    console.log(`  ~  young-readers blurb · ${f.title} — ${f.why}`)
    tally.blurbs++
    if (apply) {
      const { error: up } = await db.from('reading_club_young_readers')
        .update({ custom_blurb: current.replace(f.old, f.new), updated_at: now }).eq('book_id', f.book_id)
      if (up) fail(`blurb ${f.title}: ${up.message}`)
    }
  }

  // Young-readers audience line + publisher link, re-read from the publisher's
  // own page. Several stored links were dead or pointed at another book.
  for (const a of data.young_reader_audience ?? []) {
    const { data: row, error } = await db.from('reading_club_young_readers')
      .select('audience_as_published, audience_source_url').eq('book_id', a.book_id).maybeSingle()
    if (error || !row) fail(`audience ${a.title}: ${error?.message ?? 'row missing'}`)
    if (row.audience_as_published === a.audience_as_published && row.audience_source_url === a.audience_source_url) continue
    console.log(`  ~  audience · ${a.title}: "${row.audience_as_published}" → "${a.audience_as_published}"${row.audience_source_url !== a.audience_source_url ? ' (new link)' : ''}`)
    tally.audience++
    if (apply) {
      const { error: up } = await db.from('reading_club_young_readers')
        .update({ audience_as_published: a.audience_as_published, audience_source_url: a.audience_source_url, updated_at: now })
        .eq('book_id', a.book_id)
      if (up) fail(`audience ${a.title}: ${up.message}`)
    }
  }

  // ── 6. Content blocks ─────────────────────────────────────────────────────
  for (const b of data.blocks) {
    const { data: row, error } = await db.from('content_blocks').select('body_markdown').eq('slug', b.slug).maybeSingle()
    if (error || !row) fail(`block ${b.slug}: ${error?.message ?? 'missing'}`)
    if (row.body_markdown === b.body_markdown) continue
    console.log(`  ~  content block ${b.slug} (${row.body_markdown?.length ?? 0} → ${b.body_markdown.length} chars)`)
    tally.blocks++
    if (apply) {
      const { error: up } = await db.from('content_blocks').update({
        body_markdown: b.body_markdown,
        body_html: renderContentBlockHtml(b.body_markdown),
        last_edited_by: EDITOR,
        last_edited_at: now,
      }).eq('slug', b.slug)
      if (up) fail(`block ${b.slug}: ${up.message}`)
    }
  }

  if (apply) await report('After')
  console.log(`\n${apply ? 'Applied' : 'Would apply'}: unpublished ${tally.unpublished}, new track rows ${tally.inserted}, reordered ${tally.reordered}, new theme rows ${tally.themeInserted}, blurbs ${tally.blurbs}, questions repaired ${tally.questionFixes}, audience lines ${tally.audience}, ban notes ${tally.banNotes}, content blocks ${tally.blocks}.`)
  if (!apply) console.log('Dry-run only. Re-run with --apply to write.')
}

main().catch(e => { console.error(e); process.exit(1) })
