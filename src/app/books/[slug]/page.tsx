// ISR: regenerate book detail pages every hour. Detail pages were
// previously force-dynamic because they did server-side pageview tracking;
// that's now a fire-and-forget POST to /api/pageview from the client
// (<PageviewTracker> below), so the page itself can be cached statically.
// Drops TTFB on cached hits from ~500ms to ~50ms (CWV ranking signal).
//
// Weekly, as a staleness CAP, not the freshness signal: ISR Writes are the
// largest Vercel infra line, and book data only changes through our own
// write paths. The actual refresh is event-driven — enrich-all.ts calls
// POST /api/admin/revalidate ('/books/[slug]', type 'page') at the end of an
// apply run (scripts/lib/revalidate.ts), admin edits bust inline, and a
// deploy regenerates everything. The 7-day window is the safety net when an
// ad-hoc script forgets to bust.
export const revalidate = 604800

import SupportCard from '@/components/support-card'
import { cachedForBuild } from '@/lib/build-cache'
import React, { cache } from 'react'
import type { Metadata } from 'next'
import Image from 'next/image'
import BookCoverPlaceholder from '@/components/book-cover-placeholder'
import Link from '@/components/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { DEFAULT_ROBOTS, GOOGLE_ONLY_NOINDEX, isCoreBook } from '@/lib/robots-meta'
import { isOrganizationAuthor } from '@/lib/organization-authors'
import { adminClient } from '@/lib/supabase'
import { withDbRetry } from '@/lib/db-retry'
import {
  loadSimilarReasonLinks, loadCountryBans, loadReasonBans, findNewsForTitles,
} from '@/lib/book-relations'
import PageviewTracker from '@/components/pageview-tracker'
import Breadcrumb from '@/components/breadcrumb'
import ReasonBadge, { reasonLabel } from '@/components/reason-badge'
import BanActionBadge from '@/components/ban-action-badge'
import GenreBadge from '@/components/genre-badge'
import { themeByKey } from '@/lib/themes'
import AwardBadge from '@/components/award-badge'
import { parseAwards, awardSchemaText, awardName } from '@/lib/awards'
import ShareButtons from '@/components/share-buttons'
import CollapsibleRows from '@/components/collapsible-rows'
import BanBackground, { appliesToLabel, type BanBackgroundItem } from '@/components/ban-background'
import { bansForContext, contextsForBook } from '@/lib/ban-contexts'
import { buildBanRowSummary } from '@/lib/ban-summary'
import { bansForInstitutionContext, institutionContextsForBans } from '@/lib/institution-contexts'
import { equivalentTitles } from '@/lib/native-title'
import { explainerForReasonSlugs } from '@/lib/reason-explainers'
import { videoForBook } from '@/lib/featured-videos'
import { screenEntryForBook, screenAnchorHref } from '@/lib/screen-adaptations'
import { BookOpen, Clapperboard } from 'lucide-react'
import YouTubeEmbed from '@/components/youtube-embed'
import BanTimeline, { type TimelineRow } from '@/components/ban-timeline'
import { countryFlag } from '@/lib/country-flag'
import { getBookshopUrl, getBookshopLinkType, BOOKSHOP_REL } from '@/lib/bookshop'
import { getKoboUrl, getKoboProductUrl, KOBO_REL } from '@/lib/kobo'
import TrackedOutboundLink from '@/components/tracked-outbound-link'
import CitationBlock from '@/components/citation-block'
import DescriptionSourceAttribution from '@/components/description-source-attribution'
import { buildCitationMeta } from '@/lib/citation-meta'
import { coverAlt } from '@/lib/cover-alt'
import {
  QualityCheck,
  QualityFlaggedNotice,
  QualityFooterLine,
  type DataQualityStatus,
} from '@/components/data-quality'
import { BOOK_REASON_PHRASE } from '@/lib/reason-phrases'
import { withArticle } from '@/lib/book-of-the-day'
import { buildFactLine } from '@/lib/book-fact-line'
import { getReadingClubLinkForBook } from '@/lib/reading-club-data'
import GateOverlay from '@/components/gate-overlay'

// Programmatically-generated direct-answer summary + FAQ Q&As, used to
// surface the "why was X banned" answer in the first 200 words of the page
// (the window AI Overview and Featured Snippet ranking cares about) and
// to emit FAQPage JSON-LD for rich-result eligibility.
//
// All inputs come from already-loaded book + bans data; no extra DB calls.
type Ban_ = {
  year_started: number | null
  status: string
  description: string | null
  country_code: string
  countries: { name_en: string } | null
  ban_reason_links: { basis?: string | null; reasons: { id: number; slug: string } | null }[]
}
type FaqItem = { q: string; a: string }
// `topic.scope` = single-country or multi-country roll-up; `topic.reason` =
// the top-ranked ban reason (nullable when no reason is coded). The consumer
// renders this as JSX with inline Links to /countries/[code] and
// /reasons/[slug] — the single highest-leverage dwell-time booster on the
// hero (bounce-rate 79-93% pre-change means every above-the-fold path out
// of a dead-end fact page counts).
type Topic = {
  scope: { kind: 'country'; name: string; code: string } | { kind: 'multi'; count: number }
  reason: { label: string; slug: string } | null
}
// Which reason links may carry a headline claim ("Banned for {reason}" in the
// <title>, H1 subtitle, FAQ answers). 'other' is the importers' placeholder for
// "the source records no reason" — never a reason ("Banned for other
// reasons"). Links with basis='inferred' were classified from the book's
// themes, not stated by the ban's source (migration 20261026090000).
const HEADLINE_ALLOWS_INFERRED = false
function isHeadlineReason(link: { basis?: string | null; reasons: { slug: string } | null }): boolean {
  if (!link.reasons || link.reasons.slug === 'other') return false
  return HEADLINE_ALLOWS_INFERRED || link.basis !== 'inferred'
}

function buildBanSummary(
  bookTitle: string,
  authorStr: string,
  sortedBans: Ban_[],
): { topic: Topic; facts: string[]; faqItems: FaqItem[] } | null {
  if (sortedBans.length === 0) return null

  const baseTitle = authorStr ? `${bookTitle} by ${authorStr}` : bookTitle

  // Ordered {code, name} entries — dedup keeps FIRST occurrence (which
  // matches sortedBans order, so the "earliest ban" country is index 0).
  const countryList: Array<{ code: string; name: string }> = []
  const seenCodes = new Set<string>()
  for (const b of sortedBans) {
    if (b.countries?.name_en && !seenCodes.has(b.country_code)) {
      seenCodes.add(b.country_code)
      countryList.push({ code: b.country_code, name: b.countries.name_en })
    }
  }

  const reasonCount = new Map<string, number>()
  for (const b of sortedBans) {
    for (const link of b.ban_reason_links) {
      const slug = link.reasons?.slug
      if (slug && isHeadlineReason(link)) reasonCount.set(slug, (reasonCount.get(slug) ?? 0) + 1)
    }
  }
  // Tie-break by slug so the headline reason is deterministic. Without it,
  // a book whose top reasons are level-pegged (e.g. 1 sexual + 1 political)
  // resolves differently here than in generateMetadata — the two iterate the
  // bans in different orders (sorted-by-year vs. raw query order) — so the page
  // renders a <title> ("…for sexual content") that contradicts the H1 subtitle
  // ("…for political content").
  const topReasonSlug = [...reasonCount.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0]
  const topReasonPhrase = topReasonSlug ? BOOK_REASON_PHRASE[topReasonSlug] : null

  const datedBans = sortedBans.filter(b => b.year_started != null)
  const earliestYear = datedBans.length > 0 ? Math.min(...datedBans.map(b => b.year_started!)) : null

  // `topic` = structured data for the H1-zone subtitle. Rendered by the page
  // as JSX with inline Links (country → /countries/[code], reason →
  // /reasons/[slug]) so bouncing visitors have an immediate, in-line
  // pathway out of a dead-end fact page.
  // `facts` = the one fact line under that subtitle, carrying what the
  // subtitle deliberately omits (ban count, earliest year, how many are still
  // in force, a sample of countries). The two MUST NOT repeat each other's
  // headline — see [[reference-gsc-scripts]] and the gsc-ops doc for why
  // duplication suppresses CTR. So: no country count here (the subtitle has
  // it), no reason.
  const topic: Topic = {
    scope: countryList.length === 1
      ? { kind: 'country', name: countryList[0].name, code: countryList[0].code }
      : { kind: 'multi', count: countryList.length },
    reason: topReasonSlug && topReasonPhrase
      ? { label: topReasonPhrase, slug: topReasonSlug }
      : null,
  }

  const facts = buildFactLine(sortedBans)

  // FAQ items: prioritise unique-country Q&As (Google ignores duplicate
  // questions across the same FAQPage). Capped at 5 to stay under the
  // Search Console "FAQPage with too many entries" advisory.
  const items: FaqItem[] = []
  const seenCountries = new Set<string>()
  for (const ban of sortedBans) {
    const country = ban.countries?.name_en
    if (!country || seenCountries.has(country)) continue
    seenCountries.add(country)
    const reasonsForBan = ban.ban_reason_links
      .filter(isHeadlineReason)
      .map(l => l.reasons?.slug)
      .filter((s): s is string => !!s)
      .map(s => BOOK_REASON_PHRASE[s] ?? s)
    const yearPart = ban.year_started ? ` in ${ban.year_started}` : ''
    const reasonPart = reasonsForBan.length > 0 ? ` for ${reasonsForBan.join(' and ')}` : ''
    const descPart = ban.description?.trim() ? ` ${ban.description.trim()}` : ''
    const q = `Why was ${bookTitle} banned in ${country}?`
    let a = `${bookTitle} was banned in ${country}${yearPart}${reasonPart}.${descPart}`
    if (a.length > 600) a = a.slice(0, 597) + '…'
    items.push({ q, a })
    if (items.length >= 5) break
  }
  if (earliestYear && items.length < 5) {
    const firstCountry = sortedBans.find(b => b.year_started === earliestYear)?.countries?.name_en
    if (firstCountry) {
      const more = countryList.length - 1
      items.push({
        q: `When was ${bookTitle} first banned?`,
        a: `${bookTitle} was first banned in ${firstCountry} in ${earliestYear}.${
          more > 0 ? ` It has since been banned in ${more} more ${more === 1 ? 'country' : 'countries'}.` : ''
        }`,
      })
    }
  }

  return { topic, facts, faqItems: items }
}

// A generated ban text ("Why it was banned") is published only once a person
// has written or checked it. Everything else in that column is machine-written
// — an LLM, or an importer's template — and the external review (2026-11-11)
// found such texts stating years and reasons their linked source does not
// give, in the most prominent slot on the page. Until a text is vetted the
// page shows what is recorded: the per-ban notes, or the where/when summary
// built from the ban rows, each with its sources. One rule for the page body,
// the meta description and anything else that quotes the text.
function isBanTextVetted(status: string | null | undefined): boolean {
  return status === 'human_curated'
}

// How many books in the archive carry this author — the count in the
// "See all N books by X" next step. A head-only count over the author_id
// index; cache() dedupes it within a render.
const countBooksByAuthorSlug = cache(async (slug: string): Promise<number> => {
  const { count } = await adminClient()
    .from('book_authors')
    .select('book_id, authors!inner(slug)', { count: 'exact', head: true })
    .eq('authors.slug', slug)
  return count ?? 0
})

// Bucket A blocklist (CSAM-adjacent policy §5b / §6). Read server-side via
// adminClient() because blocked_works has RLS with no public policy — the
// public page only ever learns *that* a slug is blocked, never title/reason.
// Wrapped in React cache() so the generateMetadata and the page-component
// calls within a single request dedupe to ONE DB round-trip instead of two.
const isBlockedSlug = cache(async (slug: string): Promise<boolean> => {
  const { data } = await adminClient()
    .from('blocked_works')
    .select('slug')
    .eq('slug', slug)
    .maybeSingle()
  return !!data
})

// Single canonical book-detail fetch, shared (via React cache()) between
// generateMetadata and the page component — same request → one query. The
// column set is a superset of what either consumer needs; metadata reads its
// subset off the same row. Extracted from BookPage so both go through it.
const BOOK_DETAIL_SELECT = `
  id, title, slug, cover_url, description_book, description_ban, description_ban_status,
  description_source_url, description_source_type,
  censorship_context, censorship_context_status, censorship_context_sources,
  first_published_year, genres, gutenberg_id, isbn13,
  bookshop_status, bookshop_isbn13, kobo_url, archive_org_id, archive_org_status,
  warning_level, inclusion_rationale, extended_context,
  is_gated, gating_country, is_blanket_works,
  original_language,
  title_native, title_transliterated, title_english_meaningful,
  created_at, updated_at,
  data_quality_status, data_quality_evaluated_at,
  awards,
  book_themes(theme),
  book_authors(authors(display_name, slug, awards)),
  bans(
    id, year_started, year_ended, action_type, status, country_code, region, institution, actor, description,
    countries(name_en),
    scopes(label_en),
    ban_reason_links(basis, reasons(id, slug)),
    ban_source_links(ban_sources(source_name, source_url))
  )
`
const getBookBySlug = cache(async (slug: string) =>
  adminClient().from('books').select(BOOK_DETAIL_SELECT).eq('slug', slug).maybeSingle()
)

// Content-free tombstone (policy §5b). No title-specific detail, no ISBN, no
// alternative titles, no external links — nothing that helps locate the work.
function TombstoneNotice() {
  return (
    <main className="max-w-2xl mx-auto px-5 py-20">
      <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900 mb-6">
        This edition is not included in the archive.
      </h1>
      <div className="space-y-4 text-[15px] leading-relaxed text-gray-700">
        <p>
          We do not catalogue works for which it is established that their
          production, or their purpose, is to cause harm to people who cannot
          protect themselves. This is a deliberate editorial decision, consistent
          with our inclusion criterion.
        </p>
        <p>We document censorship; we do not provide a record of, or a path to, this material.</p>
      </div>
    </main>
  )
}

