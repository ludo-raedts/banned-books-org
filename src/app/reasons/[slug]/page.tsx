// ISR: re-render every hour. Same migration rationale as country detail:
// no per-request mutations, content changes on enrichment cycles.
export const revalidate = 86400

import { cache } from 'react'
import type { Metadata } from 'next'
import Link from '@/components/link'
import { notFound } from 'next/navigation'
import { adminClient } from '@/lib/supabase'

// ── Light sweep over a reason's ban links ───────────────────────────────────
// One paginated pass yields every aggregate the page AND its metadata need
// (distinct books, per-book event counts, countries, years, active/total
// counts) WITHOUT hydrating thousands of full book rows. Shared via React
// cache() so generateMetadata and the page run it once per request — the
// metadata used to read a separate 2,000-link sample, so the <meta
// description> book count disagreed with the H1 for the big reasons
// (political 10.9k, moral 5.1k, sexual 3.3k, lgbtq 2.8k books).
type ReasonSweep = {
  bookCountById: Map<number, number>   // book_id → events citing this reason
  // Books with at least one link a source records (basis NULL). The rest are
  // PEN/Magnusson school removals whose theme was classified from the book's
  // content (ban_reason_links.basis = 'inferred', migration 20261026090000).
  statedBookIds: Set<number>
  countryBanCounts: Map<string, number>
  yearSet: Set<number>
  yearCounts: Map<number, number>
  totalBans: number
  activeBans: number
}

const getReasonSweep = cache(async (reasonId: number): Promise<ReasonSweep> => {
  const supabase = adminClient()
  const sweep: ReasonSweep = {
    bookCountById: new Map(),
    statedBookIds: new Set(),
    countryBanCounts: new Map(),
    yearSet: new Set(),
    yearCounts: new Map(),
    totalBans: 0,
    activeBans: 0,
  }
  // Keyset pagination on ban_id (unique for a fixed reason_id): OFFSET made each
  // page rescan everything before it, and 'religious' (~9k links after the Index
  // 1877 import) tipped the last pages over statement_timeout in the build.
  let afterBanId = 0
  while (true) {
    const { data, error } = await supabase
      .from('ban_reason_links')
      .select('ban_id, basis, bans(book_id, country_code, year_started, status)')
      .eq('reason_id', reasonId)
      .gt('ban_id', afterBanId)
      .order('ban_id')
      .limit(1000)
    if (error) throw error
    if (!data || data.length === 0) break
    afterBanId = data[data.length - 1].ban_id as number
    for (const bl of data) {
      const ban = bl.bans as unknown as { book_id?: number; country_code?: string; year_started?: number | null; status?: string } | null
      if (!ban) continue
      sweep.totalBans++
      if (ban.status === 'active') sweep.activeBans++
      if (ban.book_id) sweep.bookCountById.set(ban.book_id, (sweep.bookCountById.get(ban.book_id) ?? 0) + 1)
      if (ban.book_id && (bl as { basis?: string | null }).basis !== 'inferred') sweep.statedBookIds.add(ban.book_id)
      if (ban.country_code) sweep.countryBanCounts.set(ban.country_code, (sweep.countryBanCounts.get(ban.country_code) ?? 0) + 1)
      if (ban.year_started != null) {
        sweep.yearSet.add(ban.year_started)
        sweep.yearCounts.set(ban.year_started, (sweep.yearCounts.get(ban.year_started) ?? 0) + 1)
      }
    }
    if (data.length < 1000) break
  }
  return sweep
})
import { searchBooks } from '@/lib/book-search'
import { reasonPhrase } from '@/lib/reason-phrases'
import { THEMES } from '@/lib/themes'
import { reasonLabel, reasonIcon } from '@/components/reason-badge'
import ReasonCatalogueBrowser, { type ApiBook } from '@/components/reason-catalogue-browser'
import BookCardCompact from '@/components/home/BookCardCompact'
import SectionShell from '@/components/section/SectionShell'
import SectionHeader from '@/components/section/SectionHeader'
import Eyebrow from '@/components/section/Eyebrow'
import FaqSection from '@/components/home/FaqSection'
import CitationBlock from '@/components/citation-block'
import YearStrip from '@/components/year-strip'
import BreadcrumbJsonLd from '@/components/breadcrumb-jsonld'
import PageviewTracker from '@/components/pageview-tracker'
import type { FaqItem } from '@/components/faq-accordion'
import { BookshopListEmbed } from '@/components/bookshop-list-embed'
import { getBookshopListForReason, bookshopListUrl } from '@/lib/bookshop-lists'
import { getReadingClubThemeForReason } from '@/lib/reading-club-data'

