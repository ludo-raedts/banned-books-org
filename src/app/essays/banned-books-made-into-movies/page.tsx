import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from '@/components/link'
import EssayLayout from '@/components/essay-layout'
import YouTubeEmbed from '@/components/youtube-embed'
import { essayBySlug, essayMetaDescription } from '@/lib/essays-data'
import { buildCitationMeta } from '@/lib/citation-meta'
import {
  SCREEN_ENTRIES,
  SCREEN_GROUPS,
  SCREEN_INTRO,
  SCREEN_OUTRO,
  SCREEN_OUTRO_HEADING,
  screenEntriesByVerdict,
  type ScreenEntry,
  type ScreenVerdict,
  type ScreenWork,
} from '@/lib/screen-adaptations'

const BASE = 'https://www.banned-books.org'
const essay = essayBySlug('banned-books-made-into-movies')!

// The <title> is written for the search query ("banned books made into
// movies"); the on-page H1 (essay.title) stays editorial.
const SEO_TITLE = 'Banned books made into movies: were the films banned too?'

export const metadata: Metadata = {
  title: SEO_TITLE,
  description: essayMetaDescription(essay),
  openGraph: {
    title: essay.title,
    description: essayMetaDescription(essay),
    type: 'article',
    // Essays have no per-page card; fall back to the site card so
    // summary_large_image previews are not imageless.
    images: ['https://www.banned-books.org/opengraph-image'],
  },
  alternates: {
    canonical: essay.href,
    types: { 'text/markdown': `${essay.href}.md` },
  },
  robots: essay.draft ? { index: false, follow: true } : undefined,
  other: buildCitationMeta({
    entityType: 'essay',
    title: essay.title,
    url: `${BASE}${essay.href}`,
    publicationYear: Number(essay.publishedAt.slice(0, 4)),
    onlineDate: essay.publishedAt,
  }),
}

// ── Structured data ──────────────────────────────────────────────────────────
// Article + an ItemList of the screen works, each tied to our Book page via
// isBasedOn. Deliberately NO VideoObject per trailer: Google only surfaces
// video results for pages whose main content is the video, and the trailers
// here are third-party illustrations, not ours.
const WORK_TYPE: Record<ScreenWork['kind'], string> = {
  film: 'Movie',
  'tv-film': 'Movie',
  'tv-play': 'CreativeWork',
  series: 'TVSeries',
}

function people(by: string) {
  return by
    .replace(/\s*\(.*?\)\s*/g, '')
    .split(/\s+and\s+/)
    .map(name => ({ '@type': 'Person', name: name.trim() }))
}

const screenWorks = SCREEN_ENTRIES.flatMap(entry =>
  entry.works.map(work => ({ entry, work })),
)

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: essay.title,
    alternativeHeadline: SEO_TITLE,
    description: essay.dek,
    datePublished: essay.publishedAt,
    dateModified: essay.updatedAt ?? essay.publishedAt,
    image: 'https://www.banned-books.org/opengraph-image',
    author: { '@type': 'Person', name: 'Ludo Raedts', url: 'https://www.banned-books.org/about' },
    publisher: {
      '@type': 'Organization',
      '@id': 'https://www.banned-books.org/#organization',
      name: 'Banned Books',
      logo: { '@type': 'ImageObject', url: 'https://www.banned-books.org/brand/compact-bb.png' },
    },
    mainEntityOfPage: `${BASE}${essay.href}`,
    about: SCREEN_ENTRIES.map(entry => ({
      '@type': 'Book',
      name: entry.title,
      author: { '@type': 'Person', name: entry.author },
      url: `${BASE}/books/${entry.slug}`,
    })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Screen adaptations of the most widely banned books',
    numberOfItems: screenWorks.length,
    itemListElement: screenWorks.map(({ entry, work }, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': WORK_TYPE[work.kind],
        name: work.title,
        dateCreated: String(work.year),
        [work.kind === 'series' ? 'creator' : 'director']: people(work.by),
        isBasedOn: {
          '@type': 'Book',
          name: entry.title,
          author: { '@type': 'Person', name: entry.author },
          url: `${BASE}/books/${entry.slug}`,
        },
        url: `${BASE}${essay.href}#${entry.slug}`,
      },
    })),
  },
]

