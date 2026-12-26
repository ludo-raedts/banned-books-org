// Single-entry data layer for the Reading Club. Powers the per-book HTML
// detail page (/reading-club/<track>/<slug>) and the per-book PDF download.
// Each track has its own override table; the shared part is the book +
// bans + reasons join and the universal-questions content block.

import { adminClient, serverClient } from './supabase'
import { reasonPhrase } from './reason-phrases'
import { alaDataYear, alaRankLabel } from './reading-club-data'

// ── Public shape ────────────────────────────────────────────────────────────

export type ReadingClubBanRow = {
  countryCode: string
  countryName: string
  yearStarted: number | null
  yearEnded: number | null
  status: string
  description: string | null
  reasons: string[]      // slugs
  reasonPhrases: string[] // human noun phrases
  // Upstream citations for this ban (PEN America, Wikipedia, etc.).
  sources: { name: string; url: string }[]
  // How many raw ban records are folded into this row. A country with many
  // near-identical district-level records (the US school feeds) is shown as
  // ONE row with a generated summary instead of dozens of bare year lines.
  recordCount: number
  // Of those records, how many are still in force.
  activeCount: number
  // Up to two documented cases from the folded records, shown under the
  // summary so a group has something concrete to talk about.
  highlights: string[]
  // The record carries an audit note instead of a ban account ("Source
  // needed: …" / "Not a ban: …"). Shown last and never counted in the summary.
  weak: boolean
}

export type ReadingClubAuthor = {
  displayName: string
  bio: string | null
  birthYear: number | null
  deathYear: number | null
  birthCountry: string | null
  photoUrl: string | null
}

export type ReadingClubDetail = {
  track: 'international' | 'classics' | 'by-theme' | 'currently-challenged' | 'young-readers'
  trackLabel: string
  trackHref: string
  themeSlug?: string
  themeName?: string

  book: {
    id: number | null
    slug: string | null
    title: string
    authors: string[]
    description: string | null
    coverUrl: string | null
    isbn13: string | null
    firstPublishedYear: number | null
  }

  // Full author records (bio, dates, country, photo) — surfaced as an
  // "About the author" section on the detail page + PDF. Comes from the
  // `authors` table; empty when the book has no curated author records.
  authorRecords: ReadingClubAuthor[]

  customBlurb: string | null
  discussionQuestions: string[]
  bans: ReadingClubBanRow[]
  banSummary: string | null

  universalQuestions: string[]

  // Currently-Challenged-only: surfaced on the detail page so book-club
  // groups can see the ALA challenge total and link back to the source.
  challengeCount?: number | null
  sourceUrl?: string | null
  // `year` is the edition (release) year used in the URL; `dataYear` is the
  // calendar year the challenges were recorded in. `rankLabel` is the rank as
  // ALA published it, ties included ("5 (tie)").
  year?: number
  position?: number
  dataYear?: number
  rankLabel?: string

  // Young-Readers-only. `audienceAsPublished` is the publisher's audience
  // categorization (citation, not our judgement). `discussionQuestionsBan`
  // is the second question set that distinguishes this track from the
  // others — it asks why people tried to keep this book from children.
  audienceAsPublished?: string | null
  audienceSourceUrl?: string | null
  discussionQuestionsBan?: string[]
}

// ── Shared joins ────────────────────────────────────────────────────────────

const BOOK_DETAIL_JOIN = `
  books(
    id, title, slug, cover_url, description_book, isbn13, first_published_year,
    book_authors(authors(display_name, bio, birth_year, death_year, birth_country, photo_url)),
    bans(
      country_code, year_started, year_ended, status, description,
      region, action_type,
      countries(name_en),
      ban_reason_links(reasons(slug)),
      ban_source_links(ban_sources(source_name, source_url))
    )
  )
`

type AuthorRow = {
  display_name: string
  bio: string | null
  birth_year: number | null
  death_year: number | null
  birth_country: string | null
  photo_url: string | null
}

