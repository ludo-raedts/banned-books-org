import type { Metadata } from 'next'
import Link from '@/components/link'
import { adminClient } from '@/lib/supabase'
import { ZENODO_CONCEPT_DOI, ZENODO_DOI_URL, ZENODO_VERSIONS } from '@/lib/zenodo'
import DatasetCheckoutButton from '@/components/dataset-checkout-button'
import TrackedOutboundLink from '@/components/tracked-outbound-link'
import SectionShell from '@/components/section/SectionShell'
import Eyebrow from '@/components/section/Eyebrow'
import { getSiteTotals } from '@/lib/site-totals'
import { getDatasetCounts } from '@/lib/dataset-updates'
import LicenseRequestForm from '@/components/license-request-form'
import sampleExample from '@/lib/dataset-sample-example.json'

const DATASET_PRICE_USD = 19.99
const LICENSE_TIERS = [
  {
    name: 'Organisation',
    price: 149,
    summary: 'For libraries, universities, newsrooms and other organisations using the data internally.',
    points: [
      'One organisation, all its staff and members',
      'Research, collection analysis, reporting, teaching',
      'Publish your own analyses and visualisations, with attribution',
    ],
  },
  {
    name: 'Commercial',
    price: 299,
    summary: 'For companies and projects that put the data inside a product, app or service for customers.',
    points: [
      'Everything in the Organisation licence',
      'Use inside a product, website or service offered to customers or the public',
      'No resale of the dataset itself',
    ],
  },
] as const

// Books in public/dataset-sample.json (scripts/build-dataset-sample.ts).
const SAMPLE_COUNT = 20

// ISR: dataset landing page reads totals (counts of books/authors/bans)
// for the marketing copy. Hourly regen catches enrichment-cycle growth
// without re-querying on every visit.
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Banned Books Dataset — Free Open CSV (CC-BY) + Full Dataset',
  description:
    'Free, citeable CSV dataset of book bans worldwide (CC-BY-4.0, permanent DOI) plus a full dataset in CSV, JSON and SQLite. A source for every ban.',
  alternates: { canonical: '/dataset' },
}

// Fill rate of the paid-only fields: the same counts the monthly update mail
// diffs (src/lib/dataset-updates.ts). Null when a count fails, so the page then
// shows no figures rather than wrong ones.
const getCoverage = () => getDatasetCounts(adminClient())

async function getStats() {
  const s = adminClient()
  const [totals, yearMinRes, yearMaxRes] = await Promise.all([
    getSiteTotals(),
    s.from('bans').select('year_started').not('year_started', 'is', null).order('year_started', { ascending: true }).limit(1).maybeSingle(),
    s.from('bans').select('year_started').not('year_started', 'is', null).order('year_started', { ascending: false }).limit(1).maybeSingle(),
  ])
  return {
    books: totals.books,
    bans: totals.bans,
    sources: totals.sources,
    countries: totals.countries,
    registerTitles: totals.registerTitles,
    registers: totals.registers,
    minYear: yearMinRes.data?.year_started ?? null,
    maxYear: yearMaxRes.data?.year_started ?? null,
  }
}

