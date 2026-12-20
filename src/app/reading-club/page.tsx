import type { Metadata } from 'next'
import Link from '@/components/link'
import Image from 'next/image'
import { getPublishedBlockMap, REQUIRED_BLOCKS_BY_PAGE } from '@/lib/content-blocks'
import { isBannedBooksWeekPromoActive } from '@/config/banned-books-week'
import { getFeaturedReadingClubBooks } from '@/lib/reading-club-data'
import SectionShell from '@/components/section/SectionShell'
import Eyebrow from '@/components/section/Eyebrow'

// ISR: reading-club page reads content blocks (editor-managed) + a
// banned-books-week promo flag. Both change at most a few times per
// week; 1h revalidate is plenty. Promo flag is time-derived so the
// regen also catches week boundaries within the hour.
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Reading Club — Reading banned books together',
  description:
    'Read banned books together. Five tracks: Currently Challenged (US), International, Classics, For Young Readers, By Theme.',
  alternates: { canonical: '/reading-club' },
}

const TRACKS = [
  { href: '/reading-club/currently-challenged', label: 'Currently Challenged (US)', text: 'The latest ALA most-challenged list, with a discussion guide per book.' },
  { href: '/reading-club/international',         label: 'International cases',       text: 'Hand-picked cases from Iran to South Korea, one regime at a time.' },
  { href: '/reading-club/classics',              label: 'Banned classics',           text: 'Books that survived the censors of their era.' },
  { href: '/reading-club/young-readers',         label: 'For young readers',         text: 'Picture books, middle grade, and YA that adults tried to keep from children.' },
  { href: '/reading-club/by-theme',               label: 'By theme',                  text: 'LGBTQ+, political dissent, religious censorship, race, sexuality.' },
] as const