type JoinedBookDetail = {
  id: number
  title: string
  slug: string
  cover_url: string | null
  description_book: string | null
  isbn13: string | null
  first_published_year: number | null
  book_authors: { authors: AuthorRow | null }[] | null
  bans: Array<{
    country_code: string
    year_started: number | null
    year_ended: number | null
    status: string
    description: string | null
    region?: string | null
    action_type?: string | null
    countries: { name_en: string } | null
    ban_reason_links: { reasons: { slug: string } | null }[] | null
    ban_source_links: { ban_sources: { source_name: string; source_url: string } | null }[] | null
  }> | null
} | null

function projectAuthors(b: JoinedBookDetail): ReadingClubAuthor[] {
  if (!b?.book_authors) return []
  return b.book_authors
    .map(ba => ba.authors)
    .filter((a): a is AuthorRow => !!a)
    .map(a => ({
      displayName: a.display_name,
      bio: a.bio?.trim() || null,
      birthYear: a.birth_year,
      deathYear: a.death_year,
      birthCountry: a.birth_country?.trim() || null,
      photoUrl: a.photo_url,
    }))
}

function projectBook(b: JoinedBookDetail): ReadingClubDetail['book'] {
  if (!b) {
    return {
      id: null, slug: null, title: '', authors: [], description: null,
      coverUrl: null, isbn13: null, firstPublishedYear: null,
    }
  }
  const authors = (b.book_authors ?? [])
    .map(ba => ba.authors?.display_name)
    .filter((s): s is string => !!s)
  return {
    id: b.id,
    slug: b.slug,
    title: b.title,
    authors,
    description: b.description_book,
    coverUrl: b.cover_url,
    isbn13: b.isbn13,
    firstPublishedYear: b.first_published_year,
  }
}

function pickLonger(a: string | null, b: string | null): string | null {
  const sa = a?.trim() ?? ''
  const sb = b?.trim() ?? ''
  if (sa.length >= sb.length) return sa || null
  return sb || null
}

