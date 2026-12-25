import type { Metadata } from 'next'
import Link from '@/components/link'
import SectionShell from '@/components/section/SectionShell'
import Eyebrow from '@/components/section/Eyebrow'

export const metadata: Metadata = {
  title: 'Data quality — how we classify records',
  description:
    'How the labels confident, default and limited are computed from automated checks of how complete each book and author record is.',
  alternates: {
    canonical: '/data-quality',
    types: { 'text/markdown': '/data-quality.md' },
  },
}

export default function DataQualityPage() {
  return (
    <main>
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="relative pt-10 md:pt-14 px-6 md:px-9 pb-10 md:pb-14 bg-white">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/methodology"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-neutral-500 hover:text-oxblood mb-6 transition-colors"
          >
            ← Methodology
          </Link>

          <Eyebrow>Data quality</Eyebrow>

          <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight leading-[1.05] text-gray-900">
            How we classify what we know.
          </h1>

          <p className="mt-6 font-serif text-lg md:text-xl leading-relaxed text-gray-900">
            This catalogue is built mostly by automated import and enrichment. Each book and author has a label based on automated checks of how complete the record is. The label does not say that the facts have been checked.
          </p>
        </div>
      </section>

      {/* ── Essay body ────────────────────────────────────────────────── */}
      <SectionShell tone="cream">
        <article className="max-w-3xl mx-auto prose prose-gray prose-headings:font-serif prose-headings:font-semibold prose-headings:tracking-tight prose-h2:text-2xl md:prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:pb-2 prose-h2:border-b prose-h2:border-oxblood/30 prose-a:text-oxblood prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900">
        <h2>Three levels</h2>
        <p>
          Every book and author entry falls into one of three buckets,
          computed from the data we hold:
        </p>

        <div className="not-prose space-y-4 my-6">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-5">
            <p className="flex items-center gap-2 font-semibold text-emerald-800 mb-1.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Complete record
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">
              The book has an external identifier (Open Library, a checked ISBN or Project Gutenberg), a description of the book and of the ban, and at least one of: an author with a known birth year, several ban records or countries, or two source links (or one link we have archived). Descriptions may be AI-generated. No person has necessarily checked the record. Authors have their own rule: a birth year, a birth country, a biography and at least one book with this label. <em>1984</em>, <em>Animal Farm</em> and <em>The Satanic Verses</em> currently have it.
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-gray-50 p-5">
            <p className="font-semibold text-gray-700 mb-1.5">
              Automated import — not individually verified
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">
              No automated check raised a problem, but the record is not complete enough for the label above. Nobody has necessarily checked the facts. Follow the source links before relying on any detail.
            </p>
          </div>

          <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-5">
            <p className="font-semibold text-amber-800 mb-1.5">
              Limited verification
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">
              At least one automated check failed, such as a missing author, a placeholder cover or bans that are all marked unverified. Check the sources before relying on the record.
            </p>
          </div>
        </div>

        <h2>The signals we use</h2>
        <p>
          We do not check each of these books by hand. The label is computed from data we already hold. For books, the signals are:
        </p>

        <ul>
          <li>
            <strong>Identifier</strong>: an Open Library work ID, an ISBN-13 confirmed via Bookshop.org, or a Project Gutenberg ID. An identifier helps match the record to a work. A wrong match is possible.
          </li>
          <li>
            <strong>Descriptions</strong>: both the book description and the ban description are longer than 100 characters. Their accuracy is not tested. Unsourced AI summaries of the book do not count.
          </li>
          <li>
            <strong>Ban records</strong>: bans in three or more countries, five or more ban records, or two or more bans marked verified.
          </li>
          <li>
            <strong>Source links</strong>: at least two source links, or one whose address we have checked and archived. This does not test what the source says.
          </li>
          <li>
            <strong>Author</strong>: at least one named author with a known birth year. Placeholders such as <em>Anonymous</em> or <em>Various Authors</em> do not count.
          </li>
        </ul>

        <h2>What triggers limited verification</h2>
        <p>
          A record is flagged when any of the following holds:
        </p>
        <ul>
          <li>
            The book cover is a known placeholder (we could not find a real cover image).
          </li>
          <li>
            The record was drafted by AI and has no book description.
          </li>
          <li>
            The book has no ban records, or none of them has a source link.
          </li>
          <li>
            All of its bans are marked unverified.
          </li>
          <li>
            The book has no author.
          </li>
          <li>
            The book has only placeholder authors and no external identifier. Anonymous works with an identifier are not flagged for this.
          </li>
          <li>
            The publication year is before 3000 BCE or after 2030.
          </li>
        </ul>
        <p>
          An author is flagged when the entry is a placeholder or has no books, or when the birth and death years are impossible.
        </p>

        <h2>How often this is recomputed</h2>
        <p>
          The classifier is run from time to time against the full catalogue. A label changes only when a run finds that the underlying data has changed.
          The date in the page footer is when the label was last written, normally when it last changed. It is not a date on which anyone checked the record. Some records have no date.
        </p>

        <h2>Why we publish this at all</h2>
        <p>
          We publish the label so readers can see which records are incomplete. It is not a fact check.
        </p>
        <p>
          If you spot a record that looks misclassified — either a
          flagged record that&apos;s clearly fine, or a confident record
          with a real problem —{' '}
          <a
            href="https://github.com/ludo-raedts/banned-books-org/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="text-red-700 underline hover:text-red-900"
          >
            open an issue on GitHub
          </a>{' '}
          or use the contact form on the{' '}
          <Link
            href="/about"
            className="text-red-700 underline hover:text-red-900"
          >
            About page
          </Link>
          .
        </p>

      </article>
      </SectionShell>

      {/* ── Related reading ──────────────────────────────────────────── */}
      <SectionShell tone="white">
        <div className="max-w-3xl mx-auto">
          <div className="border border-neutral-200 bg-white rounded-sm p-6">
            <p className="text-xs uppercase tracking-wider text-neutral-500 mb-2">Related reading</p>
            <p className="text-sm text-neutral-700 leading-relaxed">
              For context on the catalogue as a whole, the country rankings, and how we treat school bans vs. national bans, see the{' '}
              <Link href="/methodology" className="text-oxblood hover:underline">methodology page</Link>
              . For the policy on which works we include and why, see{' '}
              <Link href="/essays/what-we-document" className="text-oxblood hover:underline">What we document — and why that is a choice</Link>
              .
            </p>
          </div>
        </div>
      </SectionShell>
    </main>
  )
}