export default async function DatasetPage() {
  const [stats, coverage] = await Promise.all([getStats(), getCoverage()])

  const minYear = stats.minYear ?? 1900
  const maxYear = stats.maxYear ?? new Date().getUTCFullYear()
  // Pre-1000 CE bans (e.g. Ovid's Ars Amatoria, 8 AD) render as "8" without
  // an era marker, which reads like a typo. Tag them "AD" in the prose; the
  // ISO 8601 temporalCoverage below stays 4-digit-padded for validators.
  const minYearLabel = minYear < 1000 ? `${minYear} AD` : String(minYear)
  const datasetKeywords = [
    'book censorship',
    'banned books',
    'library censorship',
    'intellectual freedom',
    'challenged books',
    'school book bans',
    'government censorship',
    'international censorship',
    'free expression',
  ]
  const temporalCoverage = `${String(minYear).padStart(4, '0')}/${String(maxYear).padStart(4, '0')}`

  // The paid, full dataset is a commercial PRODUCT (with an Offer) — deliberately
  // NOT a second Dataset. Two Dataset entities sharing this page's URL/DOI made
  // Google Dataset Search drop the record; the open CC-BY-4.0 Dataset below is
  // now this page's sole Dataset entity.
  const productSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Banned Books — Full Dataset',
    description: `The full Banned Books dataset: ${stats.books.toLocaleString('en')} books banned, challenged, or restricted across ${stats.countries} countries (${stats.bans.toLocaleString('en')} ban records, ${minYearLabel}–${maxYear}), adding editorial prose, enrichment (ISBN-13, cover image URLs, author bios) and convenience formats (denormalised JSON + ready-to-query SQLite) on top of the open core. CSV, JSON, and SQLite.`,
    url: 'https://www.banned-books.org/dataset',
    image: 'https://www.banned-books.org/brand/compact-bb.png',
    brand: { '@type': 'Brand', name: 'Banned Books' },
    category: 'Dataset',
    keywords: datasetKeywords,
    offers: {
      '@type': 'Offer',
      price: DATASET_PRICE_USD.toFixed(2),
      priceCurrency: 'USD',
      url: 'https://www.banned-books.org/dataset',
      availability: 'https://schema.org/InStock',
    },
  }

  // Second Dataset entity: the OPEN, free, CC-BY-4.0 censorship core deposited on
  // Zenodo. Distinct from the commercial schema above — this one carries the
  // signals Google Dataset Search rewards (isAccessibleForFree, a real CC-BY
  // license URL, the concept DOI, and a Zenodo distribution). No Offer here: it
  // isn't sold. Only emitted once the concept DOI is live.
  const openDatasetSchema: Record<string, unknown> | null = ZENODO_DOI_URL
    ? {
        '@context': 'https://schema.org',
        '@type': 'Dataset',
        name: 'Banned Books — Open Censorship Core',
        description: `The open, verifiable censorship core of the Banned Books catalogue: structured facts about book bans, restrictions, and challenges across ${stats.countries} countries, with the reason taxonomy and source citations behind them. Released under CC-BY-4.0 as a citeable research dataset. Excludes the editorial prose, enrichment, and convenience formats of the commercial dataset.`,
        url: 'https://www.banned-books.org/dataset',
        identifier: ZENODO_DOI_URL,
        sameAs: ZENODO_DOI_URL,
        isAccessibleForFree: true,
        license: 'https://creativecommons.org/licenses/by/4.0/',
        creator: {
          '@type': 'Person',
          name: 'Ludo Raedts',
          url: 'https://www.banned-books.org/about',
          identifier: 'https://orcid.org/0009-0006-8358-7119',
          sameAs: 'https://orcid.org/0009-0006-8358-7119',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Banned Books',
          url: 'https://www.banned-books.org',
          logo: 'https://www.banned-books.org/brand/compact-bb.png',
        },
        keywords: datasetKeywords,
        temporalCoverage,
        spatialCoverage: { '@type': 'Place', name: 'Global (worldwide)' },
        variableMeasured: [
          'book title',
          'country of ban',
          'ban year (start, end)',
          'ban scope (school, government, prison)',
          'ban status (active, historical, rescinded)',
          'ban action type (banned, restricted, challenged)',
          'ban reason taxonomy',
          'source citation URL',
          'source verification status',
        ],
        distribution: {
          '@type': 'DataDownload',
          encodingFormat: 'text/csv',
          name: 'Open censorship core — CSV tables (Zenodo)',
          contentUrl: ZENODO_DOI_URL,
        },
        inLanguage: 'en',
      }
    : null
  // The Zenodo deposit changes only when a new version is released — its
  // dateModified is that release date, not the live catalogue's last change.
  const latestRelease = ZENODO_VERSIONS[0] ?? null
  if (openDatasetSchema && latestRelease) openDatasetSchema.dateModified = latestRelease.date

  const ldHtml = (obj: unknown) => JSON.stringify(obj).replace(/</g, '\\u003c')

  const heroStats = [
    { value: stats.books.toLocaleString('en'), label: 'Books' },
    { value: stats.bans.toLocaleString('en'), label: 'Ban records' },
    { value: stats.countries.toString(), label: 'Countries' },
    { value: stats.sources.toLocaleString('en'), label: 'Sources' },
  ]

  // Citation form for the open deposit (descriptor §8). Built from the live
  // concept DOI in zenodo.ts — not hardcoded here.
  const zenodoCitation = ZENODO_CONCEPT_DOI
    ? `Raedts, Ludo. Banned Books — Open Censorship Core. Zenodo. CC-BY-4.0. DOI: ${ZENODO_CONCEPT_DOI}.`
    : null

  // Projects built on the open core, plus publications and registers that cite
  // the archive. Append entries as they appear in the wild; the invitation below
  // routes new submissions to the About contact form. `kind` is shown as a label
  // on every entry so citations and registry listings never pass as reuse.
  const KIND_LABEL = {
    built: 'Built on the open dataset',
    cites: 'Cites the archive',
    registry: 'Registry listing',
  } as const
  const inTheWild: {
    name: string
    href: string
    kind: keyof typeof KIND_LABEL
    blurb: string
    extraLinks?: { label: string; href: string }[]
  }[] = [
    {
      name: 'Verboten — The Global Banned-Books Index',
      href: 'https://morvs.ai/voidly/verboten/',
      kind: 'built',
      blurb:
        'A searchable index and JSON API built on the open core, with per-country pages and a lookup aimed at journalists and AI agents, plus a published analysis of nearly 35,000 censorship records.',
      extraLinks: [
        { label: 'Read the analysis', href: 'https://morvs.ai/writing/what-the-world-bans-and-why/' },
      ],
    },
    {
      name: 'The Forbidden Library — a data sculpture',
      href: 'https://library.curiositylab.media/',
      kind: 'built',
      blurb:
        'Media artist Evgeniy Afonin turned the open core into a coil of barbed wire whose barbs are banned books, one per country list, with a caption on what the data cannot show.',
    },
    {
      name: 'Pages Interdites',
      href: 'https://github.com/talchanf/Pages-Interdites',
      kind: 'built',
      blurb:
        'A French-language web app built directly on the open core: search by title or author, filter by country, reason, scope and status, and browse statistics across 29,377 books, 49,497 censorship measures and 119 countries. It cites the release of 10 November 2026 (DOI 10.5281/zenodo.24109205) and credits Ludo Raedts / banned-books.org.',
    },
    {
      name: 'DATA227-PROJECT (daisyzhang2024)',
      href: 'https://github.com/daisyzhang2024/DATA227-PROJECT',
      kind: 'built',
      blurb:
        'A final-project report with its code and charts. It joins the open core’s bans, reasons, books and countries tables to chart book bans by country and by reason in the 21st century, and combines them with PEN America’s 2025–26 school index to show that recently published titles are banned more often than older classics in the United States. It cites the release of 10 November 2026.',
    },
    {
      name: 'Olga Bubich — “The silence of the Belarusian library. A struggle against disappearance”',
      href: 'https://balticworlds.com/wp-content/uploads/2026/11/BW-2026.3_hi-res.pdf#page=11',
      kind: 'cites',
      blurb:
        'An essay in Baltic Worlds (vol. 19, no. 3–4, 2026) on book censorship and the repression of independent publishers in Belarus. It cites our country pages in footnote 5 for its figure of 8,005 books censored in the United States after 2000. The essay quotes archive figures; it does not use the dataset.',
    },
    {
      name: 'FAIRsharing',
      href: 'https://fairsharing.org/FAIRsharing.63e7d8/',
      kind: 'registry',
      blurb:
        'banned-books.org is listed as a database in the FAIRsharing registry, with a pointer to the concept DOI 10.5281/zenodo.20511553 for the versioned open-core deposit.',
    },
  ]

  // What a buyer actually receives, stated next to the price and the button so
  // nobody has to click through to Stripe to find out. Mirrors the ZIP that
  // scripts/build-dataset.ts writes and the 30-day token the webhook mints.
  const priceLabel = `$${DATASET_PRICE_USD.toFixed(2)}`
  const openCoreIncludes = [
    'Every ban as structured facts: book, country, year, action, status, scope',
    'Reason taxonomy, source citations and verification status',
    'Register lists — titles as printed on official ban lists',
    'Plain CSV tables with a permanent, version-independent DOI',
  ]
  const fullDatasetIncludes = [
    `The whole catalogue: ${stats.books.toLocaleString('en')} books and ${stats.bans.toLocaleString('en')} ban records, each with its sources`,
    'Book and ban descriptions, ISBN-13s, cover image URLs and author bios — where we have them (coverage below)',
    'One ZIP: CSV tables, a single JSON file and a ready-to-query SQLite database',
    'Instant download — the link is also emailed and stays valid for 30 days',
    '12 months of updates included: when the data has changed (about monthly) we email what changed and a fresh download link',
    'Perpetual licence for research, journalism and your own analysis',
  ]

  // The field split, stated once. Membership is the argument — no sell copy.
  const pct = (n: number, d: number) => `${Math.round((n / d) * 100)}%`
  const fmt = (n: number) => n.toLocaleString('en')
  const comparison: { label: string; open: boolean; note?: string }[] = [
    { label: 'Structured facts — book, country, year, action type, status, scope', open: true },
    { label: 'Reason taxonomy (structured reason slugs)', open: true },
    { label: 'Source citations + verification status', open: true },
    { label: 'Aggregate-author flag (is_placeholder)', open: true },
    // Open from the next Zenodo version on; already in the full dataset.
    { label: 'Register lists — titles on official ban lists, as printed, with their source (public-domain lists)', open: true },
    {
      label: 'Editorial prose — book & ban descriptions, censorship context',
      open: false,
      note: coverage
        ? `Book description on ${fmt(coverage.descBook)} of ${fmt(coverage.books)} books (${pct(coverage.descBook, coverage.books)}) · ban description on ${fmt(coverage.descBan)} (${pct(coverage.descBan, coverage.books)}) · censorship context on ${fmt(coverage.context)} (${pct(coverage.context, coverage.books)})`
        : undefined,
    },
    {
      label: 'Enrichment — ISBN-13, cover image URLs, author bios, Open Library / Gutenberg / Archive.org IDs',
      open: false,
      note: coverage
        ? `ISBN-13 on ${fmt(coverage.isbn)} of ${fmt(coverage.books)} books (${pct(coverage.isbn, coverage.books)}) · cover URL on ${fmt(coverage.cover)} (${pct(coverage.cover, coverage.books)}) · author bio on ${fmt(coverage.bio)} of ${fmt(coverage.authors)} authors (${pct(coverage.bio, coverage.authors)})`
        : undefined,
    },
    { label: 'Convenience formats — denormalised JSON + ready-to-query SQLite', open: false },
  ]

  const clip = (t: unknown, n = 240) => {
    const str = typeof t === 'string' ? t : ''
    return str.length > n ? `${str.slice(0, n).trimEnd()}…` : str
  }
  const ex = sampleExample as unknown as {
    title: string; first_published_year: number | null; isbn13: string | null; cover_url: string | null
    description: string | null; description_ban: string | null; censorship_context: string | null
    author_bios: string[]
    authors: { name: string }[]
    bans: { country_name: string | null; year_started: number | null; action_type: string; status: string
      reasons: { label: string }[]; sources: { name: string; url: string }[] }[]
  }
  const exBan = ex.bans[0]
  const exampleRows: [string, string][] = ([
    ['Title', `${ex.title}${ex.first_published_year ? ` (${ex.first_published_year})` : ''} — ${ex.authors.map((a) => a.name).join(', ')}`],
    ['ISBN-13', ex.isbn13 ?? ''],
    ['Cover URL', ex.cover_url ?? ''],
    ['Description', clip(ex.description)],
    ['Ban description', clip(ex.description_ban)],
    ['Censorship context', clip(ex.censorship_context)],
    ['Author bio', clip(ex.author_bios[0])],
    ['First ban record', exBan ? `${exBan.country_name ?? ''}, ${exBan.year_started ?? 'year unknown'} · ${exBan.action_type}, ${exBan.status} · reasons: ${exBan.reasons.map((r) => r.label).join(', ') || '—'}` : ''],
    ['Source', exBan?.sources[0] ? `${exBan.sources[0].name} — ${exBan.sources[0].url}` : ''],
  ] as [string, string][]).filter(([, v]) => v)

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ldHtml(productSchema) }}
      />
      {openDatasetSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ldHtml(openDatasetSchema) }}
        />
      )}

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="relative pt-10 md:pt-14 px-6 md:px-9 pb-10 md:pb-14 bg-white">
        <div className="max-w-3xl mx-auto">
          <Eyebrow>Dataset · open core + full dataset</Eyebrow>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight leading-[1.05] text-gray-900">
            The dataset, two ways.
          </h1>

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

          <p className="mt-6 font-serif text-lg md:text-xl leading-relaxed text-gray-900">
            Every documented ban, with the sources behind it — in two forms for two jobs. The open core is for <strong className="font-semibold">citing and verifying</strong>; the full dataset is for <strong className="font-semibold">working with the data</strong>.
          </p>
        </div>
      </section>

      {/* ── Two versions, side by side ────────────────────────────── */}
      <SectionShell tone="cream" eyebrow="Two versions">
        <div className="max-w-3xl mx-auto">
          <div className="grid md:grid-cols-2 gap-5 items-stretch">

            {/* Open core — Zenodo, CC-BY-4.0, free */}
            <div className="flex flex-col border border-neutral-200 bg-white rounded-sm p-6">
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">Open core · CSV on Zenodo</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-gray-900">
                For citing &amp; verifying
              </h2>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="font-serif text-4xl font-semibold tracking-tight text-gray-900">Free</span>
                <span className="text-xs text-neutral-600">CC-BY-4.0 · no sign-up</span>
              </p>
              <p className="mt-4 text-sm text-neutral-700 leading-relaxed">
                The verifiable censorship core — the facts and the source citations behind them — deposited on Zenodo as a citeable research dataset.
              </p>
              <div className="mt-4 flex-1">
                <p className="text-[11px] uppercase tracking-wider text-neutral-500 mb-2">What you get</p>
                <ul className="flex flex-col gap-1.5 text-sm text-neutral-700 leading-snug">
                  {openCoreIncludes.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-oxblood font-semibold" aria-hidden="true">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {latestRelease && (
                <p className="mt-3 border-l-2 border-oxblood/40 pl-3 text-xs text-neutral-600 leading-relaxed">
                  <strong className="font-semibold text-gray-900">Periodic snapshot.</strong>{' '}
                  Latest release:{' '}
                  <time dateTime={latestRelease.date}>
                    {new Date(latestRelease.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </time>
                  . New releases come out a few times a year, so this version can lag well behind the live
                  catalogue. Need the current state? The full dataset is always up to date.
                </p>
              )}
              {ZENODO_DOI_URL ? (
                <>
                  <TrackedOutboundLink
                    eventName="Dataset Zenodo Viewed"
                    href={ZENODO_DOI_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex w-fit items-center border border-oxblood text-oxblood hover:bg-oxblood hover:text-cream font-serif font-semibold rounded-sm px-5 py-2.5 text-sm transition-colors"
                  >
                    View on Zenodo →
                  </TrackedOutboundLink>
                  {zenodoCitation && (
                    <div className="mt-4">
                      <p className="text-[11px] uppercase tracking-wider text-neutral-500 mb-1">Cite as</p>
                      <p className="text-xs text-neutral-600 leading-relaxed">{zenodoCitation}</p>
                    </div>
                  )}
                </>
              ) : (
                <p className="mt-5 text-sm text-neutral-500">Open version coming soon.</p>
              )}
            </div>

            {/* Full dataset — commercial, Stripe (unchanged flow) */}
            <div className="flex flex-col border border-neutral-200 bg-white rounded-sm p-6">
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">Full dataset · CSV, JSON &amp; SQLite</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-gray-900">
                For working with the data
              </h2>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="font-serif text-4xl font-semibold tracking-tight text-oxblood tabular-nums">
                  {priceLabel}
                </span>
                <span className="text-xs text-neutral-600">one-time · 12 months of updates included</span>
              </p>
              <p className="mt-4 text-sm text-neutral-700 leading-relaxed">
                The complete working dataset: everything in the open core <em>plus</em> the editorial and enrichment layers, in formats you can query straight away.
              </p>
              <div className="mt-4 flex-1">
                <p className="text-[11px] uppercase tracking-wider text-neutral-500 mb-2">What you get</p>
                <ul className="flex flex-col gap-1.5 text-sm text-neutral-700 leading-snug">
                  {fullDatasetIncludes.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-oxblood font-semibold" aria-hidden="true">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <a href="#comparison" className="mt-3 inline-block text-xs text-oxblood font-medium hover:underline">
                  Compare field by field ↓
                </a>
                <a href="#organisation-licence" className="mt-1 inline-block text-xs text-oxblood font-medium hover:underline">
                  Buying for an organisation or product? Licences from $149 ↓
                </a>
              </div>
              <form action="/api/dataset/checkout" method="POST" className="mt-5">
                <DatasetCheckoutButton
                  priceUsd={DATASET_PRICE_USD}
                  className="bg-oxblood hover:bg-brand-dark text-cream font-serif font-semibold rounded-sm px-5 py-2.5 text-sm transition-colors"
                >
                  Buy the full dataset · {priceLabel} →
                </DatasetCheckoutButton>
              </form>
              <p className="mt-3 text-xs text-neutral-500 leading-relaxed">
                Secure checkout via Stripe · taxes calculated at checkout. The download is rebuilt from the live catalogue with every site update, so it is current when you buy — and for 12 months you get each new version by email.
              </p>
            </div>

          </div>
          <p className="mt-6 text-center text-sm text-neutral-500">
            Do you find this useful?{' '}
            <Link href="/support" className="text-oxblood font-medium hover:underline">
              Support the project
            </Link>{' '}
            to help keep the data free and growing.
          </p>
        </div>
      </SectionShell>

      {/* ── What's in each ────────────────────────────────────────── */}
      <SectionShell tone="white" eyebrow="Comparison" id="comparison">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-6 pb-3 border-b border-oxblood/30">
            What&rsquo;s in each
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-oxblood/30 text-left">
                  <th className="py-2 pr-4 font-serif font-semibold text-gray-900">Included</th>
                  <th className="py-2 px-3 text-center text-[11px] uppercase tracking-wider text-neutral-600 whitespace-nowrap">Open core</th>
                  <th className="py-2 px-3 text-center text-[11px] uppercase tracking-wider text-neutral-600 whitespace-nowrap">Full dataset</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.label} className="border-b border-neutral-200 align-top">
                    <td className="py-2.5 pr-4 text-neutral-700 leading-relaxed">
                      {row.label}
                      {row.note && <span className="mt-1 block text-xs text-neutral-500 tabular-nums">{row.note}</span>}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {row.open
                        ? <span className="text-oxblood font-semibold" aria-label="included">✓</span>
                        : <span className="text-neutral-300" aria-label="not included">—</span>}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className="text-oxblood font-semibold" aria-label="included">✓</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-5 text-xs text-neutral-500 leading-relaxed">
            The open core carries the facts you can verify and cite; the full dataset adds the editorial and convenience layers built on top of them.
            Enrichment is filled where we could source it, not for every row, so the figures above are the honest measure of what the full dataset adds.
          </p>
        </div>
      </SectionShell>

      {/* ── See a record ──────────────────────────────────────────── */}
      <SectionShell tone="cream" eyebrow="Free sample">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-3 pb-3 border-b border-oxblood/30">
            See a record before you buy
          </h2>
          <p className="text-sm text-neutral-700 leading-relaxed mb-5">
            One book as it appears in the full dataset&rsquo;s <code className="text-xs">dataset.json</code>: {String(sampleExample.title)}, with {sampleExample.bans_total} ban records (the first two are shown). The sample file has {SAMPLE_COUNT} of the most widely banned titles in exactly this shape, free to inspect.
          </p>
          <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2 text-sm border border-neutral-200 bg-white rounded-sm p-5">
            {exampleRows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-[11px] uppercase tracking-wider text-neutral-500 pt-0.5">{k}</dt>
                <dd className="text-neutral-800 leading-relaxed break-words">{v}</dd>
              </div>
            ))}
          </dl>
          <a
            href="/dataset-sample.json"
            download
            className="mt-5 inline-flex w-fit items-center border border-oxblood text-oxblood hover:bg-oxblood hover:text-cream font-serif font-semibold rounded-sm px-5 py-2.5 text-sm transition-colors"
          >
            Download the free sample (JSON, {SAMPLE_COUNT} books) →
          </a>
        </div>
      </SectionShell>

      {/* ── Organisation & commercial licences ───────────────────── */}
      <SectionShell tone="white" eyebrow="For organisations" id="organisation-licence">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-3 pb-3 border-b border-oxblood/30">
            Organisation &amp; commercial licences
          </h2>
          <p className="text-sm text-neutral-700 leading-relaxed mb-6">
            The personal download above is for one person. If a library, university, newsroom or company will use
            the full dataset, or build it into a product, you need a licence for the organisation. You get an
            invoice, so it can go through your normal purchasing; the licence starts when it is paid.
          </p>
          <div className="grid md:grid-cols-2 gap-5 items-stretch">
            {LICENSE_TIERS.map((t) => (
              <div key={t.name} className="flex flex-col border border-neutral-200 bg-white rounded-sm p-6">
                <p className="text-[11px] uppercase tracking-wider text-neutral-500">{t.name} licence</p>
                <p className="mt-2 font-serif text-3xl font-semibold tracking-tight text-oxblood tabular-nums">
                  ${t.price}
                  <span className="ml-2 text-xs font-sans font-normal text-neutral-600">one-time · invoice · VAT where applicable</span>
                </p>
                <p className="mt-3 text-sm text-neutral-700 leading-relaxed">{t.summary}</p>
                <ul className="mt-4 flex flex-col gap-1.5 text-sm text-neutral-700 leading-snug">
                  {t.points.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-oxblood font-semibold" aria-hidden="true">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-5 text-xs text-neutral-500 leading-relaxed">
            Both include everything in the full dataset and 12 months of updates (same monthly email as a personal purchase).
          </p>

          <div id="licence-terms" className="mt-8 border-t border-neutral-200 pt-6">
            <h3 className="font-serif text-lg font-semibold text-gray-900 mb-3">Licence terms</h3>
            <ul className="flex flex-col gap-2 text-sm text-neutral-700 leading-relaxed list-disc pl-5">
              <li><strong className="text-gray-900">Licensee.</strong> The one legal entity named on the invoice, used by its own staff, members and students. Other organisations, including affiliates, need their own licence.</li>
              <li><strong className="text-gray-900">Term.</strong> Perpetual for every version you received during the licence year; updates are included for 12 months from the payment date.</li>
              <li><strong className="text-gray-900">Organisation licence.</strong> Internal use: research, collection analysis, reporting, teaching. You may publish your own analyses, visualisations and quotations, with attribution.</li>
              <li><strong className="text-gray-900">Commercial licence.</strong> Everything in the Organisation licence, plus using the data inside a product, app, website or service you offer to customers or the public (for example search, recommendations or catalogue metadata), with attribution.</li>
              <li><strong className="text-gray-900">Not allowed under either licence.</strong> Redistributing, reselling or sub-licensing the dataset or a substantial part of it, as a download, API or database; building a competing banned-books dataset or catalogue; removing the attribution &ldquo;Banned Books (banned-books.org)&rdquo;.</li>
              <li><strong className="text-gray-900">Warranty.</strong> The data is provided as is. Coverage is incomplete and biased toward English-language reporting; see the README in the download and our <Link href="/methodology" className="text-oxblood font-medium hover:underline">methodology</Link>.</li>
              <li><strong className="text-gray-900">Your licence document.</strong> These terms together with your invoice and licence confirmation email. They replace the personal-use LICENSE.txt in the download for the licensed organisation.</li>
            </ul>
          </div>

          <div id="request-licence" className="mt-8 border-t border-neutral-200 pt-6">
            <h3 className="font-serif text-lg font-semibold text-gray-900 mb-1">Request a licence</h3>
            <p className="text-sm text-neutral-600 mb-5">
              Tell us who you are and what you will use it for. We reply with an invoice; once it is paid we send the download link.
              Questions or different needs (several organisations, redistribution)? Say so in the message.
            </p>
            <LicenseRequestForm />
          </div>
        </div>
      </SectionShell>

      {/* ── Licensing ─────────────────────────────────────────────── */}
      <SectionShell tone="cream" eyebrow="Usage rights">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-6 pb-3 border-b border-oxblood/30">
            Licensing
          </h2>
          <div className="flex flex-col gap-4 text-sm text-neutral-700 leading-relaxed">
            <p>
              <strong className="text-gray-900">Open core —</strong> released under{' '}
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="text-oxblood font-medium hover:underline">CC-BY-4.0</a>. Share and adapt it for any purpose, including commercially, with attribution{ZENODO_DOI_URL ? <> — cite the concept DOI (<a href={ZENODO_DOI_URL} target="_blank" rel="noopener noreferrer" className="text-oxblood font-medium hover:underline">{ZENODO_DOI_URL}</a>)</> : null}.
            </p>
            <p>
              <strong className="text-gray-900">Full dataset —</strong> a one-time purchase grants a perpetual personal-use license: cite, analyse, and use the data in your own research, articles, and tools. Redistributing the dataset itself, or using it in a commercial product that resells the data, requires a separate license — see the{' '}
              <a href="#organisation-licence" className="text-oxblood font-medium hover:underline">organisation &amp; commercial licences</a>{' '}
              above, or get in touch via the{' '}
              <Link href="/about#get-in-touch" className="text-oxblood font-medium hover:underline">About page</Link>.
            </p>
            <p>
              <strong className="text-gray-900">No endorsement —</strong> the CC-BY-4.0 licence lets anyone reuse the open core, and we don&rsquo;t review or vouch for what others build with it. Reuse does not mean we are affiliated with, sponsor, or stand behind a project, its products, or anything it says about the data. Only the entries listed under &ldquo;Reuse and citations&rdquo; below are ones we have looked at and chosen to list.
            </p>
          </div>
        </div>
      </SectionShell>

      {/* ── In the wild ───────────────────────────────────────────── */}
      <SectionShell tone="white" eyebrow="In the wild">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-3 pb-3 border-b border-oxblood/30">
            Reuse and citations
          </h2>
          <p className="text-sm text-neutral-700 leading-relaxed mb-6">
            Projects built on the open core, and publications and registers that cite the archive. Each entry is labelled by how it relates to the data.
            Released under CC-BY-4.0, the open core is free to reuse with attribution.
          </p>
          <ul className="flex flex-col gap-5">
            {inTheWild.map((p) => (
              <li key={p.href} className="border-l-2 border-oxblood/30 pl-4">
                <p className="text-[11px] uppercase tracking-wider text-neutral-500 mb-1">
                  {KIND_LABEL[p.kind]}
                </p>
                <TrackedOutboundLink
                  eventName="Dataset In The Wild Clicked"
                  eventProperties={{ project: p.name }}
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-serif text-lg font-semibold text-oxblood hover:underline"
                >
                  {p.name} →
                </TrackedOutboundLink>
                <p className="mt-1 text-sm text-neutral-700 leading-relaxed">{p.blurb}</p>
                {p.extraLinks?.map((l) => (
                  <TrackedOutboundLink
                    key={l.href}
                    eventName="Dataset In The Wild Clicked"
                    eventProperties={{ project: p.name, link: l.label }}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block mr-4 text-sm font-medium text-oxblood hover:underline"
                  >
                    {l.label} →
                  </TrackedOutboundLink>
                ))}
              </li>
            ))}
          </ul>
          <div className="mt-8 border-t border-neutral-200 pt-5">
            <h3 className="font-serif text-base font-semibold text-gray-900 mb-2">
              Unaffiliated reuse
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Some projects reuse the open core without contacting us. They are not listed above and we have no relationship with them. For example, bannedbooks.online, a site promoting a memecoin ($BANNED), uses this dataset under CC-BY-4.0. banned-books.org is not affiliated with that site, the token, or its AI chatbot, and does not endorse or check what they say.
            </p>
          </div>
          <p className="mt-7 text-sm text-neutral-600 leading-relaxed">
            Using the open core for your own project?{' '}
            <Link href="/about#get-in-touch" className="text-oxblood font-medium hover:underline">
              Tell us and we&rsquo;ll list it here →
            </Link>
          </p>
        </div>
      </SectionShell>

      {/* ── Versions & changelog ──────────────────────────────────── */}
      {ZENODO_CONCEPT_DOI && (
        <SectionShell tone="cream" eyebrow="Versions">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-4 pb-3 border-b border-oxblood/30">
              Dataset versions
            </h2>
            <p className="text-sm text-neutral-700 leading-relaxed mb-6">
              The open dataset is versioned on Zenodo. The concept DOI{' '}
              {ZENODO_DOI_URL && (
                <a href={ZENODO_DOI_URL} target="_blank" rel="noopener noreferrer" className="text-oxblood font-medium hover:underline">
                  ({ZENODO_CONCEPT_DOI})
                </a>
              )}{' '}
              always resolves to the latest release; each release below also has its own
              version DOI that pins that exact snapshot for reproducible citation. Figures
              grow as the catalogue does — the deposited files are the authority.
            </p>
            <ol className="flex flex-col gap-5">
              {ZENODO_VERSIONS.map((v) => (
                <li key={v.version} className="border-l-2 border-oxblood/30 pl-4">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-serif text-lg font-semibold text-gray-900">v{v.version}</span>
                    <time dateTime={v.date} className="text-sm text-neutral-500">
                      {new Date(v.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </time>
                    <a
                      href={`https://doi.org/${v.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-oxblood font-medium hover:underline"
                    >
                      DOI: {v.doi}
                    </a>
                  </div>
                  <p className="mt-1.5 text-sm text-neutral-700 leading-relaxed">{v.summary}</p>
                </li>
              ))}
            </ol>
          </div>
        </SectionShell>
      )}
    </main>
  )
}
