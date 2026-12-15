// ISR: regenerate every 30 minutes. The homepage renders a daily-rotating
// "book of the day" plus five top-lists whose source views (v_top_books_*,
// mv_top_books_rising, v_top_banned_authors, ban_reason_links) only update
// on aggregation cycles. 30 min keeps the feel live, drops TTFB from
// 600ms+ (force-dynamic batch) to ~50ms on cached hits, and lifts
// Core Web Vitals LCP on the highest-PageRank URL on the site.
export const revalidate = 1800

// Homepage "Rising" bar: enough visits and a real absolute gain, not 0 -> 3.
const RISING_MIN_VISITS = 8
const RISING_MIN_GAIN = 5

import type { Metadata } from 'next'
import PageviewTracker from '@/components/pageview-tracker'
import { adminClient } from '@/lib/supabase'
import { newTimer } from '@/lib/timing'
import { reasonLabel } from '@/components/reason-badge'
import { buildHomepageFaq } from '@/lib/homepage-faq'
import {
  TOP_LIST_BOOK_SELECT,
  type TopListBookRow,
  authorNameOf,
  banContext,
  isNonEnglish,
  langName,
  toBookCard,
} from '@/lib/top-list-data'
import type { TopListBook, TopListAuthor } from '@/components/top-list-card'
import {
  dayOfYear,
  hashReasonSlug,
  selectRotatingBooks,
  selectWithLanguageDiversity,
} from '@/lib/homepage-rotation'

import ChristmasCallout from '@/components/home/ChristmasCallout'
import HeroSection, { type HeroCallout } from '@/components/home/HeroSection'
import {
  getBBWConfig,
  isBannedBooksWeekActive,
  isBannedBooksWeekPromoActive,
  formatBBWDateRange,
} from '@/config/banned-books-week'
import { getPublishedBlockHtml, stripOuterParagraph } from '@/lib/content-blocks'
import StartHereSection from '@/components/home/StartHereSection'
import BookOfDaySection, { type BookOfDay } from '@/components/home/BookOfDaySection'
import { getBookOfTheDay, withArticle } from '@/lib/book-of-the-day'
import HappeningNowSection from '@/components/home/HappeningNowSection'
import TrendingSection from '@/components/home/TrendingSection'
import MostBannedAuthorsSection from '@/components/home/MostBannedAuthorsSection'
import RisingSection from '@/components/home/RisingSection'
import WhyBooksGetBannedSection, {
  withReasonDescriptions,
} from '@/components/home/WhyBooksGetBannedSection'
import { getSiteTotals } from '@/lib/site-totals'
import NonEnglishSection from '@/components/home/NonEnglishSection'
import FaqSection from '@/components/home/FaqSection'
import FinalCtaSection from '@/components/home/FinalCtaSection'
import type { RisingBook } from '@/components/home/RisingCard'

export async function generateMetadata(): Promise<Metadata> {
  const timer = newTimer('metadata')
  // Exact count. The planner estimate drifted to 21,451 while the hero (and
  // every other surface) says 20,934 — a visible snippet/page mismatch. A
  // COUNT(*) over ~20k rows is milliseconds and runs once per ISR cycle.
  const { books: n } = await timer.wrap('site-totals', () => getSiteTotals())
  timer.end('metadata-fn-end')
  return {
    title: { absolute: `Banned Books List ${new Date().getFullYear()} — Censored Books by Country & Reason` },
    description: `The full list of ${n.toLocaleString('en')} books banned by governments and schools worldwide, by country, year and reason. Every ban cited to a source.`,
    alternates: { canonical: '/' },
  }
}

const REASON_SLUGS = ['lgbtq', 'sexual', 'political', 'religious', 'racial'] as const

