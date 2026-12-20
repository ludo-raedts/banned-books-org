// Shared HTML layout for a single Reading Club book entry. Used by every
// track-specific page (international, classics, by-theme, currently-
// challenged) so the visual language stays identical and we don't fork
// markup four ways.

import Image from 'next/image'
import Link from '@/components/link'
import BookCoverPlaceholder from '@/components/book-cover-placeholder'
import SectionShell from '@/components/section/SectionShell'
import Eyebrow from '@/components/section/Eyebrow'
import { reasonLabel } from '@/components/reason-badge'
import { getBookshopUrl, getBookshopLinkType, BOOKSHOP_REL } from '@/lib/bookshop'
import TrackedOutboundLink from '@/components/tracked-outbound-link'
import TrackedPdfDownload from '@/components/tracked-pdf-download'
import type { ReadingClubDetail } from '@/lib/reading-club-detail'
import { aggregateSources, READING_CLUB_MAX_SOURCES } from '@/lib/reading-club-detail'
import { getReadingClubResources } from '@/lib/reading-club-resources'

type Props = {
  detail: ReadingClubDetail
  // Path to the route's own HTML page; `/pdf` is appended for the download.
  pageHref: string
}

export default function ReadingClubDetailView({ detail, pageHref }: Props) {
  const bookshopUrl = getBookshopUrl({ isbn13: detail.book.isbn13 })
  const author = detail.book.authors.join(', ') || 'Unknown author'
  const pdfHref = `${pageHref}/pdf`

  return (
    <main>
      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="relative pt-10 md:pt-14 px-6 md:px-9 pb-8 bg-white">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs text-neutral-500 mb-4">
            <Link href="/reading-club" className="hover:underline">Reading Club</Link>
            {' · '}
            <Link href={detail.trackHref} className="hover:underline">{detail.trackLabel}</Link>
          </p>
          <Eyebrow>Book-club guide</Eyebrow>
          <div className="flex flex-col-reverse md:flex-row md:items-start gap-6 md:gap-8">
            <div className="flex-1 min-w-0">
              <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight leading-[1.1] text-gray-900">
                {detail.book.title}
              </h1>
              <p className="mt-2 text-base md:text-lg text-neutral-700">{author}</p>
              {detail.book.firstPublishedYear != null && (
                <p className="mt-1 text-sm text-neutral-500">First published {detail.book.firstPublishedYear}</p>
              )}
              {detail.track === 'currently-challenged' && detail.dataYear != null && (
                <p className="mt-1 text-sm text-neutral-500">
                  {detail.rankLabel ? `No. ${detail.rankLabel} on ALA’s list of the most challenged books of ${detail.dataYear}` : `On ALA’s list of the most challenged books of ${detail.dataYear}`}
                  {detail.challengeCount != null && ` · ${detail.challengeCount} challenges recorded by ALA that year`}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-3 items-center">
                <TrackedPdfDownload
                  href={pdfHref}
                  track={detail.track}
                  bookSlug={detail.book.slug}
                  themeSlug={detail.themeSlug ?? null}
                  year={detail.year ?? null}
                  position={detail.position ?? null}
                  source="detail-hero"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-oxblood text-white text-sm font-medium rounded-sm hover:bg-oxblood/90 transition-colors"
                >
                  Download book-club PDF
                </TrackedPdfDownload>
                {detail.book.slug && (
                  <Link
                    href={`/books/${detail.book.slug}`}
                    className="text-sm text-oxblood hover:underline"
                  >
                    View full ban record →
                  </Link>
                )}
              </div>
            </div>

            <div className="w-32 md:w-40 flex-shrink-0">
              {detail.book.coverUrl ? (
                <Image
                  src={detail.book.coverUrl}
                  alt={`Cover of ${detail.book.title}`}
                  width={160}
                  height={240}
                  className="rounded shadow-sm w-full h-auto object-cover"
                />
              ) : (
                <BookCoverPlaceholder
                  title={detail.book.title}
                  author={author}
                  slug={detail.book.slug ?? detail.book.title}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {detail.audienceAsPublished && (
        <SectionShell tone="cream" eyebrow="Audience as published">
          <div className="max-w-3xl mx-auto">
            <p className="font-serif text-lg md:text-xl leading-relaxed text-gray-900">
              {detail.audienceAsPublished}
            </p>
            <p className="mt-2 text-xs text-neutral-500">
              This is the publisher’s own audience categorization, not a banned-books.org age recommendation. What you read with the young reader in your life is your decision.
              {detail.audienceSourceUrl && (
                <>
                  {' '}
                  <a
                    href={detail.audienceSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-oxblood hover:underline"
                  >
                    Source
                  </a>
                </>
              )}
            </p>
          </div>
        </SectionShell>
      )}

      {(detail.customBlurb || detail.book.description) && (
        <SectionShell tone="cream" eyebrow="About the book">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-5 pb-3 border-b border-oxblood/30">
              About the book
            </h2>
            {detail.customBlurb && (
              <p className="font-serif text-lg leading-relaxed text-gray-900 italic mb-4">
                {detail.customBlurb}
              </p>
            )}
            {detail.book.description && (
              <p className="text-base leading-relaxed text-gray-800 whitespace-pre-line">
                {detail.book.description}
              </p>
            )}
          </div>
        </SectionShell>
      )}

      {detail.authorRecords.some(a => a.bio || a.birthYear != null || a.birthCountry) && (
        <SectionShell tone="white" eyebrow="The writer">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-5 pb-3 border-b border-oxblood/30">
              About the author
            </h2>
            <div className="space-y-8">
              {detail.authorRecords.map((a, i) => {
                const dateParts: string[] = []
                if (a.birthYear != null || a.deathYear != null) {
                  dateParts.push(`${a.birthYear ?? '?'}–${a.deathYear ?? 'present'}`)
                }
                if (a.birthCountry) dateParts.push(a.birthCountry)
                return (
                  <div key={i} className="flex flex-col sm:flex-row gap-5">
                    {a.photoUrl && (
                      <div className="w-28 flex-shrink-0">
                        <Image
                          src={a.photoUrl}
                          alt={`Portrait of ${a.displayName}`}
                          width={112}
                          height={112}
                          className="rounded-full w-28 h-28 object-cover bg-neutral-100"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-lg font-semibold text-gray-900">{a.displayName}</p>
                      {dateParts.length > 0 && (
                        <p className="text-sm text-neutral-500 mb-2">{dateParts.join(' · ')}</p>
                      )}
                      {a.bio && (
                        <p className="text-base leading-relaxed text-gray-800 whitespace-pre-line">
                          {a.bio}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </SectionShell>
      )}

      {(detail.banSummary || detail.bans.length > 0) && (
        <SectionShell tone="cream" eyebrow="Censorship context">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-5 pb-3 border-b border-oxblood/30">
              Why it was banned
            </h2>
            {detail.banSummary && (
              <p className="text-base md:text-lg leading-relaxed text-gray-800 mb-6">
                {detail.banSummary}
              </p>
            )}
            {detail.bans.length > 0 && (
              <ul className="space-y-4">
                {detail.bans.slice(0, 10).map((b, i) => (
                  <li key={i} className={`border-l-2 pl-4 ${b.weak ? 'border-neutral-300' : 'border-oxblood/30'}`}>
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <span className={`font-semibold ${b.weak ? 'text-neutral-600' : 'text-gray-900'}`}>{b.countryName}</span>
                      {(b.yearStarted || b.yearEnded) && (
                        <span className="text-sm text-neutral-500">
                          {b.yearStarted && b.yearEnded
                            ? `${b.yearStarted}–${b.yearEnded}`
                            : b.yearStarted
                              ? (b.status === 'active' ? `since ${b.yearStarted}` : String(b.yearStarted))
                              : `until ${b.yearEnded}`}
                        </span>
                      )}
                      {b.reasons.length > 0 && (
                        <span className="text-sm text-neutral-600">
                          {b.reasons.map(r => reasonLabel(r)).join(' · ')}
                        </span>
                      )}
                      {b.weak && (
                        <span className="text-[10px] uppercase tracking-wider text-neutral-500">Not confirmed</span>
                      )}
                    </div>
                    {b.description && (
                      <p className={`text-sm mt-1 leading-relaxed ${b.weak ? 'text-neutral-500' : 'text-neutral-700'}`}>{b.description}</p>
                    )}
                    {b.highlights.map((h, j) => (
                      <p key={j} className="text-sm text-neutral-700 mt-2 leading-relaxed">{h}</p>
                    ))}
                  </li>
                ))}
                {detail.bans.length > 10 && detail.book.slug && (
                  <li className="text-sm text-neutral-500 pl-4">
                    + {detail.bans.length - 10} more — see the{' '}
                    <Link href={`/books/${detail.book.slug}`} className="text-oxblood hover:underline">
                      full ban record
                    </Link>.
                  </li>
                )}
              </ul>
            )}
          </div>
        </SectionShell>
      )}

      {detail.discussionQuestions.length > 0 && (
        <SectionShell tone="white" eyebrow="For your reading group">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-5 pb-3 border-b border-oxblood/30">
              {detail.discussionQuestionsBan && detail.discussionQuestionsBan.length > 0
                ? 'Discussion questions — about the book'
                : 'Discussion questions for this book'}
            </h2>
            {detail.discussionQuestionsBan && detail.discussionQuestionsBan.length > 0 && (
              <p className="text-sm text-neutral-600 mb-5 leading-relaxed">
                Two sets, side by side. This first set is about the book itself — the kind of questions you might ask of any
                novel or picture book in a reading group.
              </p>
            )}
            <ol className="list-decimal pl-6 space-y-3 text-base text-gray-800 leading-relaxed marker:text-oxblood marker:font-semibold">
              {detail.discussionQuestions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ol>
          </div>
        </SectionShell>
      )}

      {detail.discussionQuestionsBan && detail.discussionQuestionsBan.length > 0 && (
        <SectionShell tone="cream" eyebrow="The censorship history">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-5 pb-3 border-b border-oxblood/30">
              Discussion questions — about the ban
            </h2>
            <p className="text-sm text-neutral-600 mb-5 leading-relaxed">
              The second set is about the censorship event: who tried to keep this book from young readers, what they
              were objecting to, and what changed in the surrounding culture to make it controversial in the first place.
            </p>
            <ol className="list-decimal pl-6 space-y-3 text-base text-gray-800 leading-relaxed marker:text-oxblood marker:font-semibold">
              {detail.discussionQuestionsBan.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ol>
          </div>
        </SectionShell>
      )}

      {detail.universalQuestions.length > 0 && (
        <SectionShell tone="cream" eyebrow="For any banned book">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-5 pb-3 border-b border-oxblood/30">
              Discussion questions for any banned book
            </h2>
            <ol className="list-decimal pl-6 space-y-3 text-base text-gray-800 leading-relaxed marker:text-oxblood marker:font-semibold">
              {detail.universalQuestions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ol>
          </div>
        </SectionShell>
      )}

      <MoreGuides bookSlug={detail.book.slug} />

      <SourcesAndAttribution detail={detail} />

      <SectionShell tone="white">
        <div className="max-w-3xl mx-auto flex flex-wrap items-center gap-4">
          <TrackedPdfDownload
            href={pdfHref}
            track={detail.track}
            bookSlug={detail.book.slug}
            themeSlug={detail.themeSlug ?? null}
            year={detail.year ?? null}
            position={detail.position ?? null}
            source="detail-footer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-oxblood text-white text-sm font-medium rounded-sm hover:bg-oxblood/90 transition-colors"
          >
            Download book-club PDF
          </TrackedPdfDownload>
          <TrackedOutboundLink
            eventName="Bookshop Click"
            eventProperties={{ source: 'reading-club-detail', bookSlug: detail.book.slug, isbn13: detail.book.isbn13 ?? null, linkType: getBookshopLinkType(bookshopUrl) }}
            href={bookshopUrl}
            target="_blank"
            rel={BOOKSHOP_REL}
            className="text-sm text-gray-700 hover:text-oxblood underline-offset-2 hover:underline"
          >
            Buy on Bookshop.org
          </TrackedOutboundLink>
          <Link
            href={detail.trackHref}
            className="text-sm text-neutral-500 hover:underline ml-auto"
          >
            ← Back to {detail.trackLabel}
          </Link>
        </div>
      </SectionShell>
    </main>
  )
}

// Free guides by publishers, libraries and Unite Against Book Bans. They
// cover what ours do not (chapter-level teaching notes, author interviews,
// reviews and age ranges), so the section sends readers out on purpose.
function MoreGuides({ bookSlug }: { bookSlug: string | null }) {
  const resources = getReadingClubResources(bookSlug)
  if (resources.length === 0) return null
  return (
    <SectionShell tone="white" eyebrow="Elsewhere">
      <div className="max-w-3xl mx-auto">
        <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-5 pb-3 border-b border-oxblood/30">
          More free guides for this book
        </h2>
        <ul className="space-y-2 text-base text-gray-800 leading-relaxed">
          {resources.map(r => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-oxblood hover:underline">
                {r.label}
              </a>
              <span className="text-neutral-600"> — {r.by}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-neutral-600 leading-relaxed">
          These are other organisations&apos; guides, checked in December 2026. A book résumé collects reviews, awards,
          the publisher&apos;s age range and the outcome of earlier challenges, for anyone defending a title before a
          school or library board.
        </p>
      </div>
    </SectionShell>
  )
}

// Per-ban upstream sources + ALA OIF credit + CC-BY notice for the
// curated text. Mirrors the same block embedded in the PDF so the HTML
// and PDF tell the reader the same story about provenance.
function SourcesAndAttribution({ detail }: { detail: ReadingClubDetail }) {
  const allSources = aggregateSources(detail.bans)
  const sources = allSources.slice(0, READING_CLUB_MAX_SOURCES)
  const moreSources = allSources.length - sources.length
  const isAla = detail.track === 'currently-challenged'
  return (
    <SectionShell tone="cream" eyebrow="Sources & attribution">
      <div className="max-w-3xl mx-auto text-sm text-neutral-700 space-y-2">
        {isAla && (
          <p>
            ALA Office for Intellectual Freedom — Most Challenged Books
            {detail.dataYear ? ` of ${detail.dataYear}` : ''}
            {detail.year ? ` (released April ${detail.year})` : ''}.
            {detail.sourceUrl && (
              <>
                {' '}
                <a
                  href={detail.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-oxblood hover:underline break-all"
                >
                  {detail.sourceUrl}
                </a>
              </>
            )}
          </p>
        )}
        {sources.length > 0 && (
          <ul className="space-y-1">
            {sources.map((s, i) => (
              <li key={i}>
                {s.name} —{' '}
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-oxblood hover:underline break-all"
                >
                  {s.url}
                </a>
              </li>
            ))}
          </ul>
        )}
        {moreSources > 0 && detail.book.slug && (
          <p>
            + {moreSources} more {moreSources === 1 ? 'source' : 'sources'}, listed per ban on the{' '}
            <Link href={`/books/${detail.book.slug}`} className="text-oxblood hover:underline">
              full ban record
            </Link>.
          </p>
        )}
        <p className="text-xs text-neutral-500 pt-2">
          Discussion questions and curated text © banned-books.org, licensed{' '}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            CC BY 4.0
          </a>{' '}
          — share with attribution.
        </p>
      </div>
    </SectionShell>
  )
}

// JSON-LD helper, shared so each route can render the same structured-data
// surface for SEO without duplicating the Book/FAQPage shape.
export function buildReadingClubJsonLd(detail: ReadingClubDetail) {
  const allQuestions = [
    ...detail.discussionQuestions,
    ...(detail.discussionQuestionsBan ?? []),
    ...detail.universalQuestions,
  ]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Book',
        name: detail.book.title,
        author: detail.book.authors.map(a => ({ '@type': 'Person', name: a })),
        ...(detail.book.firstPublishedYear ? { datePublished: String(detail.book.firstPublishedYear) } : {}),
        ...(detail.book.isbn13 ? { isbn: detail.book.isbn13 } : {}),
        ...(detail.book.coverUrl ? { image: detail.book.coverUrl } : {}),
        ...(detail.book.slug ? { url: `https://www.banned-books.org/books/${detail.book.slug}` } : {}),
      },
      // The guide itself. Earlier this emitted a FAQPage whose every
      // "answer" was the same placeholder sentence — markup for answers the
      // page does not contain. A discussion guide is a learning resource
      // about the book, so describe it as that.
      ...(allQuestions.length > 0 ? [{
        '@type': 'LearningResource',
        name: `${detail.book.title} — book club guide`,
        learningResourceType: 'Discussion guide',
        about: { '@type': 'Book', name: detail.book.title },
        inLanguage: 'en',
        isAccessibleForFree: true,
        license: 'https://creativecommons.org/licenses/by/4.0/',
        publisher: { '@type': 'Organization', name: 'banned-books.org', url: 'https://www.banned-books.org' },
        description: `${allQuestions.length} discussion questions and the documented censorship history of ${detail.book.title}.`,
      }] : []),
    ],
  }
}