const ldHtml = (obj: unknown) => JSON.stringify(obj).replace(/</g, '\\u003c')

// ── Inline markup ────────────────────────────────────────────────────────────
// The registry's text uses a two-rule subset of markdown so the HTML page and
// the .md twin share one source: *italic* and [text](href).
function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*([^*]+)\*/g
  let last = 0
  let match: RegExpExecArray | null
  let key = 0
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) out.push(text.slice(last, match.index))
    if (match[3] !== undefined) {
      out.push(<em key={key++}>{match[3]}</em>)
    } else {
      const [, label, href] = match
      const body = renderInline(label)
      if (href.startsWith('#')) {
        out.push(<a key={key++} href={href}>{body}</a>)
      } else if (href.startsWith('/')) {
        out.push(<Link key={key++} href={href}>{body}</Link>)
      } else {
        out.push(
          <a key={key++} href={href} target="_blank" rel="noopener noreferrer">{body}</a>,
        )
      }
    }
    last = pattern.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

// ── Presentation helpers ─────────────────────────────────────────────────────
const VERDICT_CHIP: Record<ScreenVerdict, string> = {
  'film-banned': 'bg-oxblood text-white',
  contested: 'bg-white text-gray-900 ring-1 ring-inset ring-oxblood/40',
  'never-filmed': 'bg-white text-neutral-600 ring-1 ring-inset ring-neutral-300',
}

const VERDICT_LABEL = Object.fromEntries(
  SCREEN_GROUPS.map(g => [g.verdict, g.label]),
) as Record<ScreenVerdict, string>

const KIND_LABEL: Record<ScreenWork['kind'], string> = {
  film: 'film',
  'tv-film': 'TV film',
  'tv-play': 'TV play',
  series: 'series',
}

function screenSummary(entry: ScreenEntry): string {
  if (entry.works.length === 0) return 'No screen version'
  return entry.works.map(w => `${w.year}`).join(', ')
}