type RichBookOfDayRow = {
  id: number
  title: string
  slug: string
  cover_url: string | null
  first_published_year: number | null
  description_book: string | null
  description_ban: string | null
  description_ban_status: string | null
  genres: string[] | null
  book_authors: { authors: { display_name: string } | null }[] | null
  bans:
    | {
        country_code: string
        year_started: number | null
        status: string | null
        scopes: { label_en: string } | null
        ban_reason_links: { reasons: { slug: string } | null }[] | null
      }[]
    | null
}

// Cut at the last full sentence that fits. The old rule only accepted a
// sentence end past half the limit, so a long second sentence was cut in the
// middle ("…the trauma of his…", reviewer, 2026-11-11); now any sentence end
// past 60 characters will do, and only a very long first sentence is cut by word.
function truncateAtSentence(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text
  const slice = text.slice(0, maxLen)
  const lastPeriod = slice.lastIndexOf('. ')
  if (lastPeriod >= 60) return slice.slice(0, lastPeriod + 1)
  return slice.replace(/\s\S*$/, '') + '…'
}

// What kind of institution a ban record is for. The homepage line used to say
// "Banned in United States (1973)", which reads as a national ban when the
// record is a school removal. Unknown kinds are left out rather than guessed.
const SCOPE_NOUN: Record<string, string> = {
  School: 'school',
  'Public library': 'public-library',
  Prison: 'prison',
  'Government / national': 'government',
  Retail: 'retail',
  'Customs / border': 'customs',
  Church: 'church',
}

function buildBookOfDay(row: RichBookOfDayRow, countryNames: Map<string, string>): BookOfDay {
  const bans = row.bans ?? []
  const total = bans.length
  const countries = new Set(bans.map(b => b.country_code))
  const active = bans.filter(b => b.status === 'active').length

  const datedBans = bans
    .filter(b => b.year_started != null)
    .sort((a, b) => (a.year_started ?? 0) - (b.year_started ?? 0))
  const firstBan = datedBans[0] ?? bans[0] ?? null
  const firstCountry = firstBan ? countryNames.get(firstBan.country_code) ?? firstBan.country_code : null
  const firstYear = firstBan?.year_started ?? null
  const firstScope = firstBan?.scopes?.label_en ? SCOPE_NOUN[firstBan.scopes.label_en] ?? null : null
  const firstBanPhrase = firstScope ? `${firstScope} ban` : 'ban'

  const reasonSet = new Set<string>()
  for (const ban of bans) {
    for (const link of ban.ban_reason_links ?? []) {
      if (link.reasons?.slug) reasonSet.add(link.reasons.slug)
    }
  }

  // The generated ban text is not used here unless a person vetted it (same
  // rule as the book page, UX review 2026-11-11); the card falls back to the
  // line built from the ban rows.
  let summary = row.description_ban_status === 'human_curated' ? row.description_ban : null
  if (!summary) {
    const others = countries.size - 1
    const banWord = `${total === 1 ? 'ban remains' : 'bans remain'}`
    if (firstCountry && firstYear && others > 0) {
      summary = `First recorded ${firstBanPhrase} in ${withArticle(firstCountry)}: ${firstYear}. Also recorded in ${others} other ${others === 1 ? 'country' : 'countries'}. ${active} of ${total} ${banWord} active.`
    } else if (firstCountry && firstYear) {
      summary = `First recorded ${firstBanPhrase} in ${withArticle(firstCountry)}: ${firstYear}. ${active} of ${total} ${banWord} active.`
    } else if (firstCountry) {
      summary = `Recorded ${firstBanPhrase} in ${withArticle(firstCountry)}. ${active} of ${total} ${banWord} active.`
    } else {
      summary = `${total} ${total === 1 ? 'recorded ban' : 'recorded bans'}.`
    }
  }

  const author = (row.book_authors ?? [])
    .map(ba => ba.authors?.display_name)
    .filter((s): s is string => !!s)
    .join(', ')

  const description = row.description_book ? truncateAtSentence(row.description_book, 300) : null

  return {
    title: row.title,
    slug: row.slug,
    cover_url: row.cover_url,
    author,
    year: row.first_published_year,
    description,
    genres: row.genres ?? [],
    summary,
    reasons: [...reasonSet],
    banCount: total,
    countryCount: countries.size,
    activeCount: active,
  }
}