export default async function ReadingClubHubPage() {
  const slugs = REQUIRED_BLOCKS_BY_PAGE['reading-club-hub']
  const [blocks, featuredBooks, showBBWLink] = await Promise.all([
    getPublishedBlockMap(slugs),
    getFeaturedReadingClubBooks(),
    isBannedBooksWeekPromoActive(),
  ])
  const intro = blocks.get('reading-club-intro')
  const why = blocks.get('reading-club-why')
  const howToStart = blocks.get('reading-club-how-to-start')
  const universal = blocks.get('reading-club-universal-questions')

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': 'https://www.banned-books.org/reading-club',
        name: 'Reading Club — Reading banned books together',
        description:
          'Read banned books together. Five tracks: Currently Challenged (US), International, Classics, For Young Readers, By Theme. Discussion questions included.',
        url: 'https://www.banned-books.org/reading-club',
        isPartOf: { '@type': 'WebSite', name: 'banned-books.org', url: 'https://www.banned-books.org' },
      },
      {
        '@type': 'ItemList',
        name: 'Reading Club tracks',
        numberOfItems: TRACKS.length,
        itemListElement: TRACKS.map((t, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'WebPage',
            name: t.label,
            description: t.text,
            url: `https://www.banned-books.org${t.href}`,
          },
        })),
      },
    ],
  }

  // Shared prose styling for the editor-managed content blocks. Mirrors the
  // article-prose styles used on /methodology and /history so all editorial
  // copy across the site looks like the same publication.
  const proseClass =
    'prose prose-gray prose-headings:font-serif prose-headings:font-semibold prose-headings:tracking-tight prose-h2:text-2xl md:prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:pb-2 prose-h2:border-b prose-h2:border-oxblood/30 prose-h3:mt-6 prose-h3:mb-2 prose-a:text-oxblood prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900 max-w-none'

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="relative pt-10 md:pt-14 px-6 md:px-9 pb-10 md:pb-14 bg-white">
        <div className="max-w-3xl mx-auto">
          <Eyebrow>Reading club · Five tracks</Eyebrow>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight leading-[1.05] text-gray-900">
            Reading banned books together.
          </h1>
          {intro && (
            <div
              className="mt-6 font-serif text-lg md:text-xl leading-relaxed text-gray-900 prose-p:!my-0 prose-a:text-oxblood"
              dangerouslySetInnerHTML={{ __html: intro }}
            />
          )}
          {showBBWLink && (
            <p className="mt-4 text-sm">
              <Link href="/banned-books-week" className="text-oxblood hover:underline">
                → Banned Books Week hub
              </Link>
            </p>
          )}
        </div>
      </section>

      {/* ── Featured covers strip ─────────────────────────────────── */}
      {featuredBooks.length > 0 && (
        <section aria-label="Featured book-club picks" className="bg-white px-6 md:px-9 pb-10 md:pb-14">
          <div className="max-w-5xl mx-auto">
            <Eyebrow>Featured · Editor’s picks</Eyebrow>
            <ul className="mt-4 grid grid-cols-3 md:grid-cols-6 gap-4 md:gap-5 items-start">
              {featuredBooks.map(book => (
                <li key={book.href}>
                  <Link
                    href={book.href}
                    className="group flex flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-oxblood/40 rounded-sm"
                  >
                    <span className="relative block aspect-[2/3] w-full overflow-hidden rounded-sm bg-neutral-100 ring-1 ring-neutral-200 shadow-sm transition-all group-hover:ring-oxblood group-hover:shadow-md">
                      <Image
                        src={book.coverUrl}
                        alt={`Cover of ${book.title}`}
                        fill
                        sizes="(min-width: 768px) 14vw, 30vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </span>
                    <span className="mt-2 text-[10px] uppercase tracking-wider text-neutral-500">{book.trackLabel}</span>
                    <span className="font-serif text-sm font-semibold text-gray-900 leading-snug line-clamp-2 group-hover:text-oxblood transition-colors">
                      {book.title}
                    </span>
                    {book.authors.length > 0 && (
                      <span className="text-xs text-neutral-600 line-clamp-1">{book.authors.join(', ')}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── Pick a track ──────────────────────────────────────────── */}
      <SectionShell tone="cream" eyebrow="Choose a path">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-6 pb-3 border-b border-oxblood/30">
            Pick a track
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
            {TRACKS.map(t => (
              <li key={t.href} className="flex">
                <Link
                  href={t.href}
                  className="group flex flex-col h-full w-full bg-white border border-neutral-200 hover:border-oxblood rounded-sm p-5 transition-colors"
                >
                  <span className="text-[10px] uppercase tracking-wider text-neutral-500 mb-1">Track</span>
                  <p className="font-serif text-base font-semibold text-gray-900 group-hover:text-oxblood transition-colors">
                    {t.label}
                  </p>
                  <p className="text-xs text-neutral-600 leading-relaxed mt-1.5">{t.text}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </SectionShell>

      {/* ── Why read banned books together ────────────────────────── */}
      {why && (
        <SectionShell tone="white" eyebrow="The case for it">
          <article className={`max-w-3xl mx-auto ${proseClass}`}>
            <h2 className="!mt-0">Why read banned books together</h2>
            <div dangerouslySetInnerHTML={{ __html: why }} />
          </article>
        </SectionShell>
      )}

      {/* ── How to start ──────────────────────────────────────────── */}
      {howToStart && (
        <SectionShell tone="cream" eyebrow="Getting started">
          <article className={`max-w-3xl mx-auto ${proseClass}`}>
            <h2 className="!mt-0">How to start</h2>
            <div dangerouslySetInnerHTML={{ __html: howToStart }} />
          </article>
        </SectionShell>
      )}

      {/* ── Leading the conversation ──────────────────────────────── */}
      <SectionShell tone="white" eyebrow="For whoever hosts">
        <article className={`max-w-3xl mx-auto ${proseClass}`}>
          <h2 className="!mt-0">Leading the conversation</h2>
          <ul>
            <li>
              <strong>Say what is in the book before you start.</strong> Several of these titles deal with rape,
              racism or suicide. One sentence of warning at the invitation stage lets people decide for themselves.
            </li>
            <li>
              <strong>Agree two rules.</strong> People speak for themselves, and nobody has to defend having liked or
              disliked the book.
            </li>
            <li>
              <strong>Give the objection a fair hearing.</strong> Ask someone to put the case for restricting the book
              the way its supporters would, before the group answers it. The conversation is better for it.
            </li>
            <li>
              <strong>For a long book, meet twice.</strong> Use the first meeting for the ban: who objected, where,
              and on what grounds. Use the second, once everyone has finished, to ask whether the objection survives
              the reading.
            </li>
            <li>
              <strong>Keep the record on the table.</strong> Each guide lists the bans we have documented and marks
              the ones we could not confirm. Print the PDF so the group argues from the same facts.
            </li>
          </ul>
        </article>
      </SectionShell>

      {/* ── Beyond the book ───────────────────────────────────────── */}
      <SectionShell tone="cream" eyebrow="After the last page">
        <article className={`max-w-3xl mx-auto ${proseClass}`}>
          <h2 className="!mt-0">Beyond the book</h2>
          <ul>
            <li>
              <strong>Five minutes.</strong> Borrow the book from your public library, or ask for it if it is not on
              the shelf. A loan is the plainest signal that a book is wanted.
            </li>
            <li>
              <strong>Fifteen minutes.</strong> If a book is being challenged at a school or library near you in the
              United States, <a href="https://www.ala.org/tools/challengesupport/report" target="_blank" rel="noopener noreferrer">report it to the American Library Association</a>.
              Reports are confidential and feed the annual list this club reads from.
            </li>
            <li>
              <strong>An hour.</strong> The <a href="https://uniteagainstbookbans.org/toolkit/" target="_blank" rel="noopener noreferrer">Unite Against Book Bans toolkit</a>{' '}
              explains how to speak at a board meeting, and its{' '}
              <a href="https://bookresumes.uniteagainstbookbans.org/" target="_blank" rel="noopener noreferrer">book résumés</a>{' '}
              give you the reviews, awards and earlier challenge outcomes for a title in one printable sheet.
            </li>
            <li>
              <strong>Once a year.</strong> Plan a meeting around{' '}
              <Link href="/banned-books-week">Banned Books Week</Link> in the United States, or{' '}
              <a href="https://www.freedomtoread.ca/" target="_blank" rel="noopener noreferrer">Freedom to Read Week</a> in Canada.
            </li>
            <li>
              <strong>Any time.</strong> If you know of a ban we have not recorded,{' '}
              <Link href="/about#get-in-touch">tell us</Link>. We add it once we can trace it to a source.
            </li>
          </ul>
        </article>
      </SectionShell>

      {/* ── Universal discussion questions ────────────────────────── */}
      {universal && (
        <SectionShell tone="white" eyebrow="For any banned book">
          <article className={`max-w-3xl mx-auto ${proseClass}`}>
            <h2 className="!mt-0">Discussion questions for any banned book</h2>
            <div dangerouslySetInnerHTML={{ __html: universal }} />
          </article>
        </SectionShell>
      )}

      <div className="px-6 md:px-9 pb-12">
        <p className="max-w-3xl mx-auto text-center text-sm text-neutral-500">
          Do you enjoy the reading club?{' '}
          <Link href="/support" className="text-oxblood font-medium hover:underline">
            Support the project
          </Link>{' '}
          to help keep it free.
        </p>
      </div>
    </main>
  )
}
