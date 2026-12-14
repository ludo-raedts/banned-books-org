#!/usr/bin/env tsx
/**
 * Build the FREE sample of the paid dataset → public/dataset-sample.json.
 *
 * Shown on /dataset so a buyer can see exactly what the full dataset adds
 * (prose, ISBN, cover URL, bios, sources) before paying. Same record shape as
 * the paid dataset.json (shared buildDenormalisedJson), so it is a true sample.
 *
 * Selection: the most widely banned real titles (distinct countries) that have
 * a book description, ISBN-13 and cover URL, written by an author with a bio.
 * Deterministic for a given catalogue state; re-run after big enrichment waves.
 *
 *   pnpm tsx scripts/build-dataset-sample.ts            # dry run, prints picks
 *   pnpm tsx scripts/build-dataset-sample.ts --apply    # writes the file
 */
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  fetchAll, makeAdminClient, buildDenormalisedJson, type Row,
} from './lib/dataset-io'

const SAMPLE_SIZE = 20
const EXAMPLE_SLUG = '1984'
const APPLY = process.argv.includes('--apply')

const BOOK_COLUMNS = [
  'id', 'slug', 'title', 'original_language', 'first_published_year',
  'isbn13', 'openlibrary_work_id', 'gutenberg_id', 'genres',
  'description_book', 'description_ban', 'censorship_context', 'extended_context',
  'warning_level', 'cover_url', 'title_native', 'title_native_script',
  'title_transliterated', 'title_english_meaningful', 'archive_org_id',
  'data_quality_status', 'is_blanket_works',
].join(',')
const AUTHOR_COLUMNS = 'id, slug, display_name, bio, name_native, name_transliterated, name_english, original_language, is_placeholder'
const BAN_COLUMNS = 'id, book_id, country_code, scope_id, action_type, status, region, institution, year_started, year_ended, actor, description, confidence'