export default async function HomePage() {
  const timer = newTimer('home')
  const supabase = adminClient()

  const REASON_POOL_DEPTH = 40

  const [
    siteTotals,
    trendingRes,
    bannedAuthorsRes,
    topBannedRes,
    risingRes,
    countriesRes,
    placeholderAuthorsRes,
    reasonTopBooksRes,
  ] = await timer.wrap('parallel-batch-8', () => Promise.all([
    // Headline figures come from the shared, cached helper so every surface
    // (hero, FAQ, JSON-LD, /about, llms.txt, …) states the same numbers.
    getSiteTotals(),
    supabase.from('v_top_books_this_week').select('entity_id, views').limit(10),
    // Materialised view: its inner ORDER BY does not survive a concurrent refresh,
    // so sort here — unsorted, the row showed 12-book authors ahead of 41-book ones.
    supabase.from('v_top_banned_authors').select('entity_id, total_bans, banned_books, granular_events, aggregate_events').order('banned_books', { ascending: false }).order('total_bans', { ascending: false }).limit(30),
    // 300 instead of 100 so the Non-English rotation pool has enough
    // language-diverse candidates after the cover-valid + dedup filters.
    supabase.from('v_top_banned_books').select('entity_id, total_bans').limit(300),
    // Materialised view: no guaranteed row order. The view only admits books with
    // 2+ visits, which is noise at our volumes ("up from 1 to 3"). The homepage
    // takes a wider pool here and applies RISING_MIN_VISITS / RISING_MIN_GAIN
    // below, ranking by absolute gain (relative growth puts 0 -> 12 above
    // 5 -> 24). If fewer than 3 books clear the bar the section hides itself.
    supabase.from('mv_top_books_rising').select('entity_id, this_week, prev_week').gte('this_week', RISING_MIN_VISITS).limit(50),
    supabase.from('countries').select('code, name_en'),
    supabase.from('authors').select('id').eq('is_placeholder', true),
    // Pre-aggregated top-N book_ids per reason. Replaced a paginated read of
    // 45k ban_reason_links rows (~3.4 MB) with this ~200-row slice (~3 KB).
    // Refreshed hourly by refresh_all_materialized_views(); 1h staleness is
    // fine — homepage's revalidate=1800 dominates.
    supabase.from('mv_reason_top_books')
      .select('reason_slug, book_id, rank')
      .in('reason_slug', REASON_SLUGS)
      .lte('rank', REASON_POOL_DEPTH)
      .order('reason_slug').order('rank'),
  ]))

  // The headline figures must never render from a failed query: a statement
  // timeout used to fall through to `?? 0`, and ISR then served "0 books
  // documented · 0 countries" for the whole revalidate window (2026-11-10).
  // Throwing keeps the last good homepage in the cache instead.
  for (const res of [topBannedRes, countriesRes]) {
    if (res.error) throw res.error
  }
  const total = siteTotals.books
  const totalBans = siteTotals.bans

  const trendingIds = ((trendingRes.data ?? []) as { entity_id: number }[]).map(r => Number(r.entity_id))
  const risingRows = ((risingRes.data ?? []) as { entity_id: number; this_week: number; prev_week: number }[])
    .filter(r => r.this_week - r.prev_week >= RISING_MIN_GAIN)
    .sort((a, b) => (b.this_week - b.prev_week) - (a.this_week - a.prev_week))
    .slice(0, 10)
  const risingIds = risingRows.map(r => Number(r.entity_id))
  const topBannedRows = (topBannedRes.data ?? []) as { entity_id: number; total_bans: number }[]
  const placeholderIds = new Set(((placeholderAuthorsRes.data ?? []) as { id: number }[]).map(a => a.id))
  const bannedAuthorRows = ((bannedAuthorsRes.data ?? []) as { entity_id: number; total_bans: number; banned_books: number; granular_events: number; aggregate_events: number }[])
    .filter(r => !placeholderIds.has(Number(r.entity_id)))
    .slice(0, 10)
  const bannedAuthorIds = bannedAuthorRows.map(r => Number(r.entity_id))

  // ── Group the pre-ranked rows from mv_reason_top_books by slug ───────────
  // The MV is partitioned per reason_slug and pre-sorted by rank, so a single
  // pass groups it into the per-slug ID arrays the rotation logic expects.
  // We keep up to 40 candidates per reason instead of 3 so the
  // cover-status='valid' filter + cross-section dedup can drop weak entries
  // without exhausting the pool. The final 3-per-reason pick is done after
  // rotation.
  const reasonRankedBookIds = new Map<string, number[]>()
  const reasonAllBookIds = new Set<number>()
  for (const slug of REASON_SLUGS) reasonRankedBookIds.set(slug, [])
  for (const row of ((reasonTopBooksRes.data ?? []) as Array<{ reason_slug: string; book_id: number; rank: number }>)) {
    reasonRankedBookIds.get(row.reason_slug)?.push(row.book_id)
    reasonAllBookIds.add(row.book_id)
  }

  // ── Single book-details fetch covers every list ──────────────────────────
  const allBookIds = new Set<number>()
  trendingIds.forEach(id => allBookIds.add(id))
  risingIds.forEach(id => allBookIds.add(id))
  topBannedRows.forEach(r => allBookIds.add(Number(r.entity_id)))
  reasonAllBookIds.forEach(id => allBookIds.add(id))

  const { data: allBooksRaw } = allBookIds.size > 0
    ? await timer.wrap('all-books', () =>
        // Opt in to description_book on top of the (lean) shared select: the
        // book-of-the-day picker below needs to know which top-banned titles
        // actually have a synopsis. No other rail reads it.
        supabase.from('books').select(TOP_LIST_BOOK_SELECT + ', description_book').eq('is_gated', false).in('id', [...allBookIds]),
        { ids: allBookIds.size })
    : { data: null }
  const allBooks = (allBooksRaw as unknown as TopListBookRow[]) ?? []
  const bookById = new Map(allBooks.map(b => [b.id, b]))

  const { data: authorsRaw } = bannedAuthorIds.length > 0
    ? await timer.wrap('authors', () =>
        supabase.from('authors').select('id, display_name, slug, photo_url').in('id', bannedAuthorIds),
        { ids: bannedAuthorIds.length })
    : { data: null }
  const authorById = new Map(
    ((authorsRaw ?? []) as { id: number; display_name: string; slug: string; photo_url: string | null }[])
      .map(a => [a.id, a]),
  )

  // ── Shape the lists ──────────────────────────────────────────────────────
  // Cross-section dedup: a single page render never repeats the same book in
  // Trending / Rising / Why-books / Non-English. Book-of-the-day is exempt
  // (it's an independent editorial pick). Order matters — Trending feeds
  // come first so popular books anchor that slot; Why-books and Non-English
  // do rotation downstream and accept fewer items if the pool is exhausted.
  const seed = dayOfYear()

  // ── Hero callout ─────────────────────────────────────────────────────────
  // BBW takes the slot only inside the configured promo window (lead-up + the
  // week itself), never on `enabled` alone — otherwise the callout appears the
  // moment the switch is flipped and stays up long after the week has ended.
  // It also needs the campaign line from the `bbw-tile-tagline` content block;
  // per the content-block doctrine an unpublished block hides its section
  // rather than falling back to invented copy, so we drop back to the archive
  // quote in that case.
  const callout: HeroCallout = await timer.wrap('hero-callout', async () => {
    if (!(await isBannedBooksWeekPromoActive())) {
      // Christmas window: 25 Nov – 26 Dec (UTC), every year. BBW wins when both
      // are active (they never overlap in practice: BBW is early October).
      const now = new Date()
      const md = (now.getUTCMonth() + 1) * 100 + now.getUTCDate()
      if (md >= 1125 && md <= 1226) return { kind: 'christmas' }
      return { kind: 'archive', seed }
    }
    const [bbwConfig, dateRange, isLive, taglineHtml] = await Promise.all([
      getBBWConfig(),
      formatBBWDateRange(),
      isBannedBooksWeekActive(),
      getPublishedBlockHtml('bbw-tile-tagline'),
    ])
    if (!taglineHtml) return { kind: 'archive', seed }
    return {
      kind: 'bbw',
      year: bbwConfig.year,
      dateRange,
      isLive,
      taglineHtml: stripOuterParagraph(taglineHtml),
    }
  })

  const excludeIds = new Set<number>()

  const trendingBooks: TopListBook[] = trendingIds
    .map(id => bookById.get(id))
    .filter((b): b is TopListBookRow => !!b)
    .map(b => toBookCard(b, banContext(b)))
  trendingBooks.forEach(b => excludeIds.add(b.id))

  const risingBooks: RisingBook[] = risingRows
    .map((r): RisingBook | null => {
      const b = bookById.get(Number(r.entity_id))
      if (!b) return null
      return {
        id: b.id,
        title: b.title,
        slug: b.slug,
        cover_url: b.cover_url,
        author: authorNameOf(b),
        context: banContext(b) || 'Getting attention this week',
      }
    })
    .filter((x): x is RisingBook => x !== null)
  risingBooks.forEach(b => excludeIds.add(b.id))

  const bannedAuthors: TopListAuthor[] = bannedAuthorRows
    .map((r): TopListAuthor | null => {
      const a = authorById.get(Number(r.entity_id))
      if (!a) return null
      const banBooks = Number(r.banned_books)
      // granular_events (region OR institution set) — discrete documented
      // events. total_bans would also count Wikipedia/ALA aggregate rows
      // (1 row = "banned somewhere historically") and inflate the badge.
      const granular = Number(r.granular_events ?? 0)
      const eventsTail = granular > 0 ? ` (${granular.toLocaleString('en')} ${granular === 1 ? 'event' : 'events'})` : ''
      return {
        id: a.id,
        display_name: a.display_name,
        slug: a.slug,
        photo_url: a.photo_url,
        context: `${banBooks} ${banBooks === 1 ? 'book' : 'books'} banned or challenged${eventsTail}`,
      }
    })
    .filter((a): a is TopListAuthor => a !== null)

  // Why books get banned — per-reason rotation. Each reason rotates from its
  // own cover-valid top-N pool with a stable per-day seed and per-reason
  // salt; later reasons in the loop see books already chosen by earlier
  // reasons in `excludeIds` and skip them.
  // One reason is featured with a row of covers, the other four are links only.
  // Weekly rotation: the covers within the featured row still rotate daily.
  const featuredReason = REASON_SLUGS[Math.floor(seed / 7) % REASON_SLUGS.length]
  const reasonBlocks = REASON_SLUGS.map(slug => {
    if (slug !== featuredReason) {
      return { reasonSlug: slug, reasonLabel: reasonLabel(slug) ?? slug, books: [] as TopListBook[] }
    }
    const rankedIds = reasonRankedBookIds.get(slug) ?? []
    const pool = rankedIds
      .map(id => bookById.get(id))
      .filter((b): b is TopListBookRow => !!b)
      .filter(b => b.cover_status === 'valid')
    const picked = selectRotatingBooks({
      pool,
      count: 6,
      seed,
      reasonOffset: hashReasonSlug(slug),
      excludeIds,
    })
    picked.forEach(b => excludeIds.add(b.id))
    return {
      reasonSlug: slug,
      reasonLabel: reasonLabel(slug) ?? slug,
      books: picked.map(b => toBookCard(b, banContext(b))),
    }
  })
  const reasonBlocksWithDesc = withReasonDescriptions(reasonBlocks)

  // Non-English banned books — rotate from a pool of 30, then apply soft
  // language-diversity (greedy distinct `original_language` first, fill the
  // rest with what's left). Rotation gives day-to-day variation; diversity
  // stops the row from being three French or three Russian titles. Filter is
  // "any non-English" (incl. fr/de/es/…), not just non-Latin script — within
  // the top-100 banned, non-Latin alone yields just ~6 candidates which
  // collapses to a 6-day cycle of the same trio.
  const nonEnglishPool: TopListBookRow[] = topBannedRows
    .map(r => bookById.get(Number(r.entity_id)))
    .filter((b): b is TopListBookRow => !!b)
    .filter(b => isNonEnglish(b.original_language))
    .filter(b => b.cover_status === 'valid')
    .slice(0, 30)
  const nonEnglishRotated = selectRotatingBooks({
    pool: nonEnglishPool,
    count: 14,
    seed,
    reasonOffset: hashReasonSlug('non-english'),
    excludeIds,
  })
  const nonEnglishPicked = selectWithLanguageDiversity(nonEnglishRotated, 6)
  nonEnglishPicked.forEach(b => excludeIds.add(b.id))
  // "Originally in French · 8 countries": the language is the work's original
  // one, not the edition on the cover.
  const nonEnglishBooks: TopListBook[] = nonEnglishPicked.map(b => {
    const lang = langName(b.original_language)
    const ban = banContext(b)
    return toBookCard(b, lang ? (ban ? `Originally in ${lang} · ${ban}` : `Originally in ${lang}`) : ban)
  })

  const countryCount = siteTotals.countries
  const countryNameMap = new Map(
    ((countriesRes.data ?? []) as { code: string; name_en: string }[]).map(c => [c.code, c.name_en]),
  )

  // Book of the day: the SAME canonical pick that powers the Bluesky bot, the
  // /share hub, the /embed widget and the RSS feed (getBookOfTheDay() →
  // pickDailyBook over the full ~8.6k-book catalogue, cached once per UTC day).
  // The homepage used to draw from its own top-100 pool with a separate seed,
  // so the hero advertised a DIFFERENT "book of the day" than everything we
  // broadcast — a visitor arriving from a Bluesky post or the feed landed on
  // another title. Unifying on one source keeps every "book of the day"
  // surface in lock-step. The shared pool already gates on a valid cover,
  // editorial ban copy (description_ban) and Latin-script titles, so the hero
  // card always has copy to render; a missing book synopsis (description_book)
  // is handled gracefully by BookOfDaySection.
  const dailyPick = await timer.wrap('book-of-day-pick', () => getBookOfTheDay())
  const pickId = dailyPick?.id ?? null

  // One follow-up fetch to pull the richer fields we need for the new card
  // shape (description_ban, genres, per-ban status + year + reasons). Cheap
  // because it's a single book by id, and the page is on revalidate=1800.
  // `description_ban` is the editor-maintained "why was this banned" copy
  // already surfaced on the book detail page; reused here so the homepage
  // doesn't need a parallel editorial field.
  let bookOfDay: BookOfDay | null = null
  if (pickId) {
    const { data: richRaw } = await timer.wrap('book-of-day-rich', () =>
      supabase.from('books').select(
        'id, title, slug, cover_url, first_published_year, description_book, description_ban, description_ban_status, genres, ' +
        'book_authors(authors(display_name)), ' +
        'bans(country_code, year_started, status, scopes(label_en), ban_reason_links(reasons(slug)))',
      ).eq('id', pickId).maybeSingle(),
    )
    if (richRaw) bookOfDay = buildBookOfDay(richRaw as unknown as RichBookOfDayRow, countryNameMap)
  }

  // FAQ: reuse the top-banned signal already in scope. mostBanned is the #1
  // entry from v_top_banned_books, fully hydrated via bookById — no extra
  // DB roundtrip needed for the data-driven answer.
  const mostBannedRow = topBannedRows[0]
  const mostBannedBookRow = mostBannedRow ? bookById.get(Number(mostBannedRow.entity_id)) : null
  const faqItems = buildHomepageFaq({
    total,
    countryCount,
    registerTitles: siteTotals.registerTitles,
    mostBannedBook: mostBannedBookRow
      ? {
          title: mostBannedBookRow.title,
          author: authorNameOf(mostBannedBookRow),
          slug: mostBannedBookRow.slug,
          banCount: mostBannedBookRow.bans.length,
          countryCount: new Set(mostBannedBookRow.bans.map(b => b.country_code)).size,
        }
      : null,
  })

  timer.end()

  // ── Schema.org JSON-LD ───────────────────────────────────────────────────
  // WebSite + Organization on the homepage so Google can surface a sitelinks
  // search box for brand queries and so AI Overview has an entity anchor for
  // the catalogue.
  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://www.banned-books.org/#website',
    name: 'Banned Books',
    alternateName: 'banned-books.org',
    url: 'https://www.banned-books.org',
    description: `An international catalogue of ${total.toLocaleString('en')} books banned by governments, schools, and libraries worldwide.`,
    author: { '@id': 'https://www.banned-books.org/#organization' },
    publisher: { '@id': 'https://www.banned-books.org/#organization' },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://www.banned-books.org/search?q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
  }

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': 'https://www.banned-books.org/#organization',
    name: 'Banned Books',
    url: 'https://www.banned-books.org',
    logo: {
      '@type': 'ImageObject',
      // Raster PNG, not the SVG icon — Google's logo structured-data guidelines
      // don't reliably accept SVG for the knowledge-panel/logo.
      url: 'https://www.banned-books.org/brand/compact-bb.png',
    },
    description: 'An international catalogue of books banned by governments and schools worldwide. Documents censorship history, dates, scope, and source citations.',
    sameAs: [
      'https://www.linkedin.com/company/banned-books-org',
      'https://bsky.app/profile/banned-books.org',
      'https://www.facebook.com/bannedbooks.org',
      'https://www.instagram.com/bannedbooksarchive',
      'https://mastodon.social/@bannedbooks',
    ],
  }

  const ldHtml = (obj: unknown) => JSON.stringify(obj).replace(/</g, '\\u003c')

  return (
    <main>
      <PageviewTracker entityType="page" path="/" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldHtml(websiteJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldHtml(organizationJsonLd) }} />

      <HeroSection
        totalBooks={total}
        countryCount={countryCount}
        totalBans={totalBans}
        registerTitles={siteTotals.registerTitles}
        callout={callout}
      />
      {/* Top band, two columns on desktop (reviewer, 2026-11-11): the book of the
          day and the signpost on the left, the news on the right. The DOM order
          is book, news, signpost — what a phone shows, top to bottom; from lg
          the grid puts the news in the right column across both rows. */}
      <section className="bg-white px-6 pb-10 pt-8 md:px-9 md:pb-12 md:pt-4">
        <div className="mx-auto grid max-w-5xl gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          {bookOfDay && (
            <div className="lg:col-start-1 lg:row-start-1">
              <BookOfDaySection book={bookOfDay} bare />
            </div>
          )}
          {callout.kind === 'christmas' && (
            <div className="lg:hidden">
              <ChristmasCallout compact />
            </div>
          )}
          <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <HappeningNowSection />
          </div>
          <div className="lg:col-start-1 lg:row-start-2">
            <StartHereSection />
          </div>
        </div>
      </section>
      <TrendingSection books={trendingBooks} />
      {/* Order follows the external review (2026-11-11): the reasons and the
          non-English selection no longer wait behind three long book lists. */}
      <WhyBooksGetBannedSection blocks={reasonBlocksWithDesc} featuredSlug={featuredReason} />
      <NonEnglishSection books={nonEnglishBooks} />
      <MostBannedAuthorsSection authors={bannedAuthors} />
      <RisingSection books={risingBooks} />
      <FaqSection items={faqItems} />
      <FinalCtaSection totalBooks={total} />
    </main>
  )
}