function VerdictChip({ verdict }: { verdict: ScreenVerdict }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${VERDICT_CHIP[verdict]}`}
    >
      {VERDICT_LABEL[verdict]}
    </span>
  )
}

function AtAGlance() {
  const rows = [...SCREEN_ENTRIES].sort((a, b) => a.rank - b.rank)
  return (
    <div className="not-prose my-8 overflow-x-auto rounded-lg border border-cream-border bg-white">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">
          The twenty most widely banned books, their screen versions, and whether the film was
          banned
        </caption>
        <thead className="border-b border-cream-border text-xs uppercase tracking-wide text-neutral-500">
          <tr>
            <th scope="col" className="w-10 px-3 py-2.5 font-semibold">#</th>
            <th scope="col" className="px-3 py-2.5 font-semibold">Book</th>
            <th scope="col" className="hidden px-3 py-2.5 font-semibold sm:table-cell">On screen</th>
            <th scope="col" className="px-3 py-2.5 font-semibold">The film</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-cream-border/70">
          {rows.map(entry => (
            <tr key={entry.slug}>
              <td className="px-3 py-2.5 align-top tabular-nums text-neutral-500">{entry.rank}</td>
              <th scope="row" className="px-3 py-2.5 align-top font-normal">
                <a
                  href={`#${entry.slug}`}
                  className="font-serif text-base font-semibold text-gray-900 hover:text-oxblood hover:underline"
                >
                  {entry.title}
                </a>
                <span className="block text-xs text-neutral-500">{entry.author}</span>
              </th>
              <td className="hidden px-3 py-2.5 align-top tabular-nums text-neutral-600 sm:table-cell">
                {screenSummary(entry)}
              </td>
              <td className="px-3 py-2.5 align-top">
                <VerdictChip verdict={entry.verdict} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EntryBlock({ entry }: { entry: ScreenEntry }) {
  return (
    // scroll-mt keeps the heading clear of the viewport edge when a reader
    // lands on the anchor from a book page.
    <section id={entry.slug} className="scroll-mt-24 border-t border-oxblood/15 pt-8 mt-10 first-of-type:mt-6">
      <p className="not-prose mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-oxblood">
        No. {entry.rank} · book banned in {entry.countries} countries
      </p>
      <h3 className="!mt-0 !mb-1 text-2xl md:text-[1.7rem]">
        <Link href={`/books/${entry.slug}`}>{entry.title}</Link>
      </h3>
      <p className="not-prose text-sm text-neutral-600">
        {entry.author}
        {entry.works.length > 0 && (
          <>
            {' · '}
            {entry.works
              .map(w => `${w.title} (${w.year}, ${KIND_LABEL[w.kind]}, ${w.by})`)
              .join('; ')}
          </>
        )}
      </p>

      <p className="not-prose mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5 rounded-md bg-white px-3.5 py-2.5 text-sm text-gray-900 ring-1 ring-inset ring-cream-border">
        <VerdictChip verdict={entry.verdict} />
        <span>{entry.verdictLine}</span>
      </p>

      {entry.paragraphs.map((p, i) => (
        <p key={i}>{renderInline(p)}</p>
      ))}

      {entry.video && (
        <figure className="not-prose my-6 max-w-2xl">
          <YouTubeEmbed videoId={entry.video.videoId} title={entry.video.title} />
          <figcaption className="mt-2 text-xs text-neutral-500">{entry.video.credit}</figcaption>
        </figure>
      )}

      {entry.quotes.map((q, i) => (
        <figure key={i} className="not-prose my-6 border-l-4 border-oxblood pl-5">
          <blockquote className="font-serif text-xl leading-snug text-gray-900 md:text-[1.4rem]">
            &ldquo;{q.text}&rdquo;
          </blockquote>
          <figcaption className="mt-2.5 text-sm text-neutral-600">
            <span className="font-semibold text-gray-900">{q.speaker}</span>, {q.role}.{' '}
            {q.url ? (
              <a
                href={q.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-oxblood hover:underline"
              >
                {q.source}
              </a>
            ) : (
              q.source
            )}
            {q.translatedFrom && <> (our translation from the {q.translatedFrom})</>}.
          </figcaption>
        </figure>
      ))}

      <details className="not-prose mt-5 text-sm">
        <summary className="cursor-pointer select-none font-semibold text-oxblood hover:underline">
          Sources ({entry.sources.length})
        </summary>
        <ul className="mt-2 space-y-1.5 text-neutral-600">
          {entry.sources.map(s => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-oxblood hover:underline"
              >
                {s.label}
              </a>
            </li>
          ))}
          <li>
            The book&rsquo;s own bans, with their sources:{' '}
            <Link href={`/books/${entry.slug}`} className="text-oxblood hover:underline">
              {entry.title} in the catalogue
            </Link>
          </li>
        </ul>
      </details>
    </section>
  )
}

export default function BannedBooksMadeIntoMoviesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldHtml(jsonLd) }} />
      <EssayLayout essay={essay}>
        {SCREEN_INTRO.map((block, i) =>
          'heading' in block ? (
            <h2 key={i}>{block.heading}</h2>
          ) : (
            <p key={i}>{renderInline(block.text)}</p>
          ),
        )}

        <AtAGlance />

        {SCREEN_GROUPS.map(group => (
          <div key={group.id}>
            <h2 id={group.id} className="scroll-mt-24">{group.heading}</h2>
            {group.intro.map((p, i) => (
              <p key={i}>{renderInline(p)}</p>
            ))}
            {screenEntriesByVerdict(group.verdict).map(entry => (
              <EntryBlock key={entry.slug} entry={entry} />
            ))}
          </div>
        ))}

        <h2 id="what-the-pattern-says" className="scroll-mt-24">{SCREEN_OUTRO_HEADING}</h2>
        {SCREEN_OUTRO.map((p, i) => (
          <p key={i}>{renderInline(p)}</p>
        ))}
      </EssayLayout>
    </>
  )
}