// Long-form editorial intros per reason — anchored on the reason page so
// the prose surfaces in both the visible <p> below the hero and the
// CollectionPage JSON-LD description. Slugs match the `reasons` table.
// *Titles* are marked with asterisks and rendered in italics.
const REASON_INTROS: Record<string, string> = {
  lgbtq: "This page lists books tagged for LGBTQ+ content. The American Library Association names LGBTQIA+ content among the most common grounds in current challenges to books in the United States. Elsewhere the measures differ: in 2014 Singapore's National Library Board removed *And Tango Makes Three* from its children's section; after protests it was moved to the adult section. Almost all of these tags on United States school records are inferred from a book's content; the source did not state them.",
  political: "This page lists books restricted for political reasons, such as criticism of a government or a dissenting ideology. In the Soviet Union, for example, Boris Pasternak's *Doctor Zhivago* was not published until 1988, and in 1974 the censor ordered foreign editions of Aleksandr Solzhenitsyn's works seized. Outside the United States the tag often describes a whole list, such as a wartime index, rather than a reason stated for each title. On United States school records the tags are almost all inferred from a book's content.",
  religious: "This page lists books restricted for religious reasons, including blasphemy. The Catholic Church's Index of Prohibited Books, maintained from 1559 to 1966, named works by Galileo, Descartes, Locke, Voltaire and Hume, among many others. Salman Rushdie's *The Satanic Verses* was banned in several countries from 1988, and in 1989 Ayatollah Khomeini issued a fatwa against its author. Tags on United States school records are almost all inferred from a book's content.",
  sexual: "This page lists books restricted for sexual content. Some cases went to court: Gustave Flaubert was acquitted in 1857 over *Madame Bovary*, and Penguin Books was acquitted in 1960 for publishing *Lady Chatterley's Lover*. Others were import or sales bans, such as those on *Lolita* in France and Australia in the 1950s. Most records on this page are removals or restrictions in United States schools. Almost all of these tags on United States school records are inferred from a book's content; the source did not state them.",
  violence: "This page lists books tagged for violent content. Nearly all of these records concern United States schools. Almost all of these tags on United States school records are inferred from a book's content; the source did not state them. The tag therefore describes what is in a book more often than the reason anyone gave for removing it.",
  racial: "This page lists books tagged for how they deal with race, and books restricted for racist content. These are different cases: *Adventures of Huckleberry Finn* has been challenged over its use of a slur, while Brazil banned Hitler's *Mein Kampf* in 1971 as inciting hatred against Jews. Most records concern United States schools. Almost all of these tags on United States school records are inferred from a book's content; the source did not state them.",
  drugs: "This page lists books tagged for drug use. William S. Burroughs's *Naked Lunch*, for instance, was prosecuted for obscenity in the United States, and New Zealand's Indecent Publications Tribunal declared it indecent in 1967. Most records concern United States schools. Almost all of these tags on United States school records are inferred from a book's content; the source did not state them.",
  obscenity: "This page lists books restricted as obscene, a legal test whose meaning has changed over time and differs between countries. Laws such as Britain's Obscene Publications Act of 1857 and the United States Comstock Act of 1873 reached literature as well as pornography. Penguin's acquittal over *Lady Chatterley's Lover* in 1960 was a turning point in Britain, though prosecutions of books continued. Almost all of these tags on United States school records are inferred from a book's content; the source did not state them.",
  moral: "This page lists books restricted on broad moral grounds, such as being indecent or harmful to the young. The wording differs by country and period. Ireland's Censorship of Publications Act of 1929, for example, allowed books to be prohibited as indecent or obscene, or for advocating contraception or abortion. Most records on this page are removals or restrictions in United States schools. Almost all of these tags on United States school records are inferred from a book's content; the source did not state them.",
  language: "This page lists books tagged for offensive language, such as profanity or slurs. John Steinbeck's *Of Mice and Men*, J. D. Salinger's *The Catcher in the Rye* and Sherman Alexie's *The Absolutely True Diary of a Part-Time Indian* have all been challenged over their language. Nearly all records concern United States schools. Almost all of these tags on United States school records are inferred from a book's content; the source did not state them.",
  other: "This page lists books for which no reason is recorded, or whose recorded reason fits none of the other categories. A large part comes from South African prohibition records and from United States school records. A book's presence here does not mean that it was banned for an unusual reason.",
}

