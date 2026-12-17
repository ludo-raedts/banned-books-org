// Media & citation registry — verified external references to banned-books.org
// and its datasets (editorial backlinks, media mentions, academic citations,
// dataset citations, press-release syndication, community references).
//
// Code registry rather than a DB table, same doctrine as `cited-by.ts`,
// `featured-videos.ts` and `organization-authors.ts`: the list stays small,
// each entry is hand-verified, and adding one is a single object here plus an
// evidence record under docs/media-references/.
//
// Relation to `cited-by.ts`: that file is the older, lighter list of pages that
// USE the catalogue as a source (rendered as "Cited by" on /press). It carries
// no verification metadata and is left as is. This registry is for references
// that are verified against evidence (a saved copy, a hash, a method). A later
// step may fold the CITED_BY entries in once each has an evidence record.
//
// Public vs private. `MediaReference` is the full internal record. Anything the
// site renders goes through `toPublic()`, which drops `evidence_reference`,
// `attribution_notes`, `verification_method`, `discovery_method` and
// `access_type` internals. Never render a `MediaReference` directly, and never
// put analytics numbers here (they go in the evidence record, as a dated
// snapshot). Evidence files (purchased PDFs, screenshots) live outside the
// repository; see docs/media-references/README.md.
//
// Editorial line: we document censorship, we do not endorse it, and a
// reference to us is not an endorsement BY the referrer. Wording on the site
// must say what the page verifiably does ("links to the catalogue"), nothing
// more.

export type ReferenceType =
  | 'independent_editorial_backlink'
  | 'independent_media_mention'
  | 'academic_citation'
  | 'institutional_reference'
  | 'dataset_citation'
  | 'press_release_syndication'
  | 'community_or_social_reference'

export type VerificationStatus = 'verified' | 'pending' | 'unverified' | 'disputed'

export type AccessType = 'open' | 'registration' | 'paywalled'

export type PublicationType =
  | 'newspaper'
  | 'magazine'
  | 'broadcast'
  | 'journal'
  | 'university'
  | 'institution'
  | 'blog'
  | 'newswire'
  | 'forum'
  | 'social'

export type MediaReference = {
  /** Stable slug, `<yyyy-mm-dd>-<publication>`; names the evidence record. */
  id: string
  publication: string
  publication_type: PublicationType
  article_title: string
  author: string | null
  /** ISO date (YYYY-MM-DD) the page says it was published. */
  published_at: string
  /** Canonical URL of the referring page, without tracking parameters. */
  source_url: string
  reference_type: ReferenceType
  /** Exact text of the hyperlink, when the reference is a link. */
  anchor_text: string | null
  /** The banned-books.org (or dataset DOI) URL the reference points to. */
  target_url: string | null
  verification_status: VerificationStatus
  /** ISO date the reference was last verified. */
  verified_at: string | null
  /** How it was verified, one line. Internal. */
  verification_method: string
  /** Pointer to the internal evidence record (repo path) — never to a file URL. Internal. */
  evidence_reference: string
  access_type: AccessType
  /** What the reference does and does not establish. Internal; keep factual. */
  attribution_notes: string
  /** How we found it. Internal. */
  discovery_method: string
  /** Explicit opt-in to appear on the public media overview. */
  public: boolean
  /** Eligible for the single understated credibility line on the homepage. */
  featured: boolean
  /** Short public label for the piece's format, e.g. "Opinion", "News report". */
  format_label: string | null
  /** One factual sentence shown publicly. Say what the page does, not what it thinks of us. */
  public_summary: string
}

