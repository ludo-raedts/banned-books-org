import type { Metadata } from 'next'
import Link from '@/components/link'
import CitationBlock from '@/components/citation-block'
import { buildCitationMeta } from '@/lib/citation-meta'
import SectionShell from '@/components/section/SectionShell'
import Eyebrow from '@/components/section/Eyebrow'
import ZenodoCitation from '@/components/zenodo-citation'
import { ZENODO_DOI_URL } from '@/lib/zenodo'

const METHODOLOGY_CANONICAL = 'https://www.banned-books.org/methodology'
const METHODOLOGY_ONLINE_DATE = '2025-08-01'

export const metadata: Metadata = {
  title: 'Methodology — Why the US Dominates This Data',
  description:
    'Why the United States accounts for more than half of the ban records in this catalogue, what is counted, and where coverage is thin.',
  alternates: {
    canonical: '/methodology',
    types: { 'text/markdown': '/methodology.md' },
  },
  other: buildCitationMeta({
    entityType: 'methodology',
    title: 'Methodology and coverage notes',
    url: METHODOLOGY_CANONICAL,
    onlineDate: METHODOLOGY_ONLINE_DATE,
  }),
}

export default function MethodologyPage() {
  return (
    <main>
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="relative pt-10 md:pt-14 px-6 md:px-9 pb-10 md:pb-14 bg-white">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/stats"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-neutral-500 hover:text-oxblood mb-6 transition-colors"
          >
            ← Back to Stats
          </Link>

          <Eyebrow>Methodology and coverage notes</Eyebrow>

          <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight leading-[1.05] text-gray-900">
            Why the United States dominates this data.
          </h1>

          <p className="mt-6 font-serif text-lg md:text-xl leading-relaxed text-gray-900">
            US records make up more than half of the ban records in this catalogue. Each school-district removal is recorded separately, and US removals are tracked systematically. Both raise the count.
          </p>
        </div>
      </section>

      {/* ── Essay body ────────────────────────────────────────────────── */}
      <SectionShell tone="cream">
        <article className="max-w-3xl mx-auto prose prose-gray prose-headings:font-serif prose-headings:font-semibold prose-headings:tracking-tight prose-h2:text-2xl md:prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:pb-2 prose-h2:border-b prose-h2:border-oxblood/30 prose-a:text-oxblood prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900">

          <h2>How US removals are tracked</h2>
          <p>
            PEN America and the American Library Association systematically count book bans in the United States. PEN America publishes an annual Index of School Book Bans, tracking recorded school-district removals across the country. The American Library Association&apos;s Office for Intellectual Freedom has maintained its list of challenged and banned books since the 1990s. These organisations work with local journalists, librarians, and parents to surface and verify individual cases.
          </p>
          <p>
            The result is a large set of records that usually name a school district and a school year. We have not found a source of comparable detail for school removals in most other countries.
          </p>

          <h2>School bans are structurally different</h2>
          <p>
            Most US bans are school bans: a school board in Florida removes{' '}
            <Link href="/books/the-hate-u-give">The Hate U Give</Link>{' '}from its libraries, or a Texas district pulls{' '}
            <Link href="/books/gender-queer">Gender Queer</Link>{' '}from its shelves. These are local administrative decisions, not national law. The book remains available in bookshops, public libraries in other cities, and online. The restriction is real — children in that district cannot access it through their school — but it is a different kind of restriction than a government banning a book nationwide.
          </p>
          <p>
            In this catalogue, we document both. A school ban in Florida and a government ban in Iran are both recorded as bans, though we distinguish them by scope (for example school or government) and status (active, historical, rescinded or unclear). The US number is high partly because school-level decisions are included and tracked. We have few comparable school-level records for other countries. See our{' '}
            <Link href="/challenged-books">challenged books page</Link>
            {' '}for an explanation of challenge and ban terminology.
          </p>

          <h2>Where records are scarce</h2>
          <p>
            Iran, China, North Korea, Saudi Arabia and Belarus restrict publishing and access to books. Many decisions there are not published or are hard to trace, so this catalogue holds only part of them. We cannot estimate how large that part is.
          </p>
          <p>
            Refusals to license or print a book may leave no public record. Such cases are largely missing here.
          </p>

          <h2>What counts as a ban?</h2>
          <p>
            We record bans, restrictions and challenges. A ban removes a book from access. A restriction limits access, or removes a book while it is under review. A challenge is a request to remove or restrict a book. A record marked &ldquo;challenged&rdquo; does not mean the book was removed: some were kept, and for many the outcome is not known. Challenge records are far from complete.
          </p>
          <p>
            We do not include books that are out of print or that a publisher chose not to distribute. Most records name a measure and who took it; some challenge records, such as those from anonymous library surveys, name neither the library nor the outcome.
          </p>
          <p>
            High-profile US titles like{' '}
            <Link href="/books/all-boys-arent-blue">All Boys Aren&apos;t Blue</Link>{' '}may appear dozens of times because each school-district removal is a separate event. In countries where a single national decision bans a book everywhere, it appears once.
          </p>

          <h2>How to read the numbers</h2>
          <p>
            Country counts depend on how censorship is recorded, which sources we have imported, the period they cover and whether one decision or each local removal is counted. They are not estimates of total censorship or a ranking of freedom of expression.
          </p>
          <p>
            The catalogue is most useful for comparisons within one category, such as US school bans and US library bans, or government bans across European democracies. The country pages include background on each country&apos;s censorship history.
          </p>

        </article>
      </SectionShell>

      {/* ── About-callout ────────────────────────────────────────────── */}
      <SectionShell tone="white">
        <div className="max-w-3xl mx-auto">
          <div className="border border-neutral-200 bg-white rounded-sm p-6">
            <p className="text-xs uppercase tracking-wider text-neutral-500 mb-2">About this catalogue</p>
            <p className="text-sm text-neutral-700 leading-relaxed">
              Sources include official lists and decisions, data from PEN America and other organisations, academic indexes, news reports and Wikipedia. They differ in authority. Every ban record links to its source. The catalogue is a work in progress — if you know of a ban we&apos;ve missed, or spot an error,{' '}
              <a
                href="https://github.com/ludo-raedts/banned-books-org/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="text-oxblood hover:underline"
              >
                open an issue on GitHub
              </a>
              {' '}or use the contact form on the{' '}
              <Link href="/about" className="text-oxblood hover:underline">About page</Link>
              . The complete catalogue is also available as a{' '}
              <Link href="/dataset" className="text-oxblood hover:underline">downloadable dataset</Link>
              {' '}for research and analysis.
              {ZENODO_DOI_URL && (
                <>
                  {' '}An open, citeable version of the core censorship data (CC-BY-4.0) is deposited at{' '}
                  <a href={ZENODO_DOI_URL} target="_blank" rel="noopener noreferrer" className="text-oxblood hover:underline">{ZENODO_DOI_URL}</a>.
                </>
              )}
            </p>
          </div>
        </div>
      </SectionShell>

      {/* ── Citation ──────────────────────────────────────────────────── */}
      <SectionShell tone="cream">
        <div className="max-w-3xl mx-auto">
          <ZenodoCitation />
          <CitationBlock
            entityType="methodology"
            entity={{
              title: 'Methodology and coverage notes',
              slug: 'methodology',
            }}
            url={METHODOLOGY_CANONICAL}
          />
        </div>
      </SectionShell>
    </main>
  )
}