// Prebuild the top-N most-banned book pages at build time.
//
// Background: the 2026-06-16 scraper-swarm enumerated the sitemap's full slug
// list; every long-tail hit was a cold ISR MISS, so thousands of renders fired
// at the DB at once and drained the PostgREST pool (Cloudflare 524 / Supabase
// 522). The instinct was to prebuild the ENTIRE indexable set (~15.8k) so every
// crawl is a CDN-HIT — and `next build` does that fine (16,056 pages in ~8.6
// min). But Vercel's *deployment finalisation* (processing the prerendered
// routes into the build output / routing config) overflows its call stack at
// that route count ("Maximum call stack size exceeded", after the build itself
// reports success). So the full long-tail prebuild is not deployable here.
//
// Platform-idiomatic design instead: prebuild the hot set (which is also the
// only part that gets meaningful organic traffic), and defend the long tail
// with the other two levers we already shipped — the per-render query count is
// halved (~14→~7, see getBookBySlug + the reading-club membership cache), and a
// crawl swarm is absorbed by the Cloudflare managed-challenge before it reaches
// origin. dynamicParams stays true: any non-prebuilt slug still renders on
// first visit (now cheap) and is ISR-cached for 24h thereafter.
//
// PREBUILD_LIMIT is well below the ~16k count that broke the Vercel deploy, so
// the build is reliable. It can be raised cautiously, but each probe costs a
// ~14-min build and risks the same finalisation crash.
// Lowered 2000 → 500 on 2026-11-10: with a busy DB the 2,247-page prerender
// timed out on book pages and failed deploys; the next 1,500 render on first
// visit and are ISR-cached like the rest of the long tail.
const PREBUILD_LIMIT = 500
// The hot-set only changes when bans are imported, yet picking it scans the whole
// `bans` table (~50k rows, ~50 round trips) — so reuse it across deploys for a
// week via the build cache. A wrong/stale hot set only affects which pages are
// prebuilt, never which pages exist (dynamicParams stays true).
export async function generateStaticParams() {
  return cachedForBuild('books-prebuild-slugs', 7 * 24 * 60 * 60 * 1000, loadPrebuildSlugs)
}

async function loadPrebuildSlugs(): Promise<{ slug: string }[]> {
  const sb = adminClient()

  // Rank books by ban-row count to pick the hot set. v_top_banned_books only
  // holds 100 rows (it IS the top-100), so it can't drive a larger cap; instead
  // tally the bans table directly. This is a raw-event count (PEN per-district
  // listings inflate it — see the distinct-books doctrine), which is fine as a
  // *prominence proxy for what to prebuild*, not as a public metric. Build-time
  // only, runs once per deploy.
  const counts = new Map<number, number>()
  let offset = 0
  for (;;) {
    // .order('id') keeps .range() pagination stable past the 1000-row page size.
    // withDbRetry: this scan runs at build time and must survive a concurrent
    // enrichment run tripping the ~8s service_role statement_timeout.
    const { data } = await withDbRetry(() => sb
      .from('bans')
      .select('book_id')
      .not('book_id', 'is', null)
      .order('id', { ascending: true })
      .range(offset, offset + 999), 'books-prebuild-bans')
    if (!data || data.length === 0) break
    for (const r of data as { book_id: number }[]) {
      counts.set(r.book_id, (counts.get(r.book_id) ?? 0) + 1)
    }
    if (data.length < 1000) break
    offset += 1000
  }

  const topIds = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, PREBUILD_LIMIT)
    .map(([id]) => id)
  if (topIds.length === 0) return []

  // Resolve to slugs, excluding gated + blanket-works (pseudo-books for
  // Liste-Otto author-level bans, which 308 to the author) — same exclusions
  // as sitemap-books.xml. Paginated because .in() can exceed the 1000-row cap.
  const slugs: { slug: string }[] = []
  for (let i = 0; i < topIds.length; i += 1000) {
    const { data } = await withDbRetry(() => sb
      .from('books')
      .select('slug')
      .eq('is_gated', false)
      .eq('is_blanket_works', false)
      .not('slug', 'is', null)
      .in('id', topIds.slice(i, i + 1000)), 'books-prebuild-slugs')
    for (const r of (data ?? []) as { slug: string }[]) slugs.push({ slug: r.slug })
  }
  return slugs
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params

  // Bucket A (blocklist): a blocked slug is not a catalogue entry. Neutral,
  // non-identifying metadata + noindex, before any books lookup.
  if (await isBlockedSlug(slug)) {
    return {
      title: 'Not included',
      robots: { index: false, follow: false },
      alternates: { canonical: `/books/${slug}` },
    }
  }

  // Shared with the page component via getBookBySlug's React cache() — this is
  // not a second query.
  const { data } = await getBookBySlug(slug)

  if (!data) return {}

  // Bucket B (gated): exclude from indexing entirely. Title is kept neutral
  // (the work's title is not the harmful content) but no rich OG/snippet hooks.
  if (data.is_gated) {
    return {
      title: data.title,
      robots: { index: false, follow: false },
      alternates: { canonical: `/books/${slug}` },
    }
  }

  type MetaBan = {
    country_code: string
    countries: { name_en: string } | null
    ban_reason_links: { basis?: string | null; reasons: { slug: string } | null }[]
  }
  const bans = (data.bans as unknown as MetaBan[]) ?? []
  const authorList = (data.book_authors as unknown as { authors: { display_name: string } | null }[])
    .map((ba) => ba.authors?.display_name).filter((s): s is string => !!s)
  const author = authorList.join(', ')
  const baseTitle = `${data.title}${author ? ` by ${author}` : ''}`

  // Native-title token for original-script findability ("To Live (活着) by Yu
  // Hua – …"): searchers on Baidu/Yandex/etc. query the native title, which
  // shares zero tokens with the English one. Gated to genuinely foreign-language
  // books — 'en' originals carry title_native values that are mere alternate
  // English titles and would only add SERP noise.
  const nativeParen =
    data.original_language && data.original_language !== 'en' &&
    data.title_native && !equivalentTitles(data.title_native, data.title)
      ? ` (${data.title_native.trim()})`
      : ''
  const withNative = (c: string) =>
    nativeParen && c.startsWith(data.title) ? `${data.title}${nativeParen}${c.slice(data.title.length)}` : c

  const countryByCode = new Map<string, string>()
  for (const b of bans) {
    if (!countryByCode.has(b.country_code)) {
      countryByCode.set(b.country_code, b.countries?.name_en ?? b.country_code)
    }
  }
  const uniqueCountries = [...countryByCode.values()]

  const reasonCounts = new Map<string, number>()
  for (const b of bans) {
    for (const l of b.ban_reason_links) {
      const s = l.reasons?.slug
      if (s && isHeadlineReason(l)) reasonCounts.set(s, (reasonCounts.get(s) ?? 0) + 1)
    }
  }
  // Same deterministic tie-break as buildBanSummary (see note there): keeps the
  // <title> reason phrase in lock-step with the H1 subtitle on tied books.
  const topReasonSlug = [...reasonCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0]
  const topReasonPhrase = topReasonSlug ? BOOK_REASON_PHRASE[topReasonSlug] : null

  // Title-candidate ladder — pick the first that fits the 55-char cap (the
  // layout appends ' | Banned Books', 16 chars; Google/Bing truncate the
  // visible title around 60–70 chars — the 2026-10-25 audit measured live
  // book titles at 75 chars, i.e. cut mid-hook).
  // Strategy: keep the most concrete value-add (the "for {reason}" token,
  // which the snippet hook relies on) for as long as possible by dropping
  // author or country first. Vague "Why it was banned" is the last-resort
  // suffix because GSC data (2026-05-23) shows it correlates with ~0%
  // CTR even at position 4 (cf. /books/you-don-t-know-everything-jilly-p:
  // 936 impr @ pos 4 → 0 clicks with the vague suffix).
  //
  // Order:
  //   1. {title} by {author} – Banned in {country} for {reason}     ← richest
  //   2. {title} by {author} – Banned in {N} countries for {reason} (multi-country)
  //   3. {title} – Banned in {country} for {reason}                 ← drop author
  //   4. {title} – Banned in {N} countries for {reason}             (drop author, multi)
  //   5. {title} by {author} – Banned for {reason}                  ← drop country
  //   6. {title} – Banned for {reason}                              ← drop both, keep reason (key hook)
  //   7. {title} by {author} – Banned in {country}                  ← drop reason, single
  //   8. {title} – Banned in {country}                              ← drop author + reason
  //   9. {title} by {author} – Why it was banned                    ← vague (fallback)
  //  10. {title} – Why it was banned
  //  11. {title} – banned book                                       ← shortest value-add
  //  12. {title}                                                     ← bare
  const single = uniqueCountries.length === 1
  const multi = uniqueCountries.length >= 2
  const country = single ? uniqueCountries[0] : null
  const titleCandidates: string[] = []

  // Ban-count hook (cf. bannedindex.org "Banned N Times"): the raw record count
  // is a striking SERP/CTR lever, but only for heavily-banned titles — "Banned 2
  // times" reads thin, so gate on a threshold. Where it applies it leads the
  // ladder, and we fold in our own differentiator (the country spread) so a
  // high-count international title gets BOTH the count and the "{M} countries"
  // hook the US-only competitor can't show. Below threshold we fall through to
  // the unchanged reason/country ladder.
  const banCount = bans.length
  const TITLE_MAX = 55
  const BAN_COUNT_TITLE_MIN = 5
  if (banCount >= BAN_COUNT_TITLE_MIN) {
    const times = `Banned ${banCount} times`
    if (multi && topReasonPhrase) {
      titleCandidates.push(`${baseTitle} – ${times} in ${uniqueCountries.length} countries for ${topReasonPhrase}`)
      titleCandidates.push(`${data.title} – ${times} in ${uniqueCountries.length} countries for ${topReasonPhrase}`)
    }
    if (multi) {
      titleCandidates.push(`${baseTitle} – ${times} in ${uniqueCountries.length} countries`)
      titleCandidates.push(`${data.title} – ${times} in ${uniqueCountries.length} countries`)
    }
    if (single && country && topReasonPhrase) {
      titleCandidates.push(`${baseTitle} – ${times} in ${country} for ${topReasonPhrase}`)
      titleCandidates.push(`${data.title} – ${times} in ${country} for ${topReasonPhrase}`)
    }
    if (single && country) {
      titleCandidates.push(`${baseTitle} – ${times} in ${country}`)
      titleCandidates.push(`${data.title} – ${times} in ${country}`)
    }
    if (topReasonPhrase) {
      titleCandidates.push(`${baseTitle} – ${times} for ${topReasonPhrase}`)
      titleCandidates.push(`${data.title} – ${times} for ${topReasonPhrase}`)
    }
    titleCandidates.push(`${baseTitle} – ${times}`)
    titleCandidates.push(`${data.title} – ${times}`)
  }

  if (single && country && topReasonPhrase) {
    titleCandidates.push(`${baseTitle} – Banned in ${country} for ${topReasonPhrase}`)
    titleCandidates.push(`${data.title} – Banned in ${country} for ${topReasonPhrase}`)
  }
  if (multi && topReasonPhrase) {
    titleCandidates.push(`${baseTitle} – Banned in ${uniqueCountries.length} countries for ${topReasonPhrase}`)
    titleCandidates.push(`${data.title} – Banned in ${uniqueCountries.length} countries for ${topReasonPhrase}`)
  }
  if (topReasonPhrase) {
    titleCandidates.push(`${baseTitle} – Banned for ${topReasonPhrase}`)
    titleCandidates.push(`${data.title} – Banned for ${topReasonPhrase}`)
  }
  if (single && country) {
    titleCandidates.push(`${baseTitle} – Banned in ${country}`)
    titleCandidates.push(`${data.title} – Banned in ${country}`)
  }
  if (multi) {
    titleCandidates.push(`${baseTitle} – Banned in ${uniqueCountries.length} countries`)
    titleCandidates.push(`${data.title} – Banned in ${uniqueCountries.length} countries`)
  }
  titleCandidates.push(`${baseTitle} – Why it was banned`)
  titleCandidates.push(`${data.title} – Why it was banned`)
  titleCandidates.push(`${baseTitle} – banned book`)
  titleCandidates.push(`${data.title} – banned book`)
  titleCandidates.push(baseTitle)
  titleCandidates.push(data.title)

  // Candidate priority stays ladder-first: at each rung the native-augmented
  // variant is preferred, but a rung is never skipped just to fit the native
  // token — richness (reason/country hooks) outranks the native title.
  let title = titleCandidates
    .flatMap(c => (withNative(c) !== c ? [withNative(c), c] : [c]))
    .find(c => c.length <= TITLE_MAX) ?? data.title
  if (title.length > TITLE_MAX) title = title.slice(0, TITLE_MAX - 1) + '…'

  const buildDescription = (bt: string): string => {
    if (bans.length === 0) {
      return `${bt} on Banned Books — censorship history, country-by-country entries, and source citations on this page.`
    } else if (uniqueCountries.length === 1 && topReasonPhrase) {
      return `${bt} was banned in ${uniqueCountries[0]} for ${topReasonPhrase}. See the year, the scope, and the full source citations on this page.`
    } else if (uniqueCountries.length === 1) {
      return `${bt} was banned in ${uniqueCountries[0]}. See the year, the scope, and the full source citations behind every entry on this page.`
    } else if (topReasonPhrase) {
      return `${bt} has been banned in ${uniqueCountries.length} countries, often for ${topReasonPhrase}. See where, when, why — and the full source citations on this page.`
    }
    return `${bt} has been banned or challenged in ${uniqueCountries.length} countries. See where, when, why — and the full source citations behind every entry.`
  }
  // Unlike the <title>, the description always keeps the native token when one
  // exists: it is a real search token (the only metadata slot left for books
  // whose augmented <title> overflows the 70-char cap, e.g. cyrillic titles),
  // while the sentence tail it may push past the cap is boilerplate.
  let description = buildDescription(withNative(baseTitle))
  // Question-intent override: Bing shows us on page 1 for "why was <title>
  // banned" with a 4–6% CTR behind a generic snippet. When the book carries a
  // vetted ban text (see isBanTextVetted), lead with the answer.
  const banCtx = (data.description_ban ?? '').trim()
  const banCtxOk = banCtx.length >= 60 && isBanTextVetted(data.description_ban_status) && bans.length > 0
  if (banCtxOk) {
    // Sentence boundary = terminator followed by whitespace + capital, so
    // "U.S. schools" does not end the sentence.
    const firstSentence = banCtx.split(/(?<=[.!?])\s+(?=[A-Z"'(])/)[0].trim()
    let lead = `Why was ${data.title} banned? ${firstSentence}`
    const tail = ' Every ban with year, scope and source.'
    if (lead.length > 160) lead = lead.slice(0, 157).replace(/\s+\S*$/, '') + '…'
    if (lead.length >= 70) description = (lead + tail).length <= 160 ? lead + tail : lead
  }
  if (description.length > 160) description = description.slice(0, 157) + '…'

  const canonicalUrl = `https://www.banned-books.org/books/${slug}`
  const citationOther = buildCitationMeta({
    entityType: 'book',
    title: data.title,
    authors: authorList,
    url: canonicalUrl,
    onlineDate: data.first_published_year ? String(data.first_published_year) : undefined,
  })

  // Indexable-core pilot: thin single-ban pages without blurb+cover are
  // hidden from Google only (see src/lib/robots-meta.ts); Bing & co. keep them.
  const coreIndexable = isCoreBook({ banCount, description: data.description_book, coverUrl: data.cover_url })

  return {
    title,
    description,
    robots: coreIndexable ? DEFAULT_ROBOTS : GOOGLE_ONLY_NOINDEX,
    alternates: { canonical: `/books/${slug}` },
    openGraph: {
      title,
      description,
      // Image is provided by ./opengraph-image.tsx — a branded 1200×630
      // card (cover + title + author + ban summary) generated per book.
      // Setting images here would override the file-based convention.
    },
    twitter: {
      // Always summary_large_image: the per-book OG card is always 1200×630
      // regardless of whether the book has its own cover.
      card: 'summary_large_image',
    },
    other: citationOther,
  }
}

type Ban = {
  id: number
  year_started: number | null
  year_ended: number | null
  action_type: string
  status: string
  country_code: string
  region: string | null
  institution: string | null
  actor: string | null
  description: string | null
  countries: { name_en: string } | null
  scopes: { label_en: string } | null
  ban_reason_links: { basis?: string | null; reasons: { id: number; slug: string } | null }[]
  ban_source_links: { ban_sources: { source_name: string; source_url: string } | null }[]
}

// A cluster groups bans that share (country, year, scope). Action
// type is NOT part of the key — a 2024-25 PEN cluster may contain a mix of
// 'banned', 'restricted', and 'challenged' actions, surfaced as a per-type
// count in the Where cell. PEN America's per-district data produces one ban
// row per (book, district) in the same school year — without clustering, a
// heavily-banned book renders 80+ visually-identical table rows. The cluster
// carries each member's region/institution so the sub-row can list them
// grouped by state.
type BanCluster = {
  key: string
  country_code: string
  country_name: string
  year_started: number | null
  year_ended: number | null
  status: string
  scope_label: string | null
  // All distinct sources cited across the cluster's member bans (deduped by URL),
  // not just the first — so secondary citations are not hidden.
  sources: { source_name: string; source_url: string }[]
  reason_slugs: Set<string>
  /** Slugs with at least one link the source itself states (not inferred). */
  stated_reason_slugs: Set<string>
  description: string | null
  bans: Ban[]
  // action_type → count of bans of that type within the cluster.
  action_counts: Map<string, number>
  // Locations: bans with region === 'Nation' (federal/system-wide) accumulate
  // into nation_count; everything else groups by region (state) and lists
  // institutions (districts) within.
  nation_count: number
  // Institution names of the region='Nation' bans (e.g. DoDEA). When present we
  // label by the institution rather than the generic "Nationwide / statewide".
  nation_institutions: string[]
  by_state: Map<string, string[]>  // state → [district names]
}

type WarningLevel = 'none' | 'context' | 'extended'

type BookDetail = {
  id: number
  title: string
  slug: string
  cover_url: string | null
  description_book: string | null
  description_ban: string | null
  description_ban_status: string | null
  description_source_url: string | null
  description_source_type:
    | 'wikipedia' | 'wikipedia_translated' | 'openlibrary' | 'google_books'
    | 'llm_grounded_multi' | 'llm_grounded_single' | 'ai_consensus' | 'manual'
    | null
  censorship_context: string | null
  censorship_context_status: string | null
  // Set with status 'source_verified': the pages and verbatim passages the
  // text rests on (scripts/verify-censorship-context.ts).
  censorship_context_sources: Array<{ url: string; title: string | null; quote: string }> | null
  first_published_year: number | null
  genres: string[]
  gutenberg_id: number | null
  isbn13: string | null
  bookshop_status: 'valid' | 'not_found' | null
  bookshop_isbn13: string | null
  kobo_url: string | null
  archive_org_id: string | null
  archive_org_status: 'valid' | 'not_found' | null
  warning_level: WarningLevel | null
  inclusion_rationale: string | null
  extended_context: string | null
  is_gated: boolean
  gating_country: string | null
  is_blanket_works: boolean
  original_language: string | null
  title_native: string | null
  title_transliterated: string | null
  title_english_meaningful: string | null
  created_at: string | null
  updated_at: string | null
  data_quality_status: DataQualityStatus
  data_quality_evaluated_at: string | null
  awards: unknown
  book_themes?: { theme: string }[]
  book_authors: { authors: { display_name: string; slug: string | null; awards: unknown } | null }[]
  bans: Ban[]
}

/** Host of a source URL as a link label: "www.ala.org" → "ala.org". */
function sourceHost(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return url }
}

function authorName(book: BookDetail): string {
  return book.book_authors
    .map((ba) => ba.authors?.display_name)
    .filter(Boolean)
    .join(', ')
}

// Both `description_ban` ("Why it was banned") and `censorship_context`
// ("Censorship history") are AI-generated. In ~16% of cases the context is a
// near-paraphrase of the same single ban event (token-overlap ≥45%, sometimes
// verbatim), and another slice is generic editorialising with no concrete
// anchor ("books like this are often challenged…"). Rendering either next to
// the ban description is duplicate/thin content — exactly what the May-2026
// core update punished. So we only show the context when it is FACTUALLY
// ADDITIVE: low overlap with the ban text AND carrying at least one concrete
// anchor (a year, a named institution/proper noun, or a statute reference).
const CTX_STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'at', 'for', 'with', 'by',
  'was', 'were', 'is', 'are', 'be', 'been', 'it', 'its', 'that', 'this', 'as', 'from',
  'which', 'who', 'whom', 'their', 'his', 'her', 'has', 'had', 'have', 'not', 'no', 'also',
  'after', 'before', 'when', 'where', 'book', 'banned', 'ban',
])