type Book = {
  id: number; title: string; slug: string; cover_url: string | null
  first_published_year: number | null; genres: string[]
  book_authors: { authors: { display_name: string } | null }[]
  bans: { id: number; status: string; country_code: string; year_started: number | null; countries: { name_en: string } | null; ban_reason_links: { reasons: { slug: string } | null }[] }[]
}

function authorName(book: Book) {
  return book.book_authors.map(ba => ba.authors?.display_name).filter(Boolean).join(', ')
}

function countryFlag(code: string): string {
  if (['SU', 'CS', 'DD', 'YU'].includes(code)) return '🚩'
  return [...code.toUpperCase()].map(c =>
    String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65)
  ).join('')
}

// Prebuild all 11 reason hubs at build time. These are high-authority landing
// pages (linked from every book sidebar, the reasons index, and essay intros),
// so a warm cache on the first crawler hit matters — an empty array left them
// to render on-demand (cold ISR miss + a DB sweep) on the first request.
// The old build-timeout concern is stale: the page was since slimmed to a
// light ban_reason_links sweep (no full-catalogue hydration), and /books/[slug]
// already prebuilds the full ~15.8k catalogue under the same build, so 11 more
// pages are well within the concurrency budget (staticGenerationRetryCount +
// staticGenerationMaxConcurrency in next.config.ts). Slugs come from the local
// REASON_INTROS registry so this stays DB-free.
export async function generateStaticParams() {
  return Object.keys(REASON_INTROS).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const label = reasonLabel(slug)
  if (!label || label === slug) return {}

  const supabase = adminClient()
  const { data: reason } = await supabase.from('reasons').select('id').eq('slug', slug).single()

  let bookCount = 0
  let statedCount = 0
  let topCountryNames: string[] = []
  if (reason) {
    // Same full sweep the page renders from (cache()d) — counts now match the H1.
    const { bookCountById, statedBookIds, countryBanCounts } = await getReasonSweep(reason.id)
    bookCount = bookCountById.size
    statedCount = statedBookIds.size

    const topCodes = [...countryBanCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([c]) => c)
    if (topCodes.length > 0) {
      const { data: names } = await supabase.from('countries').select('code, name_en').in('code', topCodes)
      const nameMap = new Map((names ?? []).map((c) => [c.code, c.name_en]))
      topCountryNames = topCodes.map((c) => nameMap.get(c) ?? c)
    }
  }

  // ≤ ~55 chars before the ' | Banned Books' suffix (was 68 → 84 total, truncated in SERPs).
  const title = `Books banned for ${reasonPhrase(slug)} – list and examples`

  const labelLower = label === 'LGBTQ+' ? 'LGBTQ+' : label.toLowerCase()
  const countryList =
    topCountryNames.length >= 3
      ? `${topCountryNames[0]}, ${topCountryNames[1]}, and ${topCountryNames[2]}`
      : topCountryNames.length === 2
        ? `${topCountryNames[0]} and ${topCountryNames[1]}`
        : topCountryNames[0] ?? ''

  let description: string
  if (bookCount === 0) {
    description = `Books banned for ${labelLower} content — examples, dates, scope, and source citations for every documented censorship entry.`
  } else if (countryList) {
    description = `${bookCount} ${bookCount === 1 ? 'book' : 'books'} banned for ${labelLower} content, recorded in countries including ${countryList}. Examples, dates, and source citations.`
  } else {
    description = `${bookCount} ${bookCount === 1 ? 'book' : 'books'} banned for ${labelLower} content. Examples, dates, scope, and source citations for every documented entry.`
  }
  // Mostly-inferred hubs (lgbtq, violence, racial…): lead with the books whose
  // source records the reason; the school removals count as theme, not reason.
  const themeCount = bookCount - statedCount
  if (themeCount > 0 && statedCount > 0) {
    description = `${statedCount.toLocaleString('en')} ${statedCount === 1 ? 'book' : 'books'} banned with ${reasonPhrase(slug)} as the recorded reason, plus ${themeCount.toLocaleString('en')} US school and library removals featuring it.`
  }
  if (description.length > 160) description = description.slice(0, 157) + '…'

  return { title, description, alternates: { canonical: `/reasons/${slug}` } }
}