function dedupeSources(arr: { name: string; url: string }[]): { name: string; url: string }[] {
  const seen = new Set<string>()
  const out: { name: string; url: string }[] = []
  for (const s of arr) {
    const key = `${s.name}|${s.url}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push(s)
  }
  return out
}

// Aggregate every unique source across a ban list — used for the
// citation/attribution block at the bottom of the detail page + PDF.
// Rows are already ordered strongest-first, and within a folded row the
// sources are ordered by how many records cite them, so the head of this
// list is the handful of sources that carry most of the record.
export function aggregateSources(bans: ReadingClubBanRow[]): { name: string; url: string }[] {
  return dedupeSources(bans.flatMap(b => b.sources))
}

// The detail page and the PDF list at most this many sources; the full set
// lives on /books/<slug>. A heavily challenged US title can carry 20+
// district-level source URLs, which buried the guide and broke the PDF layout.
export const READING_CLUB_MAX_SOURCES = 8

// A country with this many records or more is folded into one summary row.
const FOLD_THRESHOLD = 4

// Audit notes written by the source-verification pass. They are honest
// statements about the record, but they are not ban accounts.
function isWeakDescription(d: string | null): boolean {
  return !!d && /^\s*(unconfirmed:|source needed\b|not a ban\b)/i.test(d)
}

function plural(n: number, one: string, many: string): string {
  return `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`
}

type RawBan = NonNullable<NonNullable<JoinedBookDetail>['bans']>[number]

function foldCountry(countryCode: string, countryName: string, rows: RawBan[]): ReadingClubBanRow {
  const years = rows.map(r => r.year_started).filter((y): y is number => y != null)
  const first = years.length > 0 ? Math.min(...years) : null
  const last = years.length > 0 ? Math.max(...years) : null
  const activeCount = rows.filter(r => r.status === 'active').length

  const reasonCount = new Map<string, number>()
  const sourceCount = new Map<string, { name: string; url: string; n: number }>()
  for (const r of rows) {
    for (const l of r.ban_reason_links ?? []) {
      const slug = l.reasons?.slug
      if (slug) reasonCount.set(slug, (reasonCount.get(slug) ?? 0) + 1)
    }
    for (const l of r.ban_source_links ?? []) {
      const src = l.ban_sources
      if (!src) continue
      const key = `${src.source_name}|${src.source_url}`
      const cur = sourceCount.get(key)
      if (cur) cur.n++
      else sourceCount.set(key, { name: src.source_name, url: src.source_url, n: 1 })
    }
  }
  const reasons = [...reasonCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([slug]) => slug)
  const sources = [...sourceCount.values()].sort((a, b) => b.n - a.n).map(({ name, url }) => ({ name, url }))

  const act = (t: string) => rows.filter(r => r.action_type === t).length
  const parts: string[] = []
  if (act('banned') + act('removed') > 0) parts.push(plural(act('banned') + act('removed'), 'removal', 'removals'))
  if (act('restricted') > 0) parts.push(plural(act('restricted'), 'restriction', 'restrictions'))
  if (act('challenged') > 0) parts.push(plural(act('challenged'), 'challenge', 'challenges'))
  if (act('blocked') > 0) parts.push(plural(act('blocked'), 'blocked edition', 'blocked editions'))
  const regions = new Set(rows.map(r => r.region?.trim()).filter((x): x is string => !!x))
  const regionWord = countryCode === 'US' ? ['state', 'states'] : ['region', 'regions']
  let description = `${plural(rows.length, 'documented action', 'documented actions')}`
  if (parts.length > 0) description += ` (${parts.join(', ')})`
  if (regions.size > 1) description += ` across ${plural(regions.size, regionWord[0], regionWord[1])}`
  description += '.'
  if (activeCount > 0 && activeCount < rows.length) description += ` ${activeCount.toLocaleString('en-US')} are still in force.`
  else if (activeCount === rows.length) description += ' All are still in force.'

  // Earliest two written-up cases — the concrete stories behind the count.
  const highlights = rows
    .filter(r => r.description?.trim())
    .sort((a, b) => (a.year_started ?? 9999) - (b.year_started ?? 9999))
    .slice(0, 2)
    .map(r => r.description!.trim())

  return {
    countryCode,
    countryName,
    yearStarted: first,
    yearEnded: last != null && last !== first ? last : null,
    status: activeCount > 0 ? 'active' : rows[0].status,
    description,
    reasons,
    reasonPhrases: reasons.map(s => reasonPhrase(s)),
    sources,
    recordCount: rows.length,
    activeCount,
    highlights,
    weak: false,
  }
}

function projectBans(b: JoinedBookDetail): ReadingClubBanRow[] {
  if (!b?.bans) return []
  const byCountry = new Map<string, RawBan[]>()
  for (const r of b.bans) {
    const list = byCountry.get(r.country_code)
    if (list) list.push(r)
    else byCountry.set(r.country_code, [r])
  }

  const out: ReadingClubBanRow[] = []
  for (const [countryCode, all] of byCountry) {
    const countryName = all[0].countries?.name_en ?? countryCode
    const weakRows = all.filter(r => isWeakDescription(r.description))
    const solidRows = all.filter(r => !isWeakDescription(r.description))

    if (solidRows.length >= FOLD_THRESHOLD) {
      out.push(foldCountry(countryCode, countryName, solidRows))
    }
    const single = solidRows.length >= FOLD_THRESHOLD ? weakRows : all
    // Dedupe entries that share country + start-year + status, keeping the
    // richest description so context isn't lost.
    const groups = new Map<string, ReadingClubBanRow>()
    for (const r of single) {
      const slugs = Array.from(new Set(
        (r.ban_reason_links ?? [])
          .map(l => l.reasons?.slug)
          .filter((s): s is string => !!s),
      ))
      const sources = (r.ban_source_links ?? [])
        .map(l => l.ban_sources)
        .filter((s): s is { source_name: string; source_url: string } => !!s)
        .map(s => ({ name: s.source_name, url: s.source_url }))
      const weak = isWeakDescription(r.description)
      const row: ReadingClubBanRow = {
        countryCode,
        countryName,
        yearStarted: r.year_started,
        yearEnded: r.year_ended != null && r.year_ended !== r.year_started ? r.year_ended : null,
        status: r.status,
        description: r.description?.trim() || null,
        reasons: slugs,
        reasonPhrases: slugs.map(s => reasonPhrase(s)),
        sources,
        recordCount: 1,
        activeCount: r.status === 'active' ? 1 : 0,
        highlights: [],
        weak,
      }
      const key = `${r.year_started ?? ''}|${r.status}|${weak ? 'w' : 's'}`
      const existing = groups.get(key)
      if (!existing) {
        groups.set(key, row)
        continue
      }
      groups.set(key, {
        ...existing,
        description: pickLonger(existing.description, row.description),
        reasons: Array.from(new Set([...existing.reasons, ...row.reasons])),
        reasonPhrases: Array.from(new Set([...existing.reasonPhrases, ...row.reasonPhrases])),
        sources: dedupeSources([...existing.sources, ...row.sources]),
        recordCount: existing.recordCount + 1,
        activeCount: existing.activeCount + row.activeCount,
      })
    }
    out.push(...groups.values())
  }

  // Strongest first: written-up bans, then bare records, then audit notes.
  const tier = (r: ReadingClubBanRow) => (r.weak ? 2 : r.description ? 0 : 1)
  return out.sort((a, b) =>
    tier(a) - tier(b)
    || b.recordCount - a.recordCount
    || (a.yearStarted ?? 9999) - (b.yearStarted ?? 9999)
    || a.countryName.localeCompare(b.countryName),
  )
}

// Some editor-pasted question lists already carry a "1. " / "1) " prefix.
// Strip it so the rendered <ol> / PDF numbered list don't show "1. 1. …".
export function normalizeQuestion(q: string): string {
  return q.replace(/^\s*\d+\s*[.)]\s+/, '').trim()
}

// Country names that read wrong without a definite article in running text.
const ARTICLE_COUNTRIES = new Set([
  'United States', 'United Kingdom', 'Netherlands', 'Philippines', 'Soviet Union',
  'Czech Republic', 'United Arab Emirates', 'Vatican', 'Holy See', 'Dominican Republic',
  'German Democratic Republic', 'Central African Republic', 'Maldives', 'Bahamas', 'Gambia',
])
function inCountry(name: string): string {
  return ARTICLE_COUNTRIES.has(name) ? `the ${name}` : name
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

// Human-readable one-paragraph summary of the ban context. Only records
// that hold up count: rows that carry an audit note ("Unconfirmed:", "Not a
// ban") are listed below the summary but never added to its numbers.
function buildBanSummary(book: ReadingClubDetail['book'], bans: ReadingClubBanRow[]): string | null {
  if (bans.length === 0) return null
  const author = book.authors.join(', ')
  const baseTitle = author ? `${book.title} by ${author}` : book.title

  const solid = bans.filter(b => !b.weak)
  const weakCountries = new Set(bans.filter(b => b.weak).map(b => b.countryName))
  if (solid.length === 0) {
    return `Bans of ${baseTitle} have been reported in ${weakCountries.size === 1 ? inCountry([...weakCountries][0]) : `${weakCountries.size} countries`}, but our source checks have not yet found a record that confirms them. The notes below say what is missing.`
  }

  const countries = Array.from(new Set(solid.map(b => b.countryName)))
  const dated = solid.filter(b => b.yearStarted != null).map(b => b.yearStarted!)
  const earliest = dated.length > 0 ? Math.min(...dated) : null
  const records = solid.reduce((n, b) => n + b.recordCount, 0)
  const active = solid.reduce((n, b) => n + b.activeCount, 0)

  const reasonCount = new Map<string, number>()
  for (const b of solid) for (const r of b.reasons) {
    reasonCount.set(r, (reasonCount.get(r) ?? 0) + b.recordCount)
  }
  const topSlug = [...reasonCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
  const topPhrase = topSlug ? reasonPhrase(topSlug) : null

  const where = countries.length === 1 ? inCountry(countries[0]) : `${countries.length} countries`
  let lead = `${baseTitle} has been banned or restricted in ${where}`
  if (earliest) lead += ` since ${earliest}`
  if (topPhrase) lead += countries.length === 1 ? ` for ${topPhrase}` : `, most often for ${topPhrase}`
  lead += '.'
  if (countries.length >= 3) {
    lead += ` Documented cases include ${joinList(countries.slice(0, 3).map(inCountry))}.`
  }
  if (records > countries.length) {
    lead += ` Our records hold ${records.toLocaleString('en-US')} separate actions`
    lead += active > 0 ? `, ${active.toLocaleString('en-US')} of them still in force.` : '.'
  } else if (active > 0) {
    lead += active === 1 ? ' One ban is still in force.' : ` ${active} bans are still in force.`
  }
  const onlyWeak = [...weakCountries].filter(c => !countries.includes(c))
  if (onlyWeak.length > 0) {
    lead += ` Reported bans in ${onlyWeak.length === 1 ? inCountry(onlyWeak[0]) : `${onlyWeak.length} more countries`} could not be confirmed and are marked as such.`
  }
  return lead
}

// ── Universal questions ────────────────────────────────────────────────────
// The "discussion questions for any banned book" block is stored as HTML
// (typically a <ul><li>…</li></ul>). For both the HTML detail page and the
// PDF we want the items as plain strings.

export async function getUniversalQuestions(): Promise<string[]> {
  const { data } = await serverClient()
    .from('content_blocks')
    .select('body_html, status')
    .eq('slug', 'reading-club-universal-questions')
    .maybeSingle()
  if (data?.status !== 'published' || !data.body_html) return []
  return extractListItems(data.body_html)
}

function extractListItems(html: string): string[] {
  const items: string[] = []
  const re = /<li[^>]*>([\s\S]*?)<\/li>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) {
    const text = m[1]
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      // Stripping an inline tag (<em>for</em>?) leaves a space before the
      // punctuation that followed it.
      .replace(/\s+([?!.,;:])/g, '$1')
      .trim()
    if (text) items.push(text)
  }
  return items
}

// ── Per-track fetchers ─────────────────────────────────────────────────────

type EntryFetcherOpts = { admin?: boolean }

// Every fetcher below reads through the service-role client. The book join
// pulls ban_reason_links, which has RLS without a public policy: through the
// anon client the reasons came back empty, so the guides silently lost their
// "why" (no reasons per ban, no "most often for …" in the summary). These
// functions only run server-side (ISR pages + the PDF routes), same as
// /books/[slug]. Draft rows stay hidden: each query still filters on
// published_at unless opts.admin is set.
function detailClient() {
  return adminClient()
}

export async function getInternationalEntry(
  bookSlug: string,
  opts?: EntryFetcherOpts,
): Promise<ReadingClubDetail | null> {
  const supabase = detailClient()
  // Find the book by slug first so we can match on its id in the override
  // table. Two-step keeps the supabase typegen happy with the nested join.
  const { data: bookRow } = await supabase
    .from('books')
    .select('id')
    .eq('slug', bookSlug)
    .maybeSingle()
  if (!bookRow) return null

  let q = supabase
    .from('reading_club_international')
    .select(`book_id, custom_blurb, discussion_questions, published_at, ${BOOK_DETAIL_JOIN}`)
    .eq('book_id', bookRow.id)
  if (!opts?.admin) q = q.not('published_at', 'is', null)
  const { data } = await q.maybeSingle()
  if (!data) return null

  type Row = {
    book_id: number
    custom_blurb: string | null
    discussion_questions: string[] | null
    published_at: string | null
    books: JoinedBookDetail
  }
  const row = data as unknown as Row
  const book = projectBook(row.books)
  const bans = projectBans(row.books)
  const authorRecords = projectAuthors(row.books)
  const universalQuestions = await getUniversalQuestions()

  return {
    track: 'international',
    trackLabel: 'International cases',
    trackHref: '/reading-club/international',
    book,
    authorRecords,
    customBlurb: row.custom_blurb,
    discussionQuestions: (row.discussion_questions ?? []).map(normalizeQuestion),
    bans,
    banSummary: buildBanSummary(book, bans),
    universalQuestions,
  }
}

export async function getClassicsEntry(
  bookSlug: string,
  opts?: EntryFetcherOpts,
): Promise<ReadingClubDetail | null> {
  const supabase = detailClient()
  const { data: bookRow } = await supabase
    .from('books')
    .select('id')
    .eq('slug', bookSlug)
    .maybeSingle()
  if (!bookRow) return null

  let q = supabase
    .from('reading_club_classics')
    .select(`book_id, custom_blurb, discussion_questions, published_at, ${BOOK_DETAIL_JOIN}`)
    .eq('book_id', bookRow.id)
  if (!opts?.admin) q = q.not('published_at', 'is', null)
  const { data } = await q.maybeSingle()
  if (!data) return null

  type Row = {
    book_id: number
    custom_blurb: string | null
    discussion_questions: string[] | null
    published_at: string | null
    books: JoinedBookDetail
  }
  const row = data as unknown as Row
  const book = projectBook(row.books)
  const bans = projectBans(row.books)
  const authorRecords = projectAuthors(row.books)
  const universalQuestions = await getUniversalQuestions()

  return {
    track: 'classics',
    trackLabel: 'Banned classics',
    trackHref: '/reading-club/classics',
    book,
    authorRecords,
    customBlurb: row.custom_blurb,
    discussionQuestions: (row.discussion_questions ?? []).map(normalizeQuestion),
    bans,
    banSummary: buildBanSummary(book, bans),
    universalQuestions,
  }
}

export async function getYoungReadersEntry(
  bookSlug: string,
  opts?: EntryFetcherOpts,
): Promise<ReadingClubDetail | null> {
  const supabase = detailClient()
  const { data: bookRow } = await supabase
    .from('books')
    .select('id')
    .eq('slug', bookSlug)
    .maybeSingle()
  if (!bookRow) return null

  let q = supabase
    .from('reading_club_young_readers')
    .select(`book_id, custom_blurb,
             audience_as_published, audience_source_url,
             discussion_questions_book, discussion_questions_ban,
             published_at, ${BOOK_DETAIL_JOIN}`)
    .eq('book_id', bookRow.id)
  if (!opts?.admin) q = q.not('published_at', 'is', null)
  const { data } = await q.maybeSingle()
  if (!data) return null

  type Row = {
    book_id: number
    custom_blurb: string | null
    audience_as_published: string | null
    audience_source_url: string | null
    discussion_questions_book: string[] | null
    discussion_questions_ban: string[] | null
    published_at: string | null
    books: JoinedBookDetail
  }
  const row = data as unknown as Row
  const book = projectBook(row.books)
  const bans = projectBans(row.books)
  const authorRecords = projectAuthors(row.books)
  const universalQuestions = await getUniversalQuestions()

  return {
    track: 'young-readers',
    trackLabel: 'For young readers',
    trackHref: '/reading-club/young-readers',
    book,
    authorRecords,
    customBlurb: row.custom_blurb,
    discussionQuestions: (row.discussion_questions_book ?? []).map(normalizeQuestion),
    bans,
    banSummary: buildBanSummary(book, bans),
    universalQuestions,
    audienceAsPublished: row.audience_as_published,
    audienceSourceUrl: row.audience_source_url,
    discussionQuestionsBan: (row.discussion_questions_ban ?? []).map(normalizeQuestion),
  }
}

// Currently-Challenged uses (year, position) as the natural key because the
// row may not have a linked book in our DB. When the book IS linked we still
// pull the same book/bans context as the other tracks; when it isn't, we
// fall back to the row's own title + author and skip ban context entirely.
export async function getCurrentlyChallengedEntry(
  year: number,
  position: number,
  opts?: EntryFetcherOpts,
): Promise<ReadingClubDetail | null> {
  const supabase = detailClient()
  let q = supabase
    .from('reading_club_currently_challenged')
    .select(`year, position, title, author, challenge_count, source_url,
             discussion_questions, published_at, ${BOOK_DETAIL_JOIN}`)
    .eq('year', year)
    .eq('position', position)
  if (!opts?.admin) q = q.not('published_at', 'is', null)
  const { data } = await q.maybeSingle()
  if (!data) return null

  type Row = {
    year: number
    position: number
    title: string
    author: string
    challenge_count: number | null
    source_url: string | null
    discussion_questions: string[] | null
    published_at: string | null
    books: JoinedBookDetail
  }
  const row = data as unknown as Row
  let book: ReadingClubDetail['book']
  let bans: ReadingClubBanRow[]
  let authorRecords: ReadingClubAuthor[]
  if (row.books) {
    book = projectBook(row.books)
    bans = projectBans(row.books)
    authorRecords = projectAuthors(row.books)
  } else {
    // No matching record in our books table — render from the ALA row's
    // own title + author strings. Slug stays null so the layout omits any
    // "View full ban record" link.
    book = {
      id: null, slug: null, title: row.title, authors: row.author ? [row.author] : [],
      description: null, coverUrl: null, isbn13: null, firstPublishedYear: null,
    }
    bans = []
    authorRecords = []
  }
  const universalQuestions = await getUniversalQuestions()

  return {
    track: 'currently-challenged',
    trackLabel: `Most challenged of ${alaDataYear(year)}`,
    trackHref: '/reading-club/currently-challenged',
    book,
    authorRecords,
    customBlurb: null,
    discussionQuestions: (row.discussion_questions ?? []).map(normalizeQuestion),
    bans,
    banSummary: buildBanSummary(book, bans),
    universalQuestions,
    challengeCount: row.challenge_count,
    sourceUrl: row.source_url,
    year: row.year,
    position: row.position,
    dataYear: alaDataYear(row.year),
    rankLabel: alaRankLabel(row.year, row.position),
  }
}

export async function getThemeEntry(
  themeSlug: string,
  bookSlug: string,
  opts?: EntryFetcherOpts,
): Promise<ReadingClubDetail | null> {
  const supabase = detailClient()
  const { data: bookRow } = await supabase
    .from('books')
    .select('id')
    .eq('slug', bookSlug)
    .maybeSingle()
  if (!bookRow) return null

  const { data: theme } = await supabase
    .from('reading_club_themes')
    .select('slug, display_name')
    .eq('slug', themeSlug)
    .maybeSingle()
  if (!theme) return null

  // Prefer an admin override row; fall back to a bare book read so auto-pull
  // theme books still get a detail page even without curator-provided blurb.
  let q = supabase
    .from('reading_club_theme_books')
    .select(`book_id, custom_blurb, discussion_questions, published_at, ${BOOK_DETAIL_JOIN}`)
    .eq('theme_slug', themeSlug)
    .eq('book_id', bookRow.id)
  if (!opts?.admin) q = q.not('published_at', 'is', null)
  const { data: override } = await q.maybeSingle()

  let customBlurb: string | null = null
  let discussionQuestions: string[] = []
  let joinedBook: JoinedBookDetail = null
  if (override) {
    type Row = {
      custom_blurb: string | null
      discussion_questions: string[] | null
      books: JoinedBookDetail
    }
    const row = override as unknown as Row
    customBlurb = row.custom_blurb
    discussionQuestions = (row.discussion_questions ?? []).map(normalizeQuestion)
    joinedBook = row.books
  } else {
    // A curated theme only serves the books its editor listed. Without this
    // check ANY book slug rendered a "book-club guide" under any theme
    // (/reading-club/by-theme/lgbtq/<any of ~100k slugs>), including books
    // an editor had deliberately taken off the list.
    const { count: curated } = await supabase
      .from('reading_club_theme_books')
      .select('book_id', { count: 'exact', head: true })
      .eq('theme_slug', themeSlug)
      .not('published_at', 'is', null)
    if ((curated ?? 0) > 0) return null

    // Theme without a curated list (auto-pull by reason) — read the book
    // directly so the auto-pulled cards still have a detail page.
    const { data: bookOnly } = await supabase
      .from('books')
      .select(`id, title, slug, cover_url, description_book, isbn13, first_published_year,
               book_authors(authors(display_name, bio, birth_year, death_year, birth_country, photo_url)),
               bans(country_code, year_started, year_ended, status, description,
                    region, action_type,
                    countries(name_en),
                    ban_reason_links(reasons(slug)),
                    ban_source_links(ban_sources(source_name, source_url)))`)
      .eq('id', bookRow.id)
      .maybeSingle()
    joinedBook = (bookOnly as unknown as JoinedBookDetail) ?? null
  }
  if (!joinedBook) return null

  const book = projectBook(joinedBook)
  const bans = projectBans(joinedBook)
  const authorRecords = projectAuthors(joinedBook)
  const universalQuestions = await getUniversalQuestions()

  return {
    track: 'by-theme',
    trackLabel: theme.display_name,
    trackHref: `/reading-club/by-theme/${themeSlug}`,
    themeSlug,
    themeName: theme.display_name,
    book,
    authorRecords,
    customBlurb,
    discussionQuestions,
    bans,
    banSummary: buildBanSummary(book, bans),
    universalQuestions,
  }
}