async function main() {
  const supabase = makeAdminClient()

  // 1. Rank books by distinct banning countries (light columns only).
  const banLite = await fetchAll(supabase, 'bans', 'id, book_id, country_code', 'id')
  const countries = new Map<number, Set<string>>()
  for (const b of banLite) {
    const id = Number(b.book_id)
    const set = countries.get(id) ?? new Set<string>()
    set.add(String(b.country_code))
    countries.set(id, set)
  }
  const ranked = [...countries.entries()].sort((a, b) => b[1].size - a[1].size || a[0] - b[0]).slice(0, 400)
  const candidateIds = ranked.map(([id]) => id)

  // 2. Candidate books with the enrichment the sample is meant to show.
  const books = (await fetchAll(supabase, 'books', BOOK_COLUMNS, 'id', 100, { column: 'id', values: candidateIds }))
    .filter((b) => b.description_book && b.isbn13 && b.cover_url && b.is_blanket_works !== true)
  const bookAuthors = await fetchAll(supabase, 'book_authors', 'book_id, author_id, role', 'book_id,author_id', 1000,
    { column: 'book_id', values: books.map((b) => b.id as number) })
  const authors = await fetchAll(supabase, 'authors', AUTHOR_COLUMNS, 'id', 200,
    { column: 'id', values: [...new Set(bookAuthors.map((r) => r.author_id as number))] })
  const bioByAuthor = new Map(authors.map((a) => [String(a.id), a.bio as string | null]))
  const withBio = new Set(
    bookAuthors.filter((ba) => bioByAuthor.get(String(ba.author_id))).map((ba) => String(ba.book_id)),
  )

  const rank = new Map(ranked.map(([id, set], i) => [id, { i, n: set.size }]))
  const picked = books
    .filter((b) => withBio.has(String(b.id)))
    .sort((a, b) => rank.get(Number(a.id))!.i - rank.get(Number(b.id))!.i)
    .slice(0, SAMPLE_SIZE)

  console.log(`Picked ${picked.length} of ${books.length} eligible candidates:`)
  for (const b of picked) console.log(`  ${String(rank.get(Number(b.id))!.n).padStart(3)} countries · ${b.title}`)
  if (picked.length < SAMPLE_SIZE) console.warn(`! fewer than ${SAMPLE_SIZE} eligible books`)

  // 3. Resolve the full records for just these books.
  const ids = picked.map((b) => b.id as number)
  const pickedBA = bookAuthors.filter((r) => ids.includes(r.book_id as number))
  const pickedAuthors = authors.filter((a) => pickedBA.some((r) => r.author_id === a.id))
  const bans = await fetchAll(supabase, 'bans', BAN_COLUMNS, 'id', 200, { column: 'book_id', values: ids })
  const banIds = bans.map((b) => b.id as number)
  const [reasonLinks, sourceLinks, countryRows, reasons, scopes] = await Promise.all([
    fetchAll(supabase, 'ban_reason_links', 'ban_id, reason_id', 'ban_id,reason_id', 1000, { column: 'ban_id', values: banIds }),
    fetchAll(supabase, 'ban_source_links', 'ban_id, source_id, locator', 'ban_id,source_id', 1000, { column: 'ban_id', values: banIds }),
    fetchAll(supabase, 'countries', 'code, name_en, slug, description', 'code'),
    fetchAll(supabase, 'reasons', 'id, slug, label_en, description', 'id'),
    fetchAll(supabase, 'scopes', 'id, slug, label_en', 'id'),
  ])
  const sources = await fetchAll(supabase, 'ban_sources', 'id, source_name, source_url, source_type, accessed_at, verification_status', 'id', 200,
    { column: 'id', values: [...new Set(sourceLinks.map((l) => l.source_id as number))] })

  const full = buildDenormalisedJson({
    books: picked, authors: pickedAuthors, bookAuthors: pickedBA, bans,
    banReasonLinks: reasonLinks, banSourceLinks: sourceLinks,
    countries: countryRows, reasons, scopes, sources,
    registers: { lists: [], entries: [] },
  })

  // The paid dataset.json keeps bios in authors.csv / the SQLite authors table;
  // inline them here so the sample shows them next to the book.
  const bookBio = (bookId: unknown) =>
    pickedBA
      .filter((r) => r.book_id === bookId)
      .map((r) => bioByAuthor.get(String(r.author_id)))
      .filter(Boolean)
  const sample = {
    metadata: {
      sample: true,
      generated_at: new Date().toISOString(),
      source: 'https://www.banned-books.org/dataset',
      about: `${picked.length} of the most widely banned titles, in the exact record shape of the full dataset's dataset.json.`,
      note: 'In the full dataset, author bios live in authors.csv and the SQLite authors table; they are inlined here as author_bios for readability.',
      license: 'Free to inspect and evaluate. Not licensed for redistribution — see the full dataset for usage rights.',
    },
    books: (full.books as Row[]).map((b, i) => ({ ...b, author_bios: bookBio(picked[i].id) })),
  }
  const json = JSON.stringify(sample, null, 2)
  console.log(`Sample size: ${(json.length / 1024).toFixed(0)} KB`)

  if (!APPLY) { console.log('Dry run — pass --apply to write public/dataset-sample.json'); return }
  writeFileSync(join(process.cwd(), 'public', 'dataset-sample.json'), json + '\n', 'utf8')
  console.log('✓ wrote public/dataset-sample.json')

  // One compact record for the /dataset page (the page must not bundle the whole
  // sample). Bans are trimmed to the first two; the page says so.
  const ex = sample.books.find((b) => (b as Row).slug === EXAMPLE_SLUG) ?? sample.books[0]
  const exBans = ((ex as Row).bans as unknown[]) ?? []
  const example = { ...ex, bans_total: exBans.length, bans: exBans.slice(0, 2) }
  writeFileSync(join(process.cwd(), 'src', 'lib', 'dataset-sample-example.json'), JSON.stringify(example, null, 2) + '\n', 'utf8')
  console.log('✓ wrote src/lib/dataset-sample-example.json')
}

main().catch((e) => { console.error(e); process.exit(1) })