export const MEDIA_REFERENCES: MediaReference[] = [
  {
    id: '2026-12-09-washington-post',
    publication: 'The Washington Post',
    publication_type: 'newspaper',
    article_title: 'On ‘Shakespeare’s novels’ and teaching literary classics',
    author: 'Ross Clark',
    published_at: '2026-12-09',
    source_url:
      'https://www.washingtonpost.com/opinions/2026/12/09/shakespeare-gaffe-by-lucy-powell-teaching-literary-classics/',
    reference_type: 'independent_editorial_backlink',
    anchor_text: '12,117 books',
    target_url: 'https://www.banned-books.org/scope/school',
    verification_status: 'verified',
    verified_at: '2026-12-17',
    verification_method:
      'Hyperlink annotation in a saved PDF of the article (page 2), wrapped by a URL Defense redirect; independently confirmed in a browser session with article access.',
    evidence_reference: 'docs/media-references/2026-12-09-washington-post.md',
    access_type: 'paywalled',
    attribution_notes:
      'The article text attributes the 12,117 figure to PEN America; the hyperlink on it points to the catalogue. The catalogue aggregates several sources, so the figure is not interchangeable with PEN America’s own. The article does not name Banned Books in its text.',
    discovery_method: 'Vercel Analytics referrer filter (washingtonpost.com)',
    public: true,
    featured: true,
    format_label: 'Opinion',
    public_summary:
      'The article links to the Banned Books catalogue of school book censorship as a data source.',
  },
]

export const REFERENCE_TYPE_LABEL: Record<ReferenceType, string> = {
  independent_editorial_backlink: 'Independent editorial reference',
  independent_media_mention: 'Independent media mention',
  academic_citation: 'Academic citation',
  institutional_reference: 'Institutional reference',
  dataset_citation: 'Dataset citation',
  press_release_syndication: 'Distributed press release',
  community_or_social_reference: 'Community or social reference',
}

/** Presentation groups for the public overview. Order = display order. Press
 * releases we distributed ourselves are a different thing from independent
 * coverage and never share a group with it. */
export const PUBLIC_GROUPS: { key: string; heading: string; types: ReferenceType[] }[] = [
  {
    key: 'media',
    heading: 'Media',
    types: ['independent_editorial_backlink', 'independent_media_mention'],
  },
  {
    key: 'research',
    heading: 'Research & institutions',
    types: ['academic_citation', 'institutional_reference', 'dataset_citation'],
  },
  {
    key: 'distributed',
    heading: 'Distributed press releases',
    types: ['press_release_syndication'],
  },
  {
    key: 'community',
    heading: 'Community',
    types: ['community_or_social_reference'],
  },
]

/** The only shape the site renders. No evidence paths, no internal notes. */
export type PublicMediaReference = Pick<
  MediaReference,
  | 'id'
  | 'publication'
  | 'article_title'
  | 'author'
  | 'published_at'
  | 'source_url'
  | 'reference_type'
  | 'target_url'
  | 'access_type'
  | 'format_label'
  | 'public_summary'
>

export function toPublic(r: MediaReference): PublicMediaReference {
  return {
    id: r.id,
    publication: r.publication,
    article_title: r.article_title,
    author: r.author,
    published_at: r.published_at,
    source_url: r.source_url,
    reference_type: r.reference_type,
    target_url: r.target_url,
    access_type: r.access_type,
    format_label: r.format_label,
    public_summary: r.public_summary,
  }
}

/** Verified AND explicitly public — the only entries that appear automatically. */
export function isPubliclyListable(r: MediaReference): boolean {
  return r.verification_status === 'verified' && r.public === true
}

/** Public entries, newest first. Pass a list to test; defaults to the registry. */
export function publicMediaReferences(
  list: MediaReference[] = MEDIA_REFERENCES,
): PublicMediaReference[] {
  return list
    .filter(isPubliclyListable)
    .sort((a, b) => b.published_at.localeCompare(a.published_at))
    .map(toPublic)
}

/** The one entry the homepage may mention: verified, public, featured,
 * independent (never a distributed press release), newest first. */
export function featuredMediaReference(
  list: MediaReference[] = MEDIA_REFERENCES,
): PublicMediaReference | null {
  const hit = list
    .filter(
      (r) =>
        isPubliclyListable(r) &&
        r.featured &&
        (r.reference_type === 'independent_editorial_backlink' ||
          r.reference_type === 'independent_media_mention'),
    )
    .sort((a, b) => b.published_at.localeCompare(a.published_at))[0]
  return hit ? toPublic(hit) : null
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/** "2026-12-09" → "December 9, 2026". */
export function formatReferenceDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}
