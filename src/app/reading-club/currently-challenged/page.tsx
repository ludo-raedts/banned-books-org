import type { Metadata } from 'next'
import Link from '@/components/link'
import { getCurrentlyChallenged, alaDataYear, alaRankLabel } from '@/lib/reading-club-data'
import { getPublishedBlockMap, REQUIRED_BLOCKS_BY_PAGE } from '@/lib/content-blocks'
import { ALAAttribution } from '@/components/bbw-disclaimer'
import ReadingClubBookCard from '@/components/reading-club-card'
import SectionShell from '@/components/section/SectionShell'
import ReadingClubOtherTracks from '@/components/reading-club-other-tracks'
import Eyebrow from '@/components/section/Eyebrow'

// Plain ISR: no searchParams or request-time APIs here, so revalidate works.
// Was force-dynamic without a cache layer - every pageview hit the DB.
export const revalidate = 86400

export const metadata: Metadata = {
  title: 'Currently Challenged — Reading Club',
  description:
    'The most challenged books in US libraries and schools, from the ALA Office for Intellectual Freedom annual list, each with a discussion guide. Independent of ALA.',
  alternates: { canonical: '/reading-club/currently-challenged' },
}

export default async function CurrentlyChallengedPage() {
  const currentYear = new Date().getFullYear()
  const slugs = REQUIRED_BLOCKS_BY_PAGE['reading-club-currently-challenged']

  // Fetch the latest year that has at least one published row.
  const [thisYear, lastYear, blocks] = await Promise.all([
    getCurrentlyChallenged(currentYear),
    getCurrentlyChallenged(currentYear - 1),
    getPublishedBlockMap(slugs),
  ])
  const rows = thisYear.length > 0 ? thisYear : lastYear
  // `yearShown` is the edition (release) year and stays in the URLs; the list
  // itself covers the calendar year before it.
  const yearShown = thisYear.length > 0 ? currentYear : currentYear - 1
  const dataYear = alaDataYear(yearShown)

  const intro = blocks.get('track-currently-challenged-intro')

  return (
    <main>
      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="relative pt-10 md:pt-14 px-6 md:px-9 pb-10 md:pb-14 bg-white">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/reading-club"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-neutral-500 hover:text-oxblood mb-6 transition-colors"
          >
            ← Reading Club
          </Link>

          <Eyebrow>Track · ALA OIF most-challenged list</Eyebrow>

          <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight leading-[1.05] text-gray-900">
            Currently challenged.
          </h1>
          <p className="mt-4 font-serif text-lg md:text-xl leading-relaxed text-gray-900">
            The {rows.length > 0 ? `${rows.length} ` : ''}most challenged books of {dataYear} in US libraries and schools, as
            published by the American Library Association in April {yearShown}. This is the most recent list; the
            next one is due in April {yearShown + 1}.
          </p>

          <div className="mt-6">
            <ALAAttribution />
          </div>

          {intro && (
            <div
              className="mt-6 prose prose-gray prose-headings:font-serif prose-headings:font-semibold prose-h3:mt-4 prose-h3:mb-2 prose-a:text-oxblood prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900 max-w-none"
              dangerouslySetInnerHTML={{ __html: intro }}
            />
          )}
        </div>
      </section>

      {/* ── List ──────────────────────────────────────────────────── */}
      <SectionShell tone="cream" eyebrow={`Ranked · ${rows.length} ${rows.length === 1 ? 'title' : 'titles'}`}>
        <div className="max-w-3xl mx-auto">
          {rows.length > 0 ? (
            <ul className="grid grid-cols-1 gap-4">
              {rows.map(r => (
                <ReadingClubBookCard
                  key={r.position}
                  card={r}
                  track="currently-challenged"
                  year={yearShown}
                  rankLabel={alaRankLabel(yearShown, r.position)}
                  clubHref={`/reading-club/currently-challenged/${yearShown}/${r.position}`}
                />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-neutral-500">The list for {dataYear} is not published here yet.</p>
          )}
        </div>
      </SectionShell>

      <ReadingClubOtherTracks current="currently-challenged" />
    </main>
  )
}