function contextTokens(s: string): Set<string> {
  return new Set(
    s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
      .filter((w) => w.length > 2 && !CTX_STOPWORDS.has(w)),
  )
}

function isContextAdditive(banText: string | null, context: string | null): boolean {
  if (!context || context.trim().length === 0) return false
  // No ban text to compare against → context is the only narrative, always keep.
  if (!banText || banText.trim().length === 0) return true

  // Token-overlap (Jaccard). High overlap = paraphrase of the same event → drop.
  const a = contextTokens(banText)
  const b = contextTokens(context)
  if (b.size > 0) {
    let inter = 0
    for (const t of b) if (a.has(t)) inter++
    const jaccard = inter / (a.size + b.size - inter)
    if (jaccard >= 0.45) return false
  }

  // Concrete-anchor check, catches low-overlap-but-vacuous editorialising:
  // require a 4-digit year, a statute/gazette reference, or a capitalised
  // multi-word proper noun (court, library, district, act, board…).
  const hasYear = /\b(1[5-9]\d\d|20\d\d)\b/.test(context)
  const hasStatuteRef = /\b(act|law|statute|code|decree|gazette|ordinance|§|p\.u\.|l\.n\.)\b/i.test(context)
  const hasProperNoun = /\b[A-Z][a-z]+(?:\s+(?:of\s+|the\s+)?[A-Z][a-z]+)+\b/.test(context)
  return hasYear || hasStatuteRef || hasProperNoun
}

// A region='Nation' ban is system-wide rather than tied to a state. DoDEA (the
// Department of Defense Education Activity) is a single federal school system
// spanning U.S. military bases worldwide — not a state, and not a sovereign
// national ban — so it gets a descriptive label instead of the generic
// "Nationwide / statewide".
function nationInstitutionLabel(institution: string): string {
  if (institution === 'Department of Defense Education Activity') {
    return 'U.S. Department of Defense schools (worldwide)'
  }
  return institution
}

// Group bans into clusters keyed on (country, year, scope).
// Members of a cluster share everything except their (region, institution),
// which the sub-row will list. Returns clusters sorted by year_started for
// stable display order (matches the previous sortedBans ordering).
function clusterBans(bans: Ban[]): BanCluster[] {
  const map = new Map<string, BanCluster>()
  for (const ban of bans) {
    // Source is NOT part of the key. PEN re-publishes the same bans across yearly
    // report editions (SY2022-23, SY2023-24, SY2024-25), so keying on source split
    // one real-world "US — 2023 — School" event into multiple visually-identical
    // rows differing only by which PEN edition each district was harvested from.
    // All cited sources are still accumulated into `sources[]` and shown in the cell.
    const key = `${ban.country_code}|${ban.year_started ?? ''}|${ban.scopes?.label_en ?? ''}`
    let c = map.get(key)
    if (!c) {
      c = {
        key,
        country_code: ban.country_code,
        country_name: ban.countries?.name_en ?? ban.country_code,
        year_started: ban.year_started,
        year_ended: ban.year_ended,
        status: ban.status,
        scope_label: ban.scopes?.label_en ?? null,
        sources: [],
        reason_slugs: new Set<string>(),
        stated_reason_slugs: new Set<string>(),
        description: ban.description,
        bans: [],
        action_counts: new Map<string, number>(),
        nation_count: 0,
        nation_institutions: [],
        by_state: new Map<string, string[]>(),
      }
      map.set(key, c)
    }
    c.bans.push(ban)
    c.action_counts.set(ban.action_type, (c.action_counts.get(ban.action_type) ?? 0) + 1)
    for (const l of ban.ban_reason_links) {
      if (!l.reasons) continue
      c.reason_slugs.add(l.reasons.slug)
      if (l.basis !== 'inferred') c.stated_reason_slugs.add(l.reasons.slug)
    }
    for (const l of ban.ban_source_links) {
      const s = l.ban_sources
      if (s && !c.sources.some((x) => x.source_url === s.source_url)) c.sources.push(s)
    }
    if (c.description == null && ban.description) c.description = ban.description
    // 'historical' wins over 'active' for cluster status if any member is lifted —
    // surfaces the "some bans rescinded" signal without losing it in the aggregate.
    if ((ban.status === 'historical' || ban.status === 'rescinded') && c.status !== 'historical') c.status = 'historical'

    if (ban.region === 'Nation') {
      c.nation_count++
      if (ban.institution) c.nation_institutions.push(ban.institution)
    } else if (ban.region) {
      const list = c.by_state.get(ban.region) ?? []
      if (ban.institution) list.push(ban.institution)
      c.by_state.set(ban.region, list)
    }
  }
  return [...map.values()].sort((a, b) => (a.year_started ?? 9999) - (b.year_started ?? 9999))
}

// Stable action ordering so a mixed cluster lists its action badges in a
// consistent order regardless of Map insertion order.
const ACTION_ORDER = ['banned', 'restricted', 'challenged', 'removed', 'blocked'] as const