export default async function ReasonPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const label = reasonLabel(slug)
  if (!label || label === slug) notFound()

  const supabase = adminClient()

  const { data: reason, error: reasonError } = await supabase.from('reasons').select('id, slug').eq('slug', slug).maybeSingle()
  // A DB error (statement timeout under load) must THROW, not 404: ISR caches a
  // notFound() for the whole revalidate window, so a slow moment turned real
  // pages into cached 404s. Throwing keeps the last good page.
  if (reasonError) throw reasonError
  if (!reason) notFound()

  // Light sweep (see getReasonSweep above; shared with generateMetadata). The
  // full catalogue is served client-side by <ReasonCatalogueBrowser> via
  // /api/books, so the page stays light + cacheable (previously this fetched
  // all ~5.8k books server-side and forced dynamic rendering via searchParams).
  const { bookCountById, statedBookIds, countryBanCounts, yearSet, yearCounts, totalBans, activeBans } = await getReasonSweep(reason.id)

  const bookCount = bookCountById.size
  const statedCount = statedBookIds.size
  const themeCount = bookCount - statedCount
  const countries = countryBanCounts.size
  const availableYears = [...yearSet].sort((a, b) => b - a)
  const earliestBanYear = yearSet.size > 0 ? Math.min(...yearSet) : null

  // Country names for the "top countries" section + the browser's dropdown
  // (≤ ~200 distinct codes, well under the URL cap).
  const allCodes = [...countryBanCounts.keys()]
  const countryNameMap = new Map<string, string>()
  if (allCodes.length > 0) {
    const { data: names } = await supabase.from('countries').select('code, name_en').in('code', allCodes)
    for (const c of (names ?? []) as { code: string; name_en: string }[]) countryNameMap.set(c.code, c.name_en)
  }
  const countryOptions = allCodes
    .map(code => ({ code, name: countryNameMap.get(code) ?? code }))
    .sort((a, b) => a.name.localeCompare(b.name))
  const topCountries = [...countryBanCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([code, count]) => ({ code, name_en: countryNameMap.get(code) ?? code, count }))

  // Hydrate the top books by reason-scoped event count: top 12 for the "Most
  // banned" cards, top 50 for the JSON-LD ItemList. One .in() (≤50 ids).
  // Books whose source records the reason rank first — they are the examples
  // a "banned for {reason}" hub can stand behind; theme-classified school
  // removals follow.
  const rankedIds = [...bookCountById.entries()]
    .sort((a, b) =>
      Number(statedBookIds.has(b[0])) - Number(statedBookIds.has(a[0])) || b[1] - a[1])
    .map(([id]) => id)
  const topIds = rankedIds.slice(0, 50)
  let topBooks: Book[] = []
  if (topIds.length > 0) {
    const { data } = await supabase
      .from('books')
      .select(`
        id, title, slug, cover_url, first_published_year, genres,
        book_authors(authors(display_name)),
        bans(id, status, country_code, year_started, countries(name_en), ban_reason_links(reasons(slug)))
      `)
      .in('id', topIds)
    const byId = new Map(((data ?? []) as unknown as Book[]).map(b => [b.id, b]))
    topBooks = topIds.map(id => byId.get(id)).filter(Boolean) as Book[]
  }

  // BookCardCompact shape — slim view-model so the homepage rail chrome wraps
  // every card on the page.
  const topBookCards = topBooks.slice(0, 12).map(book => {
    const count = bookCountById.get(book.id) ?? 0
    return {
      id: book.id,
      title: book.title,
      slug: book.slug,
      cover_url: book.cover_url,
      author: authorName(book),
      context: `${count.toLocaleString('en')} documented ${count === 1 ? 'event' : 'events'}`,
    }
  })

  // Initial (unfiltered, most-banned) catalogue page — server-fetched for SSR
  // and SEO; <ReasonCatalogueBrowser> takes over filtering/pagination client-side.
  const initial = await searchBooks({ reason: slug, sort: 'bans', limit: 48 })
  const initialBooks = initial.books as unknown as ApiBook[]
  const initialTotal = initial.total

  // ── Editorial copy ───────────────────────────────────────────────────────────
  const intro = REASON_INTROS[slug]
  const phrase = reasonPhrase(slug)
  const sentencePhrase = phrase.charAt(0).toUpperCase() + phrase.slice(1)

  let reasonLead: string | null = null
  // Theme hub that covers the same ground as a book-level theme (lgbtq, racial).
  const themeLink = THEMES.find(t => t.reasonSlug === slug) ?? null
  // Shown on hubs where part of the count is theme-classified, not a recorded reason.
  const themeNote = themeCount > 0
    ? `${themeCount.toLocaleString('en')} further ${themeCount === 1 ? 'book was' : 'books were'} removed from US schools and libraries and ${themeCount === 1 ? 'features' : 'feature'} ${phrase}. Their sources (PEN America's Index of School Book Bans, the Magnusson database) record where, when and how a book was removed — not the reason given — so for these the theme is classified from the book's content, not from the ban.`
    : null
  if (bookCount > 0) {
    const head = themeCount > 0
      ? `${statedCount} ${statedCount === 1 ? 'book has' : 'books have'} been banned or challenged with ${phrase} recorded as the reason`
      : `${bookCount} ${bookCount === 1 ? 'book has' : 'books have'} been banned or challenged for ${phrase} worldwide`
    const tail = earliestBanYear && themeCount === 0 ? ` since ${earliestBanYear}` : ''
    reasonLead = `${head}${tail}.`
    if (themeNote) reasonLead += ` ${themeNote}`
    if (topCountries.length >= 2) {
      const names = topCountries.slice(0, 3).map(c => c.name_en).join(', ')
      reasonLead += ` ${sentencePhrase} bans are most frequently documented in ${names}.`
    }
  }

  // Hero stats — same shape as /scope/[slug] for cross-page consistency.
  type Stat = { value: string; label: string }
  const heroStats: Stat[] = []
  if (themeCount > 0) {
    heroStats.push({ value: statedCount.toLocaleString('en'), label: 'Reason on record' })
    heroStats.push({ value: themeCount.toLocaleString('en'), label: 'US removals by theme' })
  } else {
    heroStats.push({ value: bookCount.toLocaleString('en'), label: bookCount === 1 ? 'Book' : 'Books' })
  }
  heroStats.push({ value: totalBans.toLocaleString('en'), label: totalBans === 1 ? 'Documented event' : 'Documented events' })
  if (countries > 0) heroStats.push({ value: countries.toLocaleString('en'), label: countries === 1 ? 'Country' : 'Countries' })
  if (activeBans > 0) heroStats.push({ value: activeBans.toLocaleString('en'), label: 'Currently active' })
  if (earliestBanYear) heroStats.push({ value: String(earliestBanYear), label: 'Earliest record' })

  // ── JSON-LD ──────────────────────────────────────────────────────────────────
  const collectionUrl = `https://www.banned-books.org/reasons/${slug}`
  const collectionJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Books banned for ${phrase}`,
    url: collectionUrl,
    mainEntityOfPage: collectionUrl,
  }
  if (reasonLead) collectionJsonLd.description = reasonLead
  if (topBooks.length > 0) {
    collectionJsonLd.mainEntity = {
      '@type': 'ItemList',
      numberOfItems: bookCount,
      itemListElement: topBooks.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `https://www.banned-books.org/books/${b.slug}`,
        name: b.title,
      })),
    }
  }

  // FAQ — visible AND structured (the FaqSection emits FAQPage JSON-LD
  // inline, so the page no longer needs a separate <script> for it).
  const faqItems: FaqItem[] = []
  faqItems.push({
    q: `How many books have been banned for ${phrase}?`,
    a: `${themeCount > 0
      ? `${statedCount.toLocaleString('en')} ${statedCount === 1 ? 'book is' : 'books are'} documented as banned or challenged with ${phrase} as the recorded reason, and ${themeCount.toLocaleString('en')} more removed from US schools and libraries feature ${phrase} (their sources record no reason for those removals).`
      : `${bookCount.toLocaleString('en')} ${bookCount === 1 ? 'book is' : 'books are'} documented as banned or challenged for ${phrase} in this catalogue.`}${
      topCountries.length >= 1 ? ` ${topCountries[0].name_en} has the most documented cases.` : ''
    }`,
  })
  if (topCountries.length >= 2) {
    faqItems.push({
      q: `Where are ${phrase}-related book bans most common?`,
      a: `The countries with the most documented ${phrase} bans are ${topCountries.slice(0, 5).map(c => c.name_en).join(', ')}. See [the countries index](/countries) for the full geographic breakdown.`,
    })
  }
  if (earliestBanYear) {
    faqItems.push({
      q: `When did ${phrase}-based book censorship begin?`,
      a: `The earliest documented ${phrase} ban in this catalogue dates to ${earliestBanYear}.`,
    })
  }
  if (topBooks.length >= 3) {
    faqItems.push({
      q: `What books have been banned for ${phrase}?`,
      a: `Notable examples include ${topBooks.slice(0, 5).map(b => b.title).join(', ')}.`,
    })
  }

  const ldHtml = (obj: unknown) => JSON.stringify(obj).replace(/</g, '\\u003c')

  return (
    <main>
      <BreadcrumbJsonLd items={[{ label: 'Home', href: '/' }, { label: 'Reasons', href: '/reasons' }, { label }]} />
      <PageviewTracker entityType="reason" path={`/reasons/${slug}`} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ldHtml(collectionJsonLd) }}
      />

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="relative pt-10 md:pt-14 px-6 md:px-9 pb-10 md:pb-14 bg-white">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/reasons"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-neutral-500 hover:text-oxblood mb-6 transition-colors"
          >
            ← All reasons
          </Link>

          <Eyebrow>Reason · Banned for {label}</Eyebrow>

          <div className="flex items-center gap-4">
            <span className="text-4xl md:text-5xl leading-none" aria-hidden="true">{reasonIcon(slug)}</span>
            <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight leading-[1.05] text-gray-900">
              Books banned for {phrase}.
            </h1>
          </div>

          <div className="max-w-[820px]">
            <div className="mt-8 flex flex-wrap gap-x-10 gap-y-3 border-t border-black border-b border-neutral-200 py-4">
              {heroStats.map(s => (
                <div key={s.label}>
                  <div className="not-italic font-serif text-3xl md:text-4xl font-semibold tracking-tight text-oxblood tabular-nums">
                    {s.value}
                  </div>
                  <div className="mt-1 text-[11px] uppercase tracking-wider text-neutral-600">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
            {/* The two big numbers count different things; say so (UX review step 12). */}
            <p className="mt-2 text-xs text-neutral-600">
              The book figures count distinct titles. Events count every recorded ban, so one book can have several.
            </p>

            {reasonLead && bookCount > 0 && (
              <p className="mt-6 font-serif text-lg md:text-xl leading-relaxed text-gray-900">
                {/* Same content as `reasonLead` string (kept for JSON-LD)
                    but with inline Links on top-country names — matches the
                    /countries/[code] and /books/[slug] internal-linking
                    pattern (2026-07-06). */}
                {themeCount > 0 ? (
                  <>{statedCount.toLocaleString('en')} {statedCount === 1 ? 'book has' : 'books have'} been banned or challenged with {phrase} recorded as the reason.</>
                ) : (
                  <>
                    {bookCount} {bookCount === 1 ? 'book has' : 'books have'} been banned or challenged for {phrase} worldwide
                    {earliestBanYear && <> since {earliestBanYear}</>}
                    .
                  </>
                )}
                {topCountries.length >= 2 && (
                  <>
                    {' '}{sentencePhrase} bans are most frequently documented in{' '}
                    {topCountries.slice(0, 3).map((c, i, arr) => (
                      <span key={c.code}>
                        <Link
                          href={`/countries/${c.code.toLowerCase()}`}
                          className="underline underline-offset-4 decoration-2 decoration-oxblood/40 hover:decoration-oxblood"
                        >
                          {c.name_en}
                        </Link>
                        {i < arr.length - 1 && (i === arr.length - 2 ? ', and ' : ', ')}
                      </span>
                    ))}
                    .
                  </>
                )}
              </p>
            )}

            {themeNote && (
              <p className="mt-4 rounded-r-lg border-l-4 border-slate-300 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-gray-700">
                {themeNote}{' '}
                {themeLink && (
                  <>
                    <Link href={`/themes/${themeLink.slug}`} className="underline underline-offset-2 hover:text-gray-900">{themeLink.title}</Link>
                    {' · '}
                  </>
                )}
                <Link href="/methodology" className="underline underline-offset-2 hover:text-gray-900">Methodology</Link>
              </p>
            )}

            {intro && (
              <p className="mt-5 text-sm md:text-base leading-relaxed text-gray-700">
                {intro.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}
              </p>
            )}

            <YearStrip yearCounts={yearCounts} filter={{ reason: reason.slug }} className="mt-6" />
          </div>
        </div>
      </section>

      {/* ── Most banned for this reason (top 12) ───────────────────────── */}
      {topBookCards.length > 0 && (
        <SectionShell tone="cream" eyebrow="Ranked by event count">
          <SectionHeader
            title={`Most banned for ${phrase}`}
            subtitle="Titles affected by the largest number of documented events with this reason cited."
            accent="oxblood"
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {topBookCards.map(b => (
              <BookCardCompact key={b.id} book={b} />
            ))}
          </div>
        </SectionShell>
      )}

      {/* ── Where this reason appears most (top countries) ─────────────── */}
      {topCountries.length > 0 && (
        <SectionShell tone="white" eyebrow="By geography">
          <SectionHeader
            title={`Where ${phrase} bans are documented most`}
            subtitle="Countries with the highest number of bans citing this reason."
            accent="black"
          />
          <ol className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-2">
            {topCountries.map(c => (
              <li key={c.code}>
                <Link
                  href={`/countries/${c.code.toLowerCase()}`}
                  className="group flex items-baseline justify-between gap-3 py-3 border-b border-neutral-200 hover:border-oxblood transition-colors"
                >
                  <span className="flex items-baseline gap-2 min-w-0">
                    <span className="text-xl leading-none shrink-0" aria-hidden="true">{countryFlag(c.code)}</span>
                    <span className="font-serif text-base text-gray-900 group-hover:text-oxblood transition-colors truncate">{c.name_en}</span>
                  </span>
                  <span className="text-xs tabular-nums text-neutral-500 shrink-0">{c.count.toLocaleString('en')}</span>
                </Link>
              </li>
            ))}
          </ol>
        </SectionShell>
      )}

      {/* ── Reading-Club theme deeplink ─────────────────────────────────── */}
      {(() => {
        const theme = getReadingClubThemeForReason(slug)
        if (!theme) return null
        return (
          <section className="bg-white px-6 md:px-9 py-6 border-t border-neutral-200">
            <div className="max-w-3xl mx-auto">
              <Link
                href={`/reading-club/by-theme/${theme.slug}`}
                className="group flex items-start gap-3 text-sm text-gray-800 hover:text-oxblood transition-colors"
              >
                <span aria-hidden="true" className="text-oxblood text-base leading-none mt-0.5">★</span>
                <span>
                  <span className="font-semibold">Read together:</span>{' '}
                  discussion packs on {theme.inSentence} in our Reading Club
                  <span aria-hidden="true" className="opacity-70 group-hover:opacity-100"> →</span>
                </span>
              </Link>
            </div>
          </section>
        )
      })()}

      {/* ── Full catalogue (client-side filtered via /api/books) ─────────── */}
      <SectionShell tone="cream" eyebrow="Full catalogue">
        <SectionHeader
          title="Browse the full catalogue"
          subtitle={`All ${bookCount.toLocaleString('en')} titles. Filter by country, year, or status.`}
          accent="black"
        />
        <ReasonCatalogueBrowser
          reason={slug}
          initialBooks={initialBooks}
          initialTotal={initialTotal}
          countryOptions={countryOptions}
          years={availableYears}
        />
      </SectionShell>

      {/* ── Bookshop.org reading list (compact, below catalogue) ────────── */}
      {(() => {
        const bookshopSlug = getBookshopListForReason(slug)
        if (!bookshopSlug) return null
        return (
          <section className="bg-white px-6 md:px-9 py-8 md:py-10 border-t border-neutral-200">
            <div className="max-w-5xl mx-auto">
              <h3 className="font-serif text-lg md:text-xl font-semibold text-gray-900">
                Want to read some of these?
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                A short, curated list on Bookshop.org — every purchase supports independent bookstores.{' '}
                <a
                  href={bookshopListUrl(bookshopSlug)}
                  target="_blank"
                  rel="noopener"
                  className="text-oxblood hover:underline whitespace-nowrap"
                >
                  Open the full list ↗
                </a>
              </p>
              <div className="mt-5">
                <BookshopListEmbed slug={bookshopSlug} />
              </div>
            </div>
          </section>
        )
      })()}

      {/* ── Citation ────────────────────────────────────────────────────── */}
      <SectionShell tone="white">
        <CitationBlock
          entityType="essay"
          entity={{ title: `Books banned for ${phrase}`, slug }}
          url={`https://www.banned-books.org/reasons/${slug}`}
        />
      </SectionShell>

      {/* ── FAQ ─────────────────────────────────────────────────────────── */}
      <FaqSection
        items={faqItems}
        tone="cream"
        eyebrow={`About ${phrase} bans`}
        title="Frequently asked."
      />
    </main>
  )
}