export default async function BookPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  // Mixed-case paths (/BOOKS/1984 style) served 200 with a lowercase canonical;
  // 308 them like /countries/[code] does so one URL carries the signals.
  if (slug !== slug.toLowerCase()) permanentRedirect(`/books/${slug.toLowerCase()}`)
  const supabase = adminClient()

  // Bucket A: a blocked slug renders the content-free tombstone and nothing
  // else — no catalogue fetch, no ban data, no cover, no CTA. Comes before the
  // books lookup and before notFound(), so a blocked slug is never a 404.
  if (await isBlockedSlug(slug)) {
    return <TombstoneNotice />
  }

  // Shared with generateMetadata via getBookBySlug's React cache() — one query
  // per request, not two.
  const { data, error } = await getBookBySlug(slug)

  // A DB error (statement timeout under load) must THROW, not 404: ISR caches a
  // notFound() for the whole revalidate window, so a slow moment turned real
  // pages into cached 404s. Throwing keeps the last good page.
  if (error) throw error
  if (!data) {
    // Alias fallback: maybe this slug points to a book via book_slug_aliases.
    // If so, 308 permanent-redirect to the canonical /books/<canonical_slug>.
    // Search engines and link-juice consolidate on the canonical URL.
    const { data: alias } = await supabase
      .from('book_slug_aliases')
      .select('books(slug)')
      .eq('slug', slug)
      .maybeSingle()
    type AliasRow = { books: { slug: string } | null } | null
    const canonicalSlug = (alias as AliasRow)?.books?.slug ?? null
    if (canonicalSlug && canonicalSlug !== slug) {
      permanentRedirect(`/books/${canonicalSlug}`)
    }
    notFound()
  }

  const book = data as unknown as BookDetail

  // Blanket-works ban ("Toutes ses œuvres", Liste Otto): this is not a real
  // title but a pseudo-book standing in for an author-level ban (bans.book_id
  // is NOT NULL, so the whole-oeuvre ban needs a book to hang on). It has no
  // cover/description/genre and never will, so there is no book page to show —
  // 308 to the author, where the ban surfaces as a "complete works" fact.
  if (book.is_blanket_works) {
    const blanketAuthorSlug = book.book_authors.find(ba => ba.authors?.slug)?.authors?.slug
    if (blanketAuthorSlug) permanentRedirect(`/authors/${blanketAuthorSlug}`)
    notFound()
  }

  const author = authorName(book)

  // Literary awards: Pulitzer is book-level (book.awards); the Nobel Prize is
  // author-level, so a banned book by a laureate surfaces its author's award
  // too. Both render as gold badges in the header and feed schema.org `award`.
  const bookAwards = parseAwards(book.awards)
  const authorAwards = book.book_authors
    .map((ba) => ba.authors)
    .filter((a): a is NonNullable<typeof a> => !!a)
    .flatMap((a) => parseAwards(a.awards))

  // Bucket B (gated): an opaque interstitial covers the record until the reader
  // continues, and every commercial/free path + the cover is suppressed at
  // render level (the DB values are kept). noindex + list-exclusion live in
  // generateMetadata and the sitemap/IndexNow/search/widget queries.
  const gated = book.is_gated

  // Reading-Club badge: rendered next to the title when this book has a
  // published entry in any track (international / classics / by-theme /
  // currently-challenged). One small extra round-trip; ISR (1h) absorbs it.
  const readingClubLink = await getReadingClubLinkForBook(book.id, book.slug)

  const sortedBans = [...book.bans].sort((a, b) =>
    (a.year_started ?? 9999) - (b.year_started ?? 9999)
  )
  const banClusters = clusterBans(sortedBans)

  // Fold a long bans table: the first rows stay open, the rest sit behind a
  // "Show N more" button (still in the HTML). A table that ran to several
  // screens kept readers from reaching the background below it. Folding starts
  // at two hidden rows — hiding a single row behind a button saves nothing.
  const BAN_ROWS_SHOWN = 5
  // How much of a district list one table row shows in full before it folds.
  // The list prints one line per state, so states count as much as districts.
  const DISTRICTS_INLINE_MAX = 6
  const STATES_INLINE_MAX = 3
  // Rows are not equally tall: an entry that cites four sources and lists its
  // districts runs to several lines. /books/the-you-ive-never-known has only six
  // entries but they filled three screens, so counting rows was not enough
  // (Ludo, 2026-11-11). A rough height per entry — two lines for its reasons
  // plus two per cited source, one for a district line — is added up until a
  // screen-sized budget is used; at least three entries always stay open.
  const BAN_ROWS_MIN_SHOWN = 3
  const BAN_ROWS_HEIGHT_BUDGET = 14
  const rowHeight = (c: BanCluster) => Math.max(2, c.sources.length * 2) + (c.bans.length > 1 ? 1 : 0)
  let shownClusterCount = banClusters.length
  {
    let used = 0
    let fit = 0
    for (const c of banClusters) {
      used += rowHeight(c)
      if (used > BAN_ROWS_HEIGHT_BUDGET) break
      fit += 1
    }
    const wanted = Math.min(BAN_ROWS_SHOWN, Math.max(BAN_ROWS_MIN_SHOWN, fit))
    // Hiding a single entry behind a button saves nothing.
    if (banClusters.length - wanted >= 2) shownClusterCount = wanted
  }
  const foldedClusters = banClusters.slice(shownClusterCount)
  const foldedCountries = [...new Set(foldedClusters.map(c => c.country_name))]
  // Say which years sit behind the button: entries run oldest first, so a
  // reader who does not expand would otherwise miss the most recent ones
  // (reviewer, 2026-11-11).
  const foldedYears = foldedClusters.map(c => c.year_started).filter((y): y is number => y != null)
  const foldedYearRange = foldedYears.length === 0
    ? ''
    : Math.min(...foldedYears) === Math.max(...foldedYears)
      ? ` · ${Math.min(...foldedYears)}`
      : ` · ${Math.min(...foldedYears)}–${Math.max(...foldedYears)}`
  // The hint names what is behind the fold; pointless on a one-country book.
  const foldedHint = foldedCountries.length === 0 || new Set(banClusters.map(c => c.country_name)).size === 1
    ? undefined
    : foldedCountries.length <= 3
      ? foldedCountries.join(', ')
      : `${foldedCountries.slice(0, 3).join(', ')} and ${foldedCountries.length - 3} more`

  // Historical/legal context for the censorship event(s) this book belongs to.
  // Matched against already-fetched ban source URLs (and an editorial slug
  // allowlist) — no extra query. Often the most substantive content on an
  // otherwise-sparse page.
  const bookContexts = contextsForBook(book)

  // Category-level context for the book's dominant reason — cited, general, and
  // reused across every book carrying that reason. Adds information the single
  // ban row does not contain, for the ~3,200 sparse single-event pages. No query:
  // reason slugs are already on the loaded bans. See lib/reason-explainers.ts.
  // Gate: a book already showing a ban-context (event) callout gets the more
  // specific event context — don't stack a generic reason box on top of it. The
  // explainer instead serves the large middle of the catalogue that has no hub.
  // (Audit 2026-06-22: 99.4% of truly-barren books already match an event hub,
  // so the hub lever is exhausted; the reason lens is the non-overlapping one.)
  // Only reasons a source STATES count. An inferred reason is our reading of
  // the book; a box headed "About political challenges" under it read as if
  // the source had given that reason (Algemene Staatsleer, whose source gives
  // none — reviewer, 2026-11-11).
  const reasonExplainer = bookContexts.length > 0
    ? null
    : explainerForReasonSlugs(
        book.bans.flatMap(b =>
          b.ban_reason_links
            .filter(l => l.basis !== 'inferred')
            .map(l => l.reasons?.slug)
            .filter((s): s is string => !!s),
        ),
      )

  // (a) Promote the raw, source-derived per-ban description(s) to the prominent
  // "Why it was banned" slot when there is no synthesized `description_ban`.
  // These short factual notes (e.g. "banned by the Punjab Assembly committee as
  // 'blasphemous'…") are already cited in the bans table below — but only in a
  // small italic sub-row that's easy to miss. For an otherwise-sparse page this
  // is the most specific, per-book content we hold. Deduped, no query. When we
  // promote, the in-table sub-row is suppressed to avoid showing it twice.
  // Only a vetted description_ban is shown (see isBanTextVetted); unvetted or
  // auto-rejected text stays in the database and off the page.
  const banDescription = isBanTextVetted(book.description_ban_status) ? book.description_ban : null
  // Each note keeps the record it belongs to. Without a vetted ban text these
  // notes are the lead of the page, and a bare run of sentences ("Banned by
  // military junta…", "Banned November 1988.") did not say which country or
  // year each one was about.
  const promotedBanNotes: { where: string; note: string }[] = []
  if (!banDescription) {
    const byNote = new Map<string, { countries: Set<string>; years: Set<number> }>()
    for (const b of sortedBans) {
      const note = b.description?.trim()
      if (!note) continue
      const entry = byNote.get(note) ?? { countries: new Set<string>(), years: new Set<number>() }
      entry.countries.add(b.countries?.name_en ?? b.country_code)
      if (b.year_started != null) entry.years.add(b.year_started)
      byNote.set(note, entry)
    }
    for (const [note, { countries, years }] of byNote) {
      const names = [...countries]
      const place = names.length <= 2 ? names.join(' and ') : `${names.slice(0, 2).join(', ')} and ${names.length - 2} more`
      promotedBanNotes.push({ where: years.size === 1 ? `${place}, ${[...years][0]}` : place, note })
    }
  }
  // The lead shows a handful; a longer set stays complete in the table rows.
  const PROMOTED_NOTES_SHOWN = 5
  const promotedNotesCapped = promotedBanNotes.length > PROMOTED_NOTES_SHOWN
  const hasPromotedBanNote = promotedBanNotes.length > 0

  // (b) Neither → a deterministic, source-attributed summary of the ban rows
  // (where / when / how; what the source does not record). No query.
  const banRowSummary = banDescription || hasPromotedBanNote
    ? null
    : buildBanRowSummary(book.title, book.bans)

  // Where the censorship-event callout sits. A book with its own ban story (a
  // shown description_ban, or an additive censorship history) leads with that
  // story and the bans table; the event is then background on some of its bans
  // and follows the table — Animal Farm opened on a 2025 Texas statute that
  // covers 2 of its 15 bans. A sparse title has no story of its own: there the
  // event IS the substance and keeps its slot above "About this book".
  // Promoted per-ban notes deliberately don't count: on the bulk register
  // imports they are templated one-liners (4,666 of 4,773 Index titles), not a
  // story. Count 2026-11-10: ~2,860 of ~20k context-matched books move.
  //
  // The censorship history (censorship_context) is LLM-written. It is shown
  // only when vetted (UX review 2026-11-11):
  //   - a human wrote or checked it ('narrative_curated'), or
  //   - the verification pass rewrote it from cited pages ('source_verified':
  //     every sentence matched to a passage that occurs literally on a page in
  //     censorship_context_sources, and checked against this book's ban rows
  //     and ban text). A sourced text names its sources.
  // Everything else is hidden. Unvetted text contradicted the ban text beside
  // it (1984: the Soviet ban ended in 1988 in one paragraph, 1990 in the next)
  // and stated unsourced specifics as fact (Julie of the Wolves). A labelled
  // fold was tried and dropped on the reviewer's advice: text known to be
  // unreliable should not stay one click away. Nothing is deleted.
  const historyIsCurated = book.censorship_context_status === 'narrative_curated'
  // One link per cited page, in the order the text uses them.
  const historySources = book.censorship_context_status === 'source_verified'
    ? (book.censorship_context_sources ?? []).filter(src => /^https?:\/\//.test(src.url))
    : []
  const historySourcePages = [...new Map(historySources.map(src => [src.url, src])).values()]
  const historyIsSourced = historySourcePages.length > 0
  // Compared with the ban text that is actually shown, not a hidden one.
  const historyMode: 'open' | null =
    (historyIsCurated || historyIsSourced) && isContextAdditive(banDescription, book.censorship_context)
      ? 'open'
      : null
  // Background always follows the bans table now. It used to lead on pages
  // without a ban story of their own; with the answer section first on every
  // page and most generated ban texts hidden, that rule would have pushed two
  // or three background boxes between the answer and "About this book" on the
  // most-read titles (1984: 1,260px of them). One order for every book: answer,
  // description, records, background, onward.
  const contextAfterBans = sortedBans.length > 0

  // Sourced background for districts with documented mass removals (the
  // institution, not this title). Shown alongside whatever ban text we have.
  // Capped at 2 — a widely-banned title (Beloved) matches ten districts, and
  // ten ~70-word paragraphs would bury the book's own content.
  const institutionContexts = institutionContextsForBans(book.bans).slice(0, 2)

  // The three kinds of sourced background, in one shape for <BanBackground>.
  // None is about the book as a whole, so each says which bans it covers.
  const totalBans = book.bans.length
  // Hubs written for this one book (bookSlugs match) lead the page as their own
  // card instead of sitting in the background list far below the bans table.
  const featuredContexts = bookContexts.filter(ctx => ctx.hasHub && ctx.match.bookSlugs?.includes(book.slug))
  const eventBackground: BanBackgroundItem[] = bookContexts.filter(ctx => !featuredContexts.includes(ctx)).map(ctx => ({
    key: `event-${ctx.slug}`,
    kicker: `Part of a known censorship event · ${ctx.badge}`,
    title: ctx.title,
    body: ctx.short,
    appliesTo: appliesToLabel(bansForContext(ctx, book.bans), totalBans),
    link: ctx.hasHub ? { href: `/contexts/${ctx.slug}`, label: `About ${ctx.title}` } : undefined,
  }))
  const otherBackground: BanBackgroundItem[] = [
    ...institutionContexts.map(ctx => ({
      key: `institution-${ctx.institution}`,
      kicker: `Context · ${ctx.institution}`,
      body: ctx.text,
      appliesTo: appliesToLabel(bansForInstitutionContext(ctx, book.bans), totalBans),
      sources: ctx.sources,
    })),
    ...(reasonExplainer
      ? [{
          key: `reason-${reasonExplainer.slug}`,
          kicker: `Context · ${reasonExplainer.heading}`,
          body: reasonExplainer.body,
          appliesTo: appliesToLabel(
            book.bans.filter(b => b.ban_reason_links.some(l => l.reasons?.slug === reasonExplainer.slug)),
            totalBans,
          ),
          sources: [reasonExplainer.source],
          nofollowSources: true,
          link: reasonExplainer.relatedContextSlug
            ? {
                href: `/contexts/${reasonExplainer.relatedContextSlug}`,
                label: `More on ${reasonExplainer.relatedContextLabel}`,
              }
            : undefined,
        }]
      : []),
  ]

  // Hand-curated primary-source clip for this title, if any (e.g. the author
  // discussing the ban). Privacy-safe facade embed. See lib/featured-videos.ts.
  const featuredVideo = videoForBook(slug)

  // The book's section in the essay on screen adaptations, if it has one
  // (top-20 titles only). See lib/screen-adaptations.ts.
  const screenEntry = screenEntryForBook(slug)

  // Distinct country count across all bans (includes bans with NULL year_started,
  // unlike timelineRows which filters those). Used for the headline label and
  // share-text so the displayed "country" count is always semantically correct.
  const distinctCountries = new Set(book.bans.map(b => b.country_code)).size

  // Flagged works banned in France link to the Loi Gayssot explainer — the
  // statute under which Holocaust-denial titles were banned/prosecuted.
  const bannedInFrance = book.bans.some(b => b.country_code === 'FR')

  // ── Timeline rows: one per country, sorted by earliest ban year ─────────────
  const timelineRows: TimelineRow[] = (() => {
    const byCountry = new Map<string, { name: string; bans: Ban[] }>()
    for (const ban of book.bans) {
      if (ban.year_started == null) continue
      const existing = byCountry.get(ban.country_code)
      const name = ban.countries?.name_en ?? ban.country_code
      if (existing) existing.bans.push(ban)
      else byCountry.set(ban.country_code, { name, bans: [ban] })
    }
    return [...byCountry.entries()]
      .map(([code, { name, bans }]) => ({
        key: code,
        label: name,
        sublabel: code,
        flag: countryFlag(code),
        href: `/countries/${code.toLowerCase()}`,
        bans: bans.map((b) => ({
          id: b.id,
          year_started: b.year_started!,
          year_ended: b.year_ended,
          status: b.status,
          action_type: b.action_type,
        })),
        earliest: Math.min(...bans.map((b) => b.year_started!)),
      }))
      .sort((a, b) => a.earliest - b.earliest)
      .map(({ earliest: _, ...row }) => row)
  })()

  // Countries whose bans carry no start year can't be placed on the time axis,
  // so they're absent from the timeline above. Surface them as a footnote so the
  // chart's country count doesn't silently disagree with the table below.
  const undatedTimelineLabels: string[] = (() => {
    const plotted = new Set(timelineRows.map((r) => r.key))
    const undated = new Map<string, string>()
    for (const ban of book.bans) {
      if (ban.year_started != null || plotted.has(ban.country_code)) continue
      undated.set(ban.country_code, ban.countries?.name_en ?? ban.country_code)
    }
    return [...undated.values()]
  })()

  // ── Pick primary country & reason for contextual link sections ───────────────
  const countryFreqInBook = new Map<string, { count: number; name: string }>()
  for (const b of book.bans) {
    const existing = countryFreqInBook.get(b.country_code)
    countryFreqInBook.set(b.country_code, {
      count: (existing?.count ?? 0) + 1,
      name: b.countries?.name_en ?? b.country_code,
    })
  }
  const primaryCountry = [...countryFreqInBook.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .map(([code, v]) => ({ code, name: v.name }))[0] ?? null

  const reasonFreqInBook = new Map<number, { count: number; slug: string }>()
  for (const b of book.bans) {
    for (const link of b.ban_reason_links) {
      const r = link.reasons
      // 'other' = "no reason recorded" — not a theme to cross-link on.
      if (!r || r.slug === 'other') continue
      const existing = reasonFreqInBook.get(r.id)
      reasonFreqInBook.set(r.id, { count: (existing?.count ?? 0) + 1, slug: r.slug })
    }
  }
  const primaryReason = [...reasonFreqInBook.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .map(([id, v]) => ({ id, slug: v.slug }))[0] ?? null

  const bookReasonIds = [...reasonFreqInBook.keys()]
  // News-search title variants. For non-English books the English meaning often
  // matches news headlines better than the canonical (transliterated) title, so
  // every eligible variant ≥ 4 chars is a candidate needle. No SQL quoting
  // needed any more — the matching happens in memory over the cached published
  // set instead of as an OR-of-ILIKEs (see src/lib/book-relations.ts).
  const newsTitleVariants = [
    book.title,
    book.title_english_meaningful,
    book.title_native,
    book.title_transliterated,
  ].filter((t): t is string => !!t && t.trim().length >= 4)

  // ── Run all relation lookups in parallel ─────────────────────────────────────
  //
  // All four are Data-Cache-backed (src/lib/book-relations.ts): none of them is
  // keyed by this book, only by its country / reason / reason-set, of which
  // there are at most a few hundred distinct values across the catalogue. On a
  // warm cache this whole block costs zero PostgREST round-trips, which is what
  // keeps a catalogue-wide crawl off the database.
  const [similarMatches, newsItems, countryBans, reasonLinks] = await Promise.all([
    loadSimilarReasonLinks(bookReasonIds),
    findNewsForTitles(newsTitleVariants),
    loadCountryBans(primaryCountry?.code ?? null),
    loadReasonBans(primaryReason?.id ?? null),
  ])

  // ── Process similar books (≥2 reason overlap) ────────────────────────────────
  let similarTopIds: number[] = []
  {
    const bookReasonCounts = new Map<number, Set<number>>()
    for (const m of similarMatches) {
      const bookId = m.bans.book_id
      if (bookId === book.id) continue
      if (!bookReasonCounts.has(bookId)) bookReasonCounts.set(bookId, new Set())
      bookReasonCounts.get(bookId)!.add(m.reason_id)
    }
    similarTopIds = [...bookReasonCounts.entries()]
      .filter(([, reasons]) => reasons.size >= 2)
      .sort((a, b) => b[1].size - a[1].size)
      .slice(0, 4)
      .map(([id]) => id)
  }

  // ── Process country related books ────────────────────────────────────────────
  // The cached country lookup is not book-specific, so this book is excluded
  // here rather than with a `.neq()` in the query.
  const countryBookInfo = new Map<number, { year: number | null; reasons: string[] }>()
  for (const r of countryBans) {
    if (r.book_id === book.id) continue
    const reasons = r.ban_reason_links.map(l => l.reasons?.slug).filter((s): s is string => !!s)
    const existing = countryBookInfo.get(r.book_id)
    if (!existing) {
      countryBookInfo.set(r.book_id, { year: r.year_started, reasons: [...new Set(reasons)] })
    } else {
      const merged = [...new Set([...existing.reasons, ...reasons])]
      const earliest = (r.year_started != null && (existing.year == null || r.year_started < existing.year))
        ? r.year_started : existing.year
      countryBookInfo.set(r.book_id, { year: earliest, reasons: merged })
    }
  }
  const countryRelatedIds = [...countryBookInfo.keys()].slice(0, 5)

  // ── Process reason related books ─────────────────────────────────────────────
  const reasonBookInfo = new Map<number, { year: number | null; countryCode: string; countryName: string }>()
  for (const r of reasonLinks) {
    const ban = r.bans
    if (!ban) continue
    const bookId = ban.book_id
    if (bookId === book.id) continue
    const existing = reasonBookInfo.get(bookId)
    if (!existing || (ban.year_started != null && (existing.year == null || ban.year_started < existing.year))) {
      reasonBookInfo.set(bookId, {
        year: ban.year_started,
        countryCode: ban.country_code,
        countryName: ban.countries?.name_en ?? ban.country_code,
      })
    }
  }
  const reasonRelatedIds = [...reasonBookInfo.keys()].slice(0, 5)

  // ── Single consolidated fetch for all related book details ───────────────────
  const allRelatedIds = [...new Set([...similarTopIds, ...countryRelatedIds, ...reasonRelatedIds])]
  type RelatedBookDetail = { id: number; slug: string; title: string; cover_url: string | null; authorName: string }
  const bookDetailMap = new Map<number, RelatedBookDetail>()
  if (allRelatedIds.length > 0) {
    const { data: details } = await supabase
      .from('books')
      .select('id, slug, title, cover_url, book_authors(authors(display_name))')
      .eq('is_gated', false)
      .in('id', allRelatedIds)
    for (const d of (details ?? []) as unknown as {
      id: number; slug: string; title: string; cover_url: string | null
      book_authors: { authors: { display_name: string } | null }[]
    }[]) {
      bookDetailMap.set(d.id, {
        id: d.id, slug: d.slug, title: d.title, cover_url: d.cover_url,
        authorName: d.book_authors.map(ba => ba.authors?.display_name).filter(Boolean).join(', '),
      })
    }
  }

  const similarBooks = similarTopIds
    .map(id => bookDetailMap.get(id))
    .filter((b): b is RelatedBookDetail => !!b)

  const booksInCountry = countryRelatedIds
    .map(id => {
      const detail = bookDetailMap.get(id)
      if (!detail) return null
      const meta = countryBookInfo.get(id)!
      return { ...detail, year: meta.year, reasons: meta.reasons }
    })
    .filter((b): b is RelatedBookDetail & { year: number | null; reasons: string[] } => !!b)

  const booksForReason = reasonRelatedIds
    .map(id => {
      const detail = bookDetailMap.get(id)
      if (!detail) return null
      const meta = reasonBookInfo.get(id)!
      return { ...detail, year: meta.year, countryCode: meta.countryCode, countryName: meta.countryName }
    })
    .filter((b): b is RelatedBookDetail & { year: number | null; countryCode: string; countryName: string } => !!b)

  const recentNews = newsItems

  // ── Deduplicated metadata for Related section ────────────────────────────────
  const uniqueCountries = [...new Map(
    book.bans
      .filter(b => b.countries)
      .map(b => [b.country_code, { code: b.country_code, name: b.countries!.name_en }])
  ).values()]

  const uniqueReasonSlugs = [...new Set(
    book.bans.flatMap(b => b.ban_reason_links.map(l => l.reasons?.slug).filter(Boolean) as string[])
  )].filter(s => s !== 'other')

  const primaryAuthor = book.book_authors[0]?.authors

  // ── Next steps (after the bans table) ────────────────────────────────────────
  // At most two links, chosen for what this record is — not the same pair on
  // every page (UX review 2026-11-11):
  //   1. the author, when the archive holds more than one of their books, with
  //      the real count;
  //   2. the place, when every ban is in one country — the school list for a
  //      US title removed only from schools, the country page otherwise;
  //   3. a reason, only when a source STATES it. An inferred reason is our
  //      classification of the book, not something to send a reader after.
  // One relevant link beats two arbitrary ones, so an empty list is fine.
  const authorBookCount = primaryAuthor?.slug ? await countBooksByAuthorSlug(primaryAuthor.slug) : 0
  const statedReasonTally = new Map<string, number>()
  for (const c of banClusters) {
    for (const slug of c.stated_reason_slugs) {
      if (slug !== 'other') statedReasonTally.set(slug, (statedReasonTally.get(slug) ?? 0) + c.bans.length)
    }
  }
  const topStatedReason = [...statedReasonTally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
  const onlyCountry = uniqueCountries.length === 1 ? uniqueCountries[0] : null
  const schoolOnly = sortedBans.length > 0 && sortedBans.every(b => b.scopes?.label_en === 'School')
  const nextSteps: { href: string; label: string; note?: string }[] = [
    ...(primaryAuthor?.slug && authorBookCount > 1
      ? [{ href: `/authors/${primaryAuthor.slug}`, label: `More books by ${primaryAuthor.display_name}`, note: `${authorBookCount.toLocaleString('en')} books in the archive` }]
      : []),
    ...(onlyCountry
      ? [onlyCountry.code === 'US' && schoolOnly
          ? { href: '/search?country=US&scope=school', label: 'Explore school book restrictions in the United States' }
          : { href: `/countries/${onlyCountry.code.toLowerCase()}`, label: `More documented books in ${withArticle(onlyCountry.name)}` }]
      : []),
    ...(topStatedReason
      ? [{ href: `/reasons/${topStatedReason}`, label: `More books banned for ${BOOK_REASON_PHRASE[topStatedReason] ?? topStatedReason}` }]
      : []),
  ].slice(0, 2)
  // "Related" at the foot of the page repeats neither of them.
  const nextStepHrefs = new Set(nextSteps.map(st => st.href))

  const bookshopHref = getBookshopUrl({ isbn13: book.isbn13, bookshopIsbn13: book.bookshop_isbn13, bookshopStatus: book.bookshop_status })
  // Quiet buy-link in the hero (under the ISBN), for readers who don't scroll
  // to the "Find this book" panel far below. Only shown when we have a real
  // per-book deep link (never the storefront) and affiliates aren't editorially
  // suppressed — mirrors the panel's own gate. Tracked as source 'book-hero'
  // so its conversion can be compared against the bottom panel.
  const showBookshopHeroLink =
    getBookshopLinkType(bookshopHref) === 'deep' &&
    book.warning_level !== 'context' &&
    book.warning_level !== 'extended'
  // Product deep link when the Rakuten enrichment resolved one; search
  // fallback otherwise (title + author tokens on Kobo's own search).
  const koboHref =
    getKoboProductUrl(book.kobo_url, `book-${book.slug}`) ??
    getKoboUrl(primaryAuthor ? `${book.title} ${primaryAuthor.display_name}` : book.title, `book-${book.slug}`)

  // ── Schema.org JSON-LD ─────────────────────────────────────────────────────
  // Book + BreadcrumbList, emitted as <script type="application/ld+json">.
  // Sits alongside the existing Google-Scholar citation_* meta tags (built via
  // buildCitationMeta in generateMetadata above) — those target academic
  // indexers; this targets Google's Knowledge Panel and rich-result eligibility.
  //
  // Only fields with real values are emitted; null/empty fields are dropped so
  // we never expose placeholder strings to crawlers. The canonical URL is the
  // same one used in generateMetadata's alternates.canonical.
  const canonicalUrl = `https://www.banned-books.org/books/${book.slug}`
  const authorList = book.book_authors
    .map(ba => ba.authors)
    .filter((a): a is { display_name: string; slug: string | null; awards: unknown } => !!a)
  const alternateNames = [book.title_native, book.title_english_meaningful, book.title_transliterated]
    .filter((t): t is string => !!t && t.trim() !== '' && t.trim().toLowerCase() !== book.title.trim().toLowerCase())
  const bookJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    '@id': `${canonicalUrl}#book`,
    name: book.title,
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
  }
  if (alternateNames.length > 0) {
    bookJsonLd.alternateName = alternateNames.length === 1 ? alternateNames[0] : alternateNames
  }
  if (authorList.length > 0) {
    bookJsonLd.author = authorList.map(a => {
      const personAwards = parseAwards(
        book.book_authors.find(ba => ba.authors?.display_name === a.display_name)?.authors?.awards,
      )
      // Organization "authors" (Disney, OUP, …) are Organization nodes on their
      // own page (#organization); everyone else is a Person (#person). Emitting
      // the same @id here links Book→author to that entity across pages.
      const isOrg = !!a.slug && isOrganizationAuthor(a.slug)
      return {
        '@type': isOrg ? 'Organization' : 'Person',
        ...(a.slug ? { '@id': `https://www.banned-books.org/authors/${a.slug}#${isOrg ? 'organization' : 'person'}` } : {}),
        name: a.display_name,
        ...(a.slug ? { url: `https://www.banned-books.org/authors/${a.slug}` } : {}),
        ...(personAwards.length > 0 ? { award: personAwards.map(awardSchemaText) } : {}),
      }
    })
  }
  // Speakable schema — hints to voice-search + AI Overview which parts of
  // the page to read aloud when citing the entry. Points at the H1-zone
  // topical subtitle ("Banned in X for Y") and the fact line right under
  // it ("15 documented bans · earliest in 1945 · 10 still active"). Both
  // carry the direct-answer content curated for the "why was X banned"
  // query family. Google-supported per Article/WebPage; ignored otherwise.
  bookJsonLd.speakable = {
    '@type': 'SpeakableSpecification',
    cssSelector: ['[data-speakable="topic"]', '[data-speakable="complement"]'],
  }
  if (book.original_language) bookJsonLd.inLanguage = book.original_language
  if (book.first_published_year) bookJsonLd.datePublished = String(book.first_published_year)
  if (book.description_book) bookJsonLd.description = book.description_book
  if (book.cover_url && !gated) bookJsonLd.image = book.cover_url
  if (book.isbn13) bookJsonLd.isbn = book.isbn13
  if (book.genres && book.genres.length > 0) bookJsonLd.genre = book.genres
  // Pulitzer is book-level → schema.org `award` on the Book; Nobel is
  // author-level → `award` on the author Person above.
  if (bookAwards.length > 0) {
    const aw = bookAwards.map(awardSchemaText)
    bookJsonLd.award = aw.length === 1 ? aw[0] : aw
  }
  // dateModified bumps on every UPDATE via the public.set_updated_at trigger
  // installed in migration 20260515143605. Crawlers (especially Bing &
  // AI-Overview reranking) use this as a freshness signal — without it our
  // enrichment passes were invisible to indexers.
  if (book.updated_at) bookJsonLd.dateModified = book.updated_at
  // Data-quality signal for AI-citation surfaces. additionalProperty is the
  // schema.org escape hatch for fields that don't map to a built-in property;
  // we expose the classification level + an explainer URL so crawlers can
  // pick up the provenance signal without it taking up visual real estate.
  bookJsonLd.additionalProperty = {
    '@type': 'PropertyValue',
    propertyID: 'dataQualityStatus',
    name: 'Data quality',
    value: book.data_quality_status,
    url: 'https://www.banned-books.org/data-quality',
  }

  // Direct-answer + FAQPage. The lead paragraph renders right after the
  // hero (visible to users); the FAQ JSON-LD targets Google's Featured
  // Snippet / People-Also-Ask / AI Overview surfaces.
  const banSummary = buildBanSummary(book.title, author, sortedBans)
  const faqJsonLd = banSummary && banSummary.faqItems.length > 0
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: banSummary.faqItems.map(it => ({
          '@type': 'Question',
          name: it.q,
          acceptedAnswer: { '@type': 'Answer', text: it.a },
        })),
      }
    : null

  // Breadcrumb mirrors the visible <Breadcrumb> rendered above the hero.
  // The "Books" intermediate points at /search — the real catalogue-browse
  // page (filters by country, reason, scope). No /books index route exists.
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',  item: 'https://www.banned-books.org/' },
      { '@type': 'ListItem', position: 2, name: 'Books', item: 'https://www.banned-books.org/search' },
      { '@type': 'ListItem', position: 3, name: book.title, item: canonicalUrl },
    ],
  }

  // WebPage JSON-LD — names Banned Books as the page author/publisher so
  // citation tools (MyBib, ZoteroBib, Cite This For Me) can attribute the
  // catalogue page itself to us, instead of falling back to "Anon." The
  // Book LD above already carries the work's real author (Nabokov, etc.);
  // this LD is about the *page*, not the book. datePublished/dateModified
  // come from the books row so generators stop guessing the crawl year.
  const webPageJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url: canonicalUrl,
    name: `${book.title} — Banned Books`,
    author: { '@type': 'Organization', name: 'Banned Books', url: 'https://www.banned-books.org' },
    publisher: { '@type': 'Organization', name: 'Banned Books', url: 'https://www.banned-books.org' },
    about: { '@id': `${canonicalUrl}#book` },
  }
  if (book.created_at) webPageJsonLd.datePublished = book.created_at
  if (book.updated_at) webPageJsonLd.dateModified = book.updated_at

  // Escape `<` to prevent a malicious title from closing the script tag early.
  // JSON.stringify already escapes `&`, `'`, `"` inside string values.
  const ldHtml = (obj: unknown) => JSON.stringify(obj).replace(/</g, '\\u003c')

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      {gated && <GateOverlay country={book.gating_country} />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ldHtml(bookJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ldHtml(webPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ldHtml(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ldHtml(faqJsonLd) }}
        />
      )}
      <PageviewTracker entityType="book" entityId={book.id} />
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Books', href: '/search' },
          { label: book.title },
        ]}
      />


      {/* Hero */}
      <div className="flex flex-row gap-4 sm:gap-8 mb-8 sm:mb-10 items-start">
        <div className="shrink-0 w-[110px] sm:w-[200px]">
          {book.cover_url && !gated ? (
            <Image
              src={book.cover_url}
              alt={coverAlt(book.title, author, book.first_published_year)}
              width={240}
              height={360}
              className="rounded-lg shadow-md object-cover w-full h-auto"
              priority
              sizes="(max-width: 640px) 110px, 200px"
            />
          ) : (
            <BookCoverPlaceholder
              title={book.title}
              author={authorName(book)}
              slug={book.slug}
            />
          )}
        </div>
        <div className="flex flex-col justify-center gap-2 min-w-0">
          <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-oxblood">
            Book {book.first_published_year ? `· ${book.first_published_year}` : ''}
          </p>
          <h1
            className="font-serif text-3xl md:text-4xl font-semibold tracking-tight leading-[1.1] text-gray-900"
            lang={book.original_language && book.original_language !== 'en' ? book.original_language : undefined}
          >
            {book.title}
            <QualityCheck status={book.data_quality_status} />
          </h1>
          {banSummary && (() => {
            const t = banSummary.topic
            // Inline pathway CTAs — country + reason as Links so the
            // subtitle doubles as a "keep exploring" invitation without any
            // extra vertical space. Links inherit the oxblood/90 colour
            // from the wrapping p; hover:underline is the affordance cue.
            const country = t.scope.kind === 'country' ? (
              <Link
                href={`/countries/${t.scope.code.toLowerCase()}`}
                className="underline underline-offset-4 decoration-2 decoration-oxblood/40 hover:decoration-oxblood"
              >
                {t.scope.name}
              </Link>
            ) : (
              <>{t.scope.count} countries</>
            )
            const reason = t.reason ? (
              <>
                {' '}for{' '}
                <Link
                  href={`/reasons/${t.reason.slug}`}
                  className="underline underline-offset-4 decoration-2 decoration-oxblood/40 hover:decoration-oxblood"
                >
                  {t.reason.label}
                </Link>
              </>
            ) : null
            return (
              <>
                <p
                  data-speakable="topic"
                  className="text-base sm:text-lg font-medium text-oxblood/90 leading-snug"
                >
                  Banned in {country}{reason}
                </p>
                {/* The one fact line. It replaces two older summaries that
                    restated the subtitle: a red "N bans across M countries"
                    count at the foot of the hero and a quote-styled sentence
                    below it. Kept as real text in the first screen — it is the
                    second speakable selector (`complement`). */}
                <p data-speakable="complement" className="text-sm text-gray-600 leading-snug">
                  {banSummary.facts.map((fact, i) => (
                    <React.Fragment key={fact}>
                      {i > 0 && <span className="text-gray-300"> · </span>}
                      <span className={i === 0 ? 'font-medium text-red-600' : undefined}>{fact}</span>
                    </React.Fragment>
                  ))}
                </p>
              </>
            )
          })()}
          {/* Secondary title: English meaning (for transliterated/non-English titles)
              OR native-script form (for English canonical titles whose original is non-Latin).
              Suppressed when the alt-title equals the canonical title to avoid
              duplicating the H1 (cf. legacy backfill that set title_native = title for
              en/fr books — see migration 20260512092437). */}
          {(() => {
            const norm = (s: string) => s.trim().toLowerCase()
            const canonical = norm(book.title)
            const english =
              book.title_english_meaningful &&
              norm(book.title_english_meaningful) !== canonical
                ? book.title_english_meaningful
                : null
            const native =
              !english &&
              book.title_native &&
              norm(book.title_native) !== canonical
                ? book.title_native
                : null
            const subtitle = english ?? native
            if (!subtitle) return null
            return (
              <h2
                className="text-lg font-medium text-gray-700 leading-snug"
                lang={english ? 'en' : book.original_language ?? undefined}
              >
                {subtitle}
              </h2>
            )
          })()}
          {/* Transliteration annotation — small italic line under H1/H2, only
              shown when distinct from both. Pronunciation aid for non-Latin
              titles where the canonical is in Latin script + an English
              meaning is also present (i.e. all three differ). */}
          {book.title_transliterated &&
            book.title_transliterated.trim().toLowerCase() !== book.title.trim().toLowerCase() &&
            (!book.title_english_meaningful ||
              book.title_transliterated.trim().toLowerCase() !==
                book.title_english_meaningful.trim().toLowerCase()) && (
              <p className="text-sm italic text-gray-500">
                {book.title_transliterated}
              </p>
            )}
          <p className="text-gray-600">
            {book.book_authors.map((ba, i) => {
              if (!ba.authors) return null
              const { display_name, slug: authorSlug } = ba.authors
              return (
                <span key={i}>
                  {i > 0 && ', '}
                  {authorSlug ? (
                    <Link
                      href={`/authors/${authorSlug}`}
                      className="underline underline-offset-4 decoration-2 decoration-oxblood/40 hover:decoration-oxblood"
                    >
                      {display_name}
                    </Link>
                  ) : (
                    display_name
                  )}
                </span>
              )
            })}
            {book.first_published_year && (
              <span className="text-gray-400"> · {book.first_published_year}</span>
            )}
          </p>
          {(bookAwards.length > 0 || authorAwards.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {bookAwards.map((a, i) => (
                <AwardBadge key={`b${i}`} award={a} />
              ))}
              {authorAwards.map((a, i) => (
                <AwardBadge key={`a${i}`} award={a} />
              ))}
            </div>
          )}
          {bookAwards
            .filter((a) => a.motivation)
            .map((a, i) => (
              <p key={i} className="text-sm italic text-gray-600 leading-snug max-w-2xl">
                &ldquo;{a.motivation}&rdquo;{' '}
                <span className="not-italic text-gray-400">— {awardName(a)}, {a.year}</span>
              </p>
            ))}
          {book.isbn13 && (
            <p className="text-xs text-gray-400">ISBN {book.isbn13}</p>
          )}
          {showBookshopHeroLink && (
            <TrackedOutboundLink
              eventName="Bookshop Click"
              eventProperties={{ source: 'book-hero', bookSlug: slug, isbn13: book.isbn13 ?? null, linkType: 'deep' }}
              href={bookshopHref}
              target="_blank"
              rel={BOOKSHOP_REL}
              className="inline-flex items-center gap-1 self-start text-xs font-medium text-oxblood hover:underline"
            >
              Buy on Bookshop.org
              <span aria-hidden="true">→</span>
            </TrackedOutboundLink>
          )}
          {book.genres.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {book.genres.map((slug) => (
                <GenreBadge key={slug} slug={slug} />
              ))}
            </div>
          )}
          {/* Book-level themes (book_themes) — what the book features, linked
              to the theme hub; deliberately not styled as a ban reason. */}
          {(book.book_themes ?? []).length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {(book.book_themes ?? []).map(({ theme }) => {
                const t = themeByKey(theme)
                if (!t) return null
                return (
                  <Link
                    key={theme}
                    href={`/themes/${t.slug}`}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border border-neutral-300 text-gray-700 hover:border-gray-500"
                  >
                    <span aria-hidden="true">{t.icon}</span>
                    {t.chip}
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <QualityFlaggedNotice
        status={book.data_quality_status}
        entityLabel="book"
      />

      {/* The answer comes first. A reader who lands here from a search asked
          why (or where) this book was banned; the answer used to sit under the
          hero extras and "About this book", just below the first phone screen
          (853px on 1984, UX review 2026-11-11). It now follows the hero, ahead
          of the description, and ends with a jump to the evidence. */}
      {/* Why it was banned — ONE section for the book's own ban narrative. The
          lead is the synthesized description_ban when we have one, else (a) the
          promoted raw per-ban note(s), else (b) the where/when row summary. The
          longer censorship history (censorship_context, shown only when it adds
          facts — see isContextAdditive) continues under the same heading; it
          used to be a separate grey "Censorship history" section below, which
          read as a second answer to the same question. Next to a bare row
          summary the history is the narrative, so there it leads. */}
      {(banDescription || hasPromotedBanNote || banRowSummary || historyMode) && (() => {
        // Provenance: every pipeline that writes censorship_context is an LLM
        // (enrich-censorship-context-gpt, rewrite-descriptions-grounded, the
        // wiki-enrichment rewrite). Only vetted text reaches this point (see
        // historyMode); it follows the recorded facts.
        const history = historyMode === 'open' && historyIsSourced ? (
          <div>
            <p className="text-gray-700 leading-relaxed">{book.censorship_context}</p>
            <p className="mt-1.5 text-xs text-gray-500">
              Sources:{' '}
              {historySourcePages.map((src, i) => (
                <React.Fragment key={src.url}>
                  {i > 0 && ' · '}
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline underline-offset-2 decoration-blue-600/30"
                  >
                    {sourceHost(src.url)}<span aria-hidden="true">{'\u00a0'}↗</span>
                  </a>
                </React.Fragment>
              ))}
              . Summary written by AI from these sources; every sentence was matched to a passage on the cited page.
            </p>
            {/* The passages themselves, so a reader can check a sentence
                without hunting through the source. */}
            <details className="group mt-1.5">
              <summary className="cursor-pointer list-none text-xs [&::-webkit-details-marker]:hidden">
                <span className="text-oxblood underline underline-offset-2 decoration-oxblood/30 group-open:hidden">
                  Show the cited passages
                </span>
                <span className="hidden text-oxblood underline underline-offset-2 decoration-oxblood/30 group-open:inline">
                  Hide the cited passages
                </span>
              </summary>
              <ul className="mt-2 space-y-2">
                {historySources.map((src, i) => (
                  <li key={i} className="border-l-2 border-red-200 pl-3 text-xs text-gray-600">
                    <q className="whitespace-pre-line">{src.quote}</q>
                    <span className="text-gray-500"> — {sourceHost(src.url)}</span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        ) : historyMode === 'open' ? (
          <p className="text-gray-700 leading-relaxed">{book.censorship_context}</p>
        ) : null
        return (
          <section className="mb-8 rounded-xl bg-red-50 border border-red-100 px-5 py-4">
            <h2 className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-2">
              {banDescription || hasPromotedBanNote || historyMode === 'open'
                ? 'Why it was banned'
                : 'Where and when it was banned'}
            </h2>
            <div className="space-y-3">
              {banDescription ? (
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{banDescription}</p>
              ) : hasPromotedBanNote ? (
                <div className="space-y-2">
                  {promotedBanNotes.slice(0, PROMOTED_NOTES_SHOWN).map(({ where, note }) => (
                    <p key={note} className="text-gray-700 leading-relaxed">
                      <span className="font-medium text-gray-900">{where}:</span> {note}
                    </p>
                  ))}
                  {promotedNotesCapped && (
                    <p className="text-sm text-gray-600">
                      {promotedBanNotes.length - PROMOTED_NOTES_SHOWN} more recorded notes are in the table below.
                    </p>
                  )}
                </div>
              ) : banRowSummary && (
                <div className="space-y-2">
                  <p className="text-gray-700 leading-relaxed">
                    {banRowSummary.sentences.join(' ')}
                    {banRowSummary.more && <> {banRowSummary.more}</>}
                  </p>
                  {/* The generic "sources don't record the reason" note would
                      contradict an institution context that explains the removals;
                      PEN's note stays (it describes the source, still true). */}
                  {banRowSummary.sourceNote && (banRowSummary.sourceNote.startsWith('PEN') || institutionContexts.length === 0) && (
                    <p className="text-sm text-gray-500">{banRowSummary.sourceNote}</p>
                  )}
                </div>
              )}
              {history}
            </div>
            {sortedBans.length > 0 && (
              <p className="mt-3 text-sm">
                {/* To the table, not the timeline above it; and not "See all N":
                    part of a long table is folded behind "Show more entries". */}
                <a href="#ban-records" className="font-medium text-oxblood underline underline-offset-2 decoration-oxblood/30 hover:decoration-oxblood">
                  {sortedBans.length === 1
                    ? 'Explore the documented ban and its source'
                    : 'Explore the documented bans and their sources'}
                  <span aria-hidden="true"> ↓</span>
                </a>
              </p>
            )}
          </section>
        )
      })()}

      {featuredContexts.map(ctx => (
        <Link
          key={ctx.slug}
          href={`/contexts/${ctx.slug}`}
          className="group mb-8 block rounded-xl border border-neutral-200 bg-white px-5 py-4 transition-colors hover:border-oxblood"
        >
          <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">The wider story</span>
          <span className="mt-1 block font-serif text-lg font-semibold text-gray-900 group-hover:text-oxblood">{ctx.title}</span>
          <span className="mt-1 block text-sm leading-relaxed text-gray-600">{ctx.short}</span>
          <span className="mt-2 block text-sm font-medium text-oxblood">Read how countries have handled it <span aria-hidden="true">→</span></span>
        </Link>
      ))}

      {/* Censorship-event context (Liste Otto, the 1938 Nazi list, the Russian
          extremist register, the Loi Gayssot, …). Grounded, written once per
          event — for sparse titles this is the substance of the page, so it
          leads; a book with its own ban story shows it after the bans table
          instead (see contextAfterBans). */}
      {!contextAfterBans && <BanBackground items={eventBackground} />}

      {/* About the book */}
      {!book.description_book ? (
        <section className="mb-8">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">About this book</h2>
          {/* We only publish descriptions backed by a citable source. This book
              has none yet — better an honest note than an unverifiable AI synopsis.
              description_book stays NULL so JSON-LD omits it. */}
          <p className="text-sm text-gray-400 italic leading-relaxed">
            We only publish book descriptions backed by a citable source, and we
            haven&rsquo;t found one for this title yet.
          </p>
        </section>
      ) : (
        <section className="mb-8">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">About this book</h2>
          <p className="text-gray-700 leading-relaxed">
            {book.description_book}
          </p>
          {/* Source attribution — only when v2 enrichment recorded a source. */}
          {book.description_book && book.description_source_url && book.description_source_type && (
            <DescriptionSourceAttribution
              url={book.description_source_url}
              type={book.description_source_type}
            />
          )}
          {/* Consensus tier has no single source URL — label it plainly as AI-generated. */}
          {book.description_book && !book.description_source_url && book.description_source_type === 'ai_consensus' && (
            <p className="mt-2 text-xs text-gray-500">
              AI-generated summary — independently cross-checked by two models; not from a single cited source.
            </p>
          )}
        </section>
      )}

      {/* Institution + reason background (sourced, written once per district /
          per reason category; never a claim about this title). On a sparse page
          it stays up here, ahead of the table, where it is most of the
          substance; a book with its own ban story shows it after the table. */}
      {!contextAfterBans && <BanBackground items={otherBackground} />}

      {/* In the author's words — hand-curated primary-source clip (see
          lib/featured-videos.ts). Privacy-safe facade embed: no YouTube
          cookies/JS until the viewer clicks play. */}
      {featuredVideo && (
        <section className="mb-8">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">In the author’s words</h2>
          <div className={featuredVideo.maxWidth ?? 'max-w-2xl'}>
            <YouTubeEmbed videoId={featuredVideo.videoId} title={featuredVideo.title} start={featuredVideo.start} />
            <p className="mt-2 text-xs text-gray-500">{featuredVideo.credit}</p>
            {featuredVideo.note && (
              <p className="mt-1 text-xs italic text-gray-400">{featuredVideo.note}</p>
            )}
          </div>
        </section>
      )}

      {/* Bans table */}
      {sortedBans.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold mb-3">
            {distinctCountries === 1
              ? `Ban history in ${sortedBans[0].countries?.name_en ?? sortedBans[0].country_code}`
              : `Where ${book.title} has been banned`}
          </h2>
          <BanTimeline
            rows={timelineRows}
            firstPublishedYear={book.first_published_year}
            firstPublishedLabel="Published"
            caption={`${book.title}: ${book.bans.length} bans across ${timelineRows.length} ${timelineRows.length === 1 ? 'country' : 'countries'}.`}
            undatedLabels={undatedTimelineLabels}
          />
          {/* The hero counts bans, the table counts rows, and one row holds every
              ban recorded for the same country, year and kind of institution —
              so "27 documented bans" sat above 15 rows with no explanation
              (UX review 2026-11-11). Say what a row is; the fold button below
              counts in the same unit. */}
          <div id="ban-records" className="scroll-mt-20" />
          {sortedBans.length > banClusters.length && (
            <p className="mb-2 text-sm text-gray-600">
              {sortedBans.length.toLocaleString('en')} documented bans in {banClusters.length.toLocaleString('en')} {banClusters.length === 1 ? 'entry' : 'entries'}.
              {' '}One entry groups the bans recorded for the same country, year and kind of institution.
            </p>
          )}
          <CollapsibleRows
            hiddenCount={foldedClusters.length}
            hiddenHint={foldedHint}
            showLabel={`Show ${foldedClusters.length} more ${foldedClusters.length === 1 ? 'entry' : 'entries'}${foldedYearRange}`}
          >
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                  <tr>
                    <th className="text-left px-3 py-2.5 whitespace-nowrap">Country</th>
                    <th className="text-left px-3 py-2.5 whitespace-nowrap">Year</th>
                    <th className="text-left px-3 py-2.5 whitespace-nowrap hidden sm:table-cell">Where</th>
                    <th className="text-left px-3 py-2.5 whitespace-nowrap">Reasons</th>
                    <th className="text-left px-3 py-2.5 whitespace-nowrap hidden sm:table-cell">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {banClusters.map((c, clusterIndex) => {
                    // Rows past the fold: rendered, hidden until expanded.
                    const extra = clusterIndex >= shownClusterCount ? true : undefined
                    const districtCount = [...c.by_state.values()].reduce((n, list) => n + list.length, 0)
                    const stateCount = c.by_state.size
                    const hasLocations = c.nation_count > 0 || stateCount > 0
                    const sortedStates = [...c.by_state.entries()].sort((a, b) => a[0].localeCompare(b[0]))
                    return (
                      <React.Fragment key={c.key}>
                        <tr className="align-top" data-extra={extra}>
                          <td className="px-3 py-2.5 font-medium text-gray-900 whitespace-nowrap text-xs sm:text-sm">
                            <Link
                              href={`/countries/${c.country_code.toLowerCase()}`}
                              className="hover:underline"
                            >
                              {c.country_name}
                            </Link>
                          </td>
                          <td className="px-3 py-2.5 text-gray-600 whitespace-nowrap text-xs sm:text-sm">
                            {/* Year → /banned-books/[year]: the year hubs were near-orphans
                                (1 inbound link site-wide) although Bing ranks them. */}
                            {c.year_started != null && c.year_started >= 1000
                              ? (
                                <Link href={`/banned-books/${c.year_started}`} className="hover:underline">
                                  {c.year_started}
                                </Link>
                              )
                              : (c.year_started ?? '—')}
                            {c.status === 'historical' && (
                              <span className="ml-1 inline-flex items-center px-1 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-500">
                                lifted
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-gray-600 hidden sm:table-cell">
                            <div className="flex flex-wrap items-center gap-1">
                              {ACTION_ORDER.filter((a) => c.action_counts.has(a)).map((a) => (
                                <BanActionBadge
                                  key={a}
                                  action={a}
                                  count={c.bans.length > 1 ? c.action_counts.get(a) : undefined}
                                />
                              ))}
                              {c.scope_label && <span className="text-xs text-gray-500 whitespace-nowrap">{c.scope_label}</span>}
                            </div>
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="flex flex-wrap gap-1">
                              {[...c.reason_slugs].map((slug) => (
                                <ReasonBadge key={slug} slug={slug} inferred={!c.stated_reason_slugs.has(slug)} />
                              ))}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 hidden sm:table-cell">
                            {c.sources.length > 0 ? (
                              <div className="flex flex-col gap-0.5">
                                {c.sources.map((s) => (
                                  <a
                                    key={s.source_url}
                                    href={s.source_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:underline text-xs"
                                  >
                                    {s.source_name}
                                  </a>
                                ))}
                              </div>
                            ) : (
                              <span className="text-gray-400">—</span>
                            )}
                          </td>
                        </tr>
                        {/* Below sm the Where and Source columns are hidden, which
                            left a phone reader with no source at all for a row
                            and no action type either, although the legend under
                            the table explains those badges. Same content as the
                            two hidden cells, as a line under the row. The sources
                            are the ones cited across the row's member bans, so
                            for a grouped row the label says exactly that rather
                            than implying each source covers every record. */}
                        <tr className="sm:hidden" data-extra={extra}>
                          <td colSpan={5} className="px-3 pb-2.5 pt-0 text-xs text-gray-600 leading-relaxed">
                            <div className="flex flex-wrap items-center gap-1">
                              {ACTION_ORDER.filter((a) => c.action_counts.has(a)).map((a) => (
                                <BanActionBadge
                                  key={a}
                                  action={a}
                                  count={c.bans.length > 1 ? c.action_counts.get(a) : undefined}
                                />
                              ))}
                              {c.scope_label && <span className="text-gray-500">{c.scope_label}</span>}
                            </div>
                            <div className="mt-1">
                              <span className="text-gray-500">
                                {c.sources.length === 0
                                  ? 'No source link on record for this entry.'
                                  : c.bans.length > 1
                                    ? `${c.sources.length === 1 ? 'Source' : 'Sources'} cited for the ${c.bans.length} records in this entry: `
                                    : `${c.sources.length === 1 ? 'Source' : 'Sources'}: `}
                              </span>
                              {c.sources.map((s, i) => (
                                <React.Fragment key={s.source_url}>
                                  {i > 0 && <span className="text-gray-400"> · </span>}
                                  <a
                                    href={s.source_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 underline underline-offset-2 decoration-blue-600/30"
                                  >
                                    {s.source_name}<span aria-hidden="true">{'\u00a0'}↗</span>
                                  </a>
                                </React.Fragment>
                              ))}
                            </div>
                          </td>
                        </tr>
                        {hasLocations && (
                          <tr className="bg-gray-50/60" data-extra={extra}>
                            <td colSpan={5} className="px-3 pb-2.5 pt-0 text-xs text-gray-600 leading-relaxed">
                              {c.nation_count > 0 && (() => {
                                const labels = [...new Set(c.nation_institutions.map(nationInstitutionLabel))]
                                const heading = labels.length > 0 ? labels.join(', ') : 'Nationwide / statewide'
                                return (
                                  <div>
                                    <span className="font-medium text-gray-700">{heading}</span>
                                    {c.nation_count > 1 && (
                                      <span className="ml-1 text-gray-500">({c.nation_count} actions)</span>
                                    )}
                                  </div>
                                )
                              })()}
                              {(() => {
                                const stateLines = sortedStates.map(([state, districts]) => (
                                  <div key={state}>
                                    <span className="font-medium text-gray-700">{state}</span>
                                    {districts.length > 0 && (
                                      <span> — {districts.join(', ')}</span>
                                    )}
                                  </div>
                                ))
                                const tally = `${districtCount} district${districtCount === 1 ? '' : 's'} across ${stateCount} state${stateCount === 1 ? '' : 's'}`
                                // A long district list folds to one line — the
                                // tally plus a per-state count — and opens on
                                // demand. Native <details>: no JS, and the
                                // names stay in the HTML. One year of a widely
                                // removed title listed 20+ districts, which
                                // made a "short" table several screens tall.
                                if (districtCount > DISTRICTS_INLINE_MAX || stateCount > STATES_INLINE_MAX) {
                                  return (
                                    <details className="group">
                                      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                                        <span className="font-medium text-gray-700">{tally}</span>
                                        <span className="text-gray-500">
                                          {' — '}
                                          {sortedStates.map(([state, districts]) =>
                                            districts.length > 0 ? `${state} (${districts.length})` : state,
                                          ).join(', ')}
                                        </span>{' '}
                                        <span className="whitespace-nowrap font-medium text-oxblood underline underline-offset-2 decoration-oxblood/30 group-open:hidden">
                                          Show districts
                                        </span>
                                        <span className="hidden whitespace-nowrap font-medium text-oxblood underline underline-offset-2 decoration-oxblood/30 group-open:inline">
                                          Hide districts
                                        </span>
                                      </summary>
                                      <div className="mt-1">{stateLines}</div>
                                    </details>
                                  )
                                }
                                return (
                                  <>
                                    {stateLines}
                                    {!c.nation_count && stateCount > 0 && districtCount > 0 && (
                                      <div className="mt-1 text-[11px] text-gray-500">{tally}</div>
                                    )}
                                  </>
                                )
                              })()}
                            </td>
                          </tr>
                        )}
                        {(!hasPromotedBanNote || promotedNotesCapped) && c.description && (
                          <tr className="bg-amber-50/50" data-extra={extra}>
                            <td colSpan={5} className="px-3 pb-2.5 pt-0 text-xs text-gray-600 italic leading-relaxed">
                              {c.description}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
          </CollapsibleRows>

          {/* Legend — the canonical meaning of each action type, shown right
              where the actions appear (and consistent with /about + /challenged-books). */}
          <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
            <div className="flex items-center gap-1.5">
              <BanActionBadge action="banned" /> <span>removed from access (by law, or by a school or library)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <BanActionBadge action="restricted" /> <span>access limited, or removal pending review</span>
            </div>
            <div className="flex items-center gap-1.5">
              <BanActionBadge action="challenged" /> <span>formal complaint that led to removal</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center px-1 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-500">lifted</span>
              <span>ban since rescinded</span>
            </div>
            {banClusters.some((c) => [...c.reason_slugs].some((s) => !c.stated_reason_slugs.has(s))) && (
              <div className="flex items-center gap-1.5">
                <ReasonBadge slug="moral" inferred />
                <span>dashed reason: inferred from the book&apos;s content — the source records no reason</span>
              </div>
            )}
            <Link href="/challenged-books" className="text-blue-600 hover:underline">More on these terms →</Link>
          </dl>
        </section>
      )}

      {/* All sourced background, for books that lead with their own ban story:
          each item covers a subset of the rows in the table just above. */}
      {contextAfterBans && (
        <BanBackground
          heading="Background on these bans"
          items={[...eventBackground, ...otherBackground]}
        />
      )}

      {/* What next — after everything that belongs to THIS book: the answer, the
          records, and the background on those records. It first sat between the
          table and the background, where it invited the reader to leave while
          the history of these bans was still to come (reviewer, 2026-11-11).

          Three kinds of action, kept apart: onward links in the archive (at
          most two, see nextSteps), the reading-club guide, and sharing. One
          quiet neutral panel: red stays with the censorship facts and amber
          with the historical background, so this reads as navigation. */}
      <section className="mb-10 rounded-xl border border-gray-200 bg-gray-50 px-5 py-5" aria-labelledby="keep-exploring">
        <h2 id="keep-exploring" className="font-serif text-xl font-semibold text-gray-900">Keep exploring</h2>
        {nextSteps.length > 0 && (
          <ul className="mt-3 space-y-2.5">
            {nextSteps.map(step => (
              <li key={step.href} className="leading-snug">
                <Link
                  href={step.href}
                  className="font-medium text-oxblood underline underline-offset-2 decoration-oxblood/30 hover:decoration-oxblood"
                >
                  {step.label}
                  {step.note && <span className="font-normal"> — {step.note}</span>}
                  <span aria-hidden="true">{'\u00a0'}→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {/* On screen — deep link to this book's section of the adaptations
            essay (lib/screen-adaptations.ts; the anchor is the book slug). It
            was a card of its own above this panel; as one row here it costs a
            line instead of a block, and sits with the reading-club guide as
            the same kind of thing: more about this book elsewhere on the
            site. The icons tell the two rows apart at a glance. */}
        {screenEntry && (
          <div className="mt-5 border-t border-gray-200 pt-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-600">
              <Clapperboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {screenEntry.works.length > 0 ? 'On screen' : 'Never filmed'}
            </h3>
            <p className="mt-1.5 leading-snug">
              <Link
                href={screenAnchorHref(screenEntry.slug)}
                className="font-medium text-oxblood underline underline-offset-2 decoration-oxblood/30 hover:decoration-oxblood"
              >
                {screenEntry.bookPageLinkText}<span aria-hidden="true">{'\u00a0'}→</span>
              </Link>
            </p>
            <p className="mt-1 text-sm leading-snug text-gray-600">{screenEntry.verdictLine}.</p>
          </div>
        )}
        {readingClubLink && (
          <div className="mt-5 border-t border-gray-200 pt-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-600">
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Reading club · {readingClubLink.trackLabel}
            </h3>
            <p className="mt-1.5 leading-snug">
              <Link
                href={readingClubLink.href}
                className="font-medium text-oxblood underline underline-offset-2 decoration-oxblood/30 hover:decoration-oxblood"
              >
                Open the reading-club guide for {book.title}<span aria-hidden="true">{'\u00a0'}→</span>
              </Link>
            </p>
          </div>
        )}
        <div className="mt-5 border-t border-gray-200 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-600">Share this page</h3>
          <div className="mt-2">
            <ShareButtons
              url={`https://www.banned-books.org/books/${book.slug}`}
              title={book.title}
              banCount={book.bans.length}
              countryCount={distinctCountries}
              tone="strong"
            />
          </div>
        </div>
      </section>

      {/* Editorial note — context/extended tier only; placed after bans so the
          factual record comes first and editorial framing follows.
          inclusion_rationale is INTERNAL (admin only) and is intentionally not
          rendered here. extended_context is the public essay slot. */}
      {book.warning_level && book.warning_level !== 'none' && (
        <section className="mb-10 border-t border-gray-200 pt-5">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Editorial note
          </h2>
          {book.warning_level === 'extended' && book.extended_context && (
            <div className="prose prose-sm max-w-none text-gray-600 mb-2 whitespace-pre-line">
              {book.extended_context}
            </div>
          )}
          {bannedInFrance && (
            <p className="text-xs text-gray-500 leading-relaxed mb-2">
              Banned in France. On the statute behind it, see{' '}
              <Link href="/contexts/loi-gayssot" className="underline hover:no-underline">
                The Loi Gayssot — France’s Holocaust-denial law
              </Link>
              .
            </p>
          )}
          <p className="text-xs text-gray-500 leading-relaxed">
            On why we include works like this — see{' '}
            <Link href="/essays/what-we-document" className="underline hover:no-underline">
              What we document — and why that is a choice
            </Link>{' '}
            and{' '}
            <Link href="/essays/forbidden-knowledge-iceberg" className="underline hover:no-underline">
              Why &ldquo;forbidden knowledge&rdquo; iceberg lists collapse important distinctions
            </Link>
            .
          </p>
        </section>
      )}

      {/* Find this book — affiliate CTAs are suppressed for editorially-flagged
          tiers (context / extended). We don't want to earn affiliate revenue
          from works like Mein Kampf or The Turner Diaries even though we
          archive them. Free sources (Gutenberg / Internet Archive) still show.
          If neither free source is available AND affiliates are suppressed,
          the whole section is omitted so we don't render an empty amber card. */}
      {(() => {
        // Bucket B: no commercial path and no free-reading path, ever. The whole
        // section is omitted — affiliate, Gutenberg, and Internet Archive alike.
        if (gated) return null
        const affiliatesSuppressed = book.warning_level === 'context' || book.warning_level === 'extended'
        const hasGutenberg = !!book.gutenberg_id
        const hasArchive = book.archive_org_status === 'valid' && !!book.archive_org_id
        if (affiliatesSuppressed && !hasGutenberg && !hasArchive) return null
        return (
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-amber-600">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
          </svg>
          Find this book
        </h2>
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-5 flex flex-col gap-3">
          {book.gutenberg_id && (
            <a
              href={`https://www.gutenberg.org/ebooks/${book.gutenberg_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-emerald-100 border border-emerald-300 hover:bg-emerald-200 text-sm font-semibold text-emerald-800 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
              </svg>
              Read free on Project Gutenberg
            </a>
          )}
          {book.archive_org_status === 'valid' && book.archive_org_id && (
            <a
              href={`https://archive.org/details/${book.archive_org_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-emerald-100 border border-emerald-300 hover:bg-emerald-200 text-sm font-semibold text-emerald-800 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
              </svg>
              Read free on the Internet Archive
            </a>
          )}
          {!affiliatesSuppressed && (
            <>
              <div className="flex flex-col sm:flex-row gap-3">
                <TrackedOutboundLink
                  eventName="Bookshop Click"
                  eventProperties={{ source: 'book', bookSlug: slug, isbn13: book.isbn13 ?? null, linkType: getBookshopLinkType(bookshopHref) }}
                  href={bookshopHref}
                  target="_blank"
                  rel={BOOKSHOP_REL}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-oxblood hover:bg-oxblood/90 text-sm font-semibold text-white transition-colors shadow-sm"
                >
                  Buy on Bookshop.org
                </TrackedOutboundLink>
                <TrackedOutboundLink
                  eventName="Kobo Click"
                  eventProperties={{ source: 'book', bookSlug: slug, isbn13: book.isbn13 ?? null }}
                  href={koboHref}
                  target="_blank"
                  rel={KOBO_REL}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-amber-300 hover:border-amber-500 text-sm font-medium text-gray-700 transition-colors"
                >
                  Buy the ebook on Kobo
                </TrackedOutboundLink>
              </div>
              <p className="text-xs text-amber-800/70 text-center leading-relaxed">
                Bookshop.org and Kobo links are affiliate links — they support independent bookstores and this project at no extra cost to you.{' '}
                <Link href="/why-not-amazon" className="underline hover:no-underline">
                  Why we don&apos;t link to Amazon
                </Link>
              </p>
            </>
          )}
        </div>
      </section>
        )
      })()}

      {/* After the answer, the next steps and the book links: one quiet ask,
          in the page, never floating (UX review step 10). */}
      <SupportCard placement="book" />

      <CitationBlock
        entityType="book"
        entity={{
          title: book.title,
          authors: book.book_authors.map(ba => ba.authors?.display_name).filter((s): s is string => !!s),
          slug: book.slug,
        }}
        url={`https://www.banned-books.org/books/${book.slug}`}
      />

      {/* Last verified — feeds Book.dateModified in JSON-LD (above) and gives
          users + Google an explicit freshness signal that this catalogue
          entry is actively maintained. Uses the updated_at column added in
          migration 20260515143605, which bumps on every UPDATE via trigger. */}
      <div className="mt-6 mb-10">
        {book.updated_at && (
          <p className="text-xs text-gray-400">
            Last verified:{' '}
            <time dateTime={book.updated_at}>
              {new Date(book.updated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </time>
          </p>
        )}
        <QualityFooterLine
          status={book.data_quality_status}
          evaluatedAt={book.data_quality_evaluated_at}
        />
      </div>

      {/* Related */}
      {(primaryAuthor?.slug || uniqueCountries.length > 0 || uniqueReasonSlugs.length > 0 || similarBooks.length > 0 || booksInCountry.length > 0 || booksForReason.length > 0) && (
        <section className="mb-10">
          <h2 className="text-lg font-semibold mb-4">Related</h2>
          <div className="flex flex-col gap-5">

            {/* Author + countries + reasons chips */}
            <div className="flex flex-wrap gap-2">
              {primaryAuthor?.slug && !nextStepHrefs.has(`/authors/${primaryAuthor.slug}`) && (
                <Link
                  href={`/authors/${primaryAuthor.slug}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  ✍️ More books by {primaryAuthor.display_name}
                </Link>
              )}
              {uniqueCountries.filter(c => !nextStepHrefs.has(`/countries/${c.code.toLowerCase()}`)).map(c => (
                <Link
                  key={c.code}
                  href={`/countries/${c.code.toLowerCase()}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  🌍 Books banned in {c.name}
                </Link>
              ))}
              {uniqueReasonSlugs.filter(rSlug => !nextStepHrefs.has(`/reasons/${rSlug}`)).map(rSlug => (
                <Link
                  key={rSlug}
                  href={`/reasons/${rSlug}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  More {reasonLabel(rSlug)} bans
                </Link>
              ))}
            </div>

            {/* Similar books */}
            {similarBooks.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  Books banned for similar reasons
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {similarBooks.map(sim => (
                    <Link
                      key={sim.slug}
                      href={`/books/${sim.slug}`}
                      className="group flex flex-col gap-2"
                    >
                      <div className="aspect-[2/3] rounded-lg overflow-hidden bg-gray-100">
                        {sim.cover_url ? (
                          <Image
                            src={sim.cover_url}
                            alt={coverAlt(sim.title, sim.authorName)}
                            width={160}
                            height={240}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                        ) : (
                          <BookCoverPlaceholder title={sim.title} slug={sim.slug} className="h-full" />
                        )}
                      </div>
                      <p className="text-xs font-medium text-gray-800 leading-snug line-clamp-2 group-hover:underline">
                        {sim.title}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Two-up: more books banned in [Country] / for [Reason] */}
            {((primaryCountry && booksInCountry.length > 0) || (primaryReason && booksForReason.length > 0)) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-8">
                {primaryCountry && booksInCountry.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-3 leading-snug">
                      More books banned in{' '}
                      <Link
                        href={`/countries/${primaryCountry.code.toLowerCase()}`}
                        className="text-red-600 hover:underline"
                      >
                        {primaryCountry.name}
                      </Link>
                    </h3>
                    <div className="flex flex-col gap-3">
                      {booksInCountry.map(b => (
                        <Link
                          key={b.id}
                          href={`/books/${b.slug}`}
                          className="group flex gap-3 items-start"
                        >
                          <div className="shrink-0 w-12 h-[72px] relative overflow-hidden rounded shadow-sm">
                            {b.cover_url ? (
                              <Image
                                src={b.cover_url}
                                alt={coverAlt(b.title, b.authorName)}
                                fill
                                className="object-cover"
                                sizes="48px"
                              />
                            ) : (
                              <BookCoverPlaceholder title={b.title} author={b.authorName} slug={b.slug} className="absolute inset-0 w-full h-full" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 leading-snug group-hover:underline line-clamp-2">
                              {b.title}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                              {b.authorName}
                              {b.year != null && (
                                <span className="text-gray-400"> · banned {b.year}</span>
                              )}
                            </p>
                            {b.reasons.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {b.reasons.slice(0, 3).map(r => <ReasonBadge key={r} slug={r} />)}
                              </div>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {primaryReason && booksForReason.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-3 leading-snug">
                      More books banned for{' '}
                      <Link
                        href={`/reasons/${primaryReason.slug}`}
                        className="text-red-600 hover:underline"
                      >
                        {reasonLabel(primaryReason.slug)}
                      </Link>{' '}
                      content
                    </h3>
                    <div className="flex flex-col gap-3">
                      {booksForReason.map(b => (
                        <Link
                          key={b.id}
                          href={`/books/${b.slug}`}
                          className="group flex gap-3 items-start"
                        >
                          <div className="shrink-0 w-12 h-[72px] relative overflow-hidden rounded shadow-sm">
                            {b.cover_url ? (
                              <Image
                                src={b.cover_url}
                                alt={coverAlt(b.title, b.authorName)}
                                fill
                                className="object-cover"
                                sizes="48px"
                              />
                            ) : (
                              <BookCoverPlaceholder title={b.title} author={b.authorName} slug={b.slug} className="absolute inset-0 w-full h-full" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 leading-snug group-hover:underline line-clamp-2">
                              {b.title}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                              {b.authorName}
                              {b.year != null && (
                                <span className="text-gray-400"> · banned {b.year}</span>
                              )}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              Banned in {b.countryName}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Recent news */}
      {recentNews.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Recent news</h2>
            <Link href="/news" className="text-xs text-gray-400 hover:text-gray-700 transition-colors">
              All news →
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {recentNews.map((item) => (
              <a
                key={item.id}
                href={item.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group border border-gray-200 rounded-xl px-4 py-3 hover:border-gray-400 transition-colors"
              >
                <p className="text-sm font-medium text-gray-900 group-hover:underline leading-snug mb-1">
                  {item.title}
                </p>
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-1.5">
                  {item.summary}
                </p>
                <p className="text-xs text-gray-400">
                  {item.source_name}
                  {item.published_at && (
                    <> · {new Date(item.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</>
                  )}
                </p>
              </a>
            ))}
          </div>
        </section>
      )}

    </main>
  )
}
