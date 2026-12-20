import { SITEMAP_BASE_URL, type SitemapEntry } from './sitemap-xml'
import { publishedEssays } from './essays-data'
import {
  THEME_REASON_MAP,
  getInternationalTrack,
  getClassicsTrack,
  getYoungReadersTrack,
  getThemeBooks,
} from './reading-club-data'
import { isBannedBooksWeekActive } from '@/config/banned-books-week'
import { adminClient } from '@/lib/supabase'

const base = SITEMAP_BASE_URL

// Most-recent author-record change — the freshness signal for the
// /most-banned-authors leaderboard. Cheap single-row read (proxy for the
// page's own dateModified, which is the max over the displayed top-50).
// Returns null on error so the entry simply omits <lastmod>.
async function getAuthorsLastModified(): Promise<string | null> {
  const { data } = await adminClient()
    .from('authors')
    .select('updated_at')
    .eq('is_placeholder', false)
    .not('updated_at', 'is', null)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  return (data?.updated_at as string | undefined) ?? null
}

// Reading Club per-book guide pages. Unlike the hub/track landing pages (which
// are static literals above), these are DB-driven — the annual
// currently-challenged lists plus the curated single-slug tracks and theme
// books — so they're enumerated here. Returning them from this shared helper
// means they flow through sitemap-static.xml AND getAllCanonicalUrls (IndexNow
// bulk + delta) at once, exactly like the essay entries. We only emit the
// publicly-visible set: the currently-challenged query filters to published
// rows, and the track/theme fetchers default to the non-admin (published-only)
// path, so unpublished drafts never reach the sitemap.
async function getReadingClubDetailEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = []

  // currently-challenged/{year}/{position} — one URL per published list entry,
  // across every year present (not just the current one).
  const { data: ccRows } = await adminClient()
    .from('reading_club_currently_challenged')
    .select('year, position')
    .not('published_at', 'is', null)
  for (const r of (ccRows ?? []) as { year: number; position: number }[]) {
    entries.push({
      loc: `${base}/reading-club/currently-challenged/${r.year}/${r.position}`,
      changefreq: 'monthly',
      priority: 0.6,
    })
  }

  // Curated single-slug tracks: /reading-club/<track>/<bookSlug>.
  const tracks: Array<[string, () => Promise<{ bookSlug: string | null }[]>]> = [
    ['international', getInternationalTrack],
    ['classics', getClassicsTrack],
    ['young-readers', getYoungReadersTrack],
  ]
  for (const [track, fetchTrack] of tracks) {
    for (const r of await fetchTrack()) {
      if (r.bookSlug) {
        entries.push({
          loc: `${base}/reading-club/${track}/${r.bookSlug}`,
          changefreq: 'monthly',
          priority: 0.6,
        })
      }
    }
  }

  // by-theme/{themeSlug}/{bookSlug} — the publicly-surfaced set per theme
  // (curator overrides, else auto-pull), mirroring the theme listing page.
  for (const themeSlug of Object.keys(THEME_REASON_MAP)) {
    for (const r of await getThemeBooks(themeSlug)) {
      if (r.bookSlug) {
        entries.push({
          loc: `${base}/reading-club/by-theme/${themeSlug}/${r.bookSlug}`,
          changefreq: 'monthly',
          priority: 0.6,
        })
      }
    }
  }

  return entries
}

// Returns the static sitemap entries. Async because the BBW changefreq /
// priority depend on the runtime config (DB-backed), not on a build-time
// constant. Other entries (countries, reasons, books) are emitted by the
// per-resource sitemap routes and aren't included here.
export async function getSitemapStaticEntries(): Promise<SitemapEntry[]> {
  const isBbwActive = await isBannedBooksWeekActive()
  const authorsLastMod = await getAuthorsLastModified()

  const STATIC_ENTRIES: SitemapEntry[] = [
    { loc: base, changefreq: 'daily', priority: 1.0 },
    { loc: `${base}/top-100-banned-books`, changefreq: 'daily', priority: 1.0 },
    { loc: `${base}/banned-classics`, changefreq: 'weekly', priority: 0.9 },
    { loc: `${base}/banned-childrens-books`, changefreq: 'weekly', priority: 0.9 },
    // Top-list destination pages introduced with the homepage redesign
    // (commit 628c317). Each shows top-50 with ItemList JSON-LD; trending /
    // rising are view-driven so refresh daily, most-banned / non-english
    // are ban-driven so weekly is enough.
    { loc: `${base}/trending-banned-books`, changefreq: 'daily', priority: 0.9 },
    { loc: `${base}/rising-banned-books`, changefreq: 'daily', priority: 0.8 },
    // The daily share/embed/subscribe hub. Changes daily; was previously
    // discoverable only via internal links. The /book-of-the-day archive (and
    // its dated pages) are deliberately kept OUT of the sitemap — the dated
    // pages are noindex,follow to avoid cannibalising the real /books/[slug]
    // pages, so indexing the archive index that points at them adds no value.
    { loc: `${base}/share`, changefreq: 'daily', priority: 0.7 },
    { loc: `${base}/most-banned-authors`, changefreq: 'weekly', priority: 0.9, lastmod: authorsLastMod },
    { loc: `${base}/award-winning-banned-books`, changefreq: 'weekly', priority: 0.8 },
    // Ambassador hub (Dua Lipa champions banned books via Service95) — kept
    // deliberately after the 2026-08 portfolio pruning; SEO/authority page.
    { loc: `${base}/dua-lipa-manifesto-library`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/non-english-banned-books`, changefreq: 'weekly', priority: 0.9 },
    { loc: `${base}/banned-books/2026`, changefreq: 'daily', priority: 0.9 },
    { loc: `${base}/banned-books/2025`, changefreq: 'weekly', priority: 0.9 },
    { loc: `${base}/banned-books/2024`, changefreq: 'monthly', priority: 0.8 },
    { loc: `${base}/banned-books/2023`, changefreq: 'monthly', priority: 0.8 },
    { loc: `${base}/banned-books/2022`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/countries`, changefreq: 'weekly', priority: 0.9 },
    { loc: `${base}/stats`, changefreq: 'weekly', priority: 0.8 },
    { loc: `${base}/reasons`, changefreq: 'weekly', priority: 0.8 },
    { loc: `${base}/themes/lgbtq`, changefreq: 'weekly', priority: 0.8 },
    { loc: `${base}/themes/people-of-color`, changefreq: 'weekly', priority: 0.8 },
    { loc: `${base}/christmas-banned-books`, changefreq: 'weekly', priority: 0.7 },
    { loc: `${base}/news`, changefreq: 'daily', priority: 0.8 },
    { loc: `${base}/essays`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/podcasts`, changefreq: 'monthly', priority: 0.5 },
    // Buy/borrow hub — curated Bookshop.org lists + Kobo + public domain.
    { loc: `${base}/get-banned-books`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/about`, changefreq: 'monthly', priority: 0.5 },
    { loc: `${base}/press`, changefreq: 'monthly', priority: 0.6 },
    { loc: `${base}/sources`, changefreq: 'monthly', priority: 0.4 },
    { loc: `${base}/registers`, changefreq: 'monthly', priority: 0.4 },
    { loc: `${base}/registers/sbz-1946`, changefreq: 'monthly', priority: 0.5 },
    { loc: `${base}/registers/index-1877`, changefreq: 'monthly', priority: 0.5 },
    { loc: `${base}/registers/hu-1945`, changefreq: 'monthly', priority: 0.5 },
    { loc: `${base}/methodology`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/dataset`, changefreq: 'monthly', priority: 0.8 },
    // Documentary landing — YouTube embed + VideoObject JSON-LD, routes viewers
    // into the archive and dataset.
    { loc: `${base}/film`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/timeline`, changefreq: 'monthly', priority: 0.8 },
    { loc: `${base}/privacy`, changefreq: 'yearly', priority: 0.3 },
    { loc: `${base}/challenged-books`, changefreq: 'weekly', priority: 0.9 },
    // /search is deliberately NOT listed: an internal search results page in a
    // sitemap is against Google's guidance; it stays index,follow and is linked
    // from every book page's breadcrumb.
    // Censorship-event context hubs — long-form Article pages cross-linked from
    // country/book pages and from the on-book context callouts. (The legacy
    // /laws/loi-gayssot URL 301-redirects to /contexts/loi-gayssot.)
    { loc: `${base}/contexts/loi-gayssot`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/contexts/liste-otto`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/contexts/berlin-1938-verbannte-buecher`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/contexts/russia-federal-extremist-list`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/contexts/malaysia-banned-publications`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/contexts/argentina-dictatorship-censorship`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/contexts/index-librorum-prohibitorum`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/contexts/mein-kampf`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/contexts/portugal-estado-novo`, changefreq: 'monthly', priority: 0.7 },
    // Data-quality HTML page (the .md twin is listed below for AI crawlers).
    { loc: `${base}/data-quality`, changefreq: 'monthly', priority: 0.5 },
    { loc: `${base}/scope/school`, changefreq: 'weekly', priority: 0.8 },
    { loc: `${base}/scope/government`, changefreq: 'weekly', priority: 0.8 },
    // Reading Club — evergreen, hub + 5 tracks + 5 theme subpages.
    { loc: `${base}/reading-club`, changefreq: 'weekly', priority: 0.8 },
    { loc: `${base}/reading-club/currently-challenged`, changefreq: 'weekly', priority: 0.8 },
    { loc: `${base}/reading-club/international`, changefreq: 'weekly', priority: 0.8 },
    { loc: `${base}/reading-club/classics`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/reading-club/young-readers`, changefreq: 'monthly', priority: 0.7 },
    { loc: `${base}/reading-club/by-theme`, changefreq: 'monthly', priority: 0.7 },
    ...Object.keys(THEME_REASON_MAP).map<SitemapEntry>(slug => ({
      loc: `${base}/reading-club/by-theme/${slug}`,
      changefreq: 'monthly',
      priority: 0.6,
    })),
    // Discover — interactive "pick me a banned book" wheel. Static landing,
    // dynamic per-spin state lives in the URL (not part of the canonical).
    { loc: `${base}/discover`, changefreq: 'weekly', priority: 0.7 },
    // Banned Books Week hub — included year-round so search engines know the
    // page exists; gets a higher changefreq when the configured window is live.
    {
      loc: `${base}/banned-books-week`,
      changefreq: isBbwActive ? 'daily' : 'monthly',
      priority: isBbwActive ? 0.9 : 0.6,
    },
    // LLM-facing entry point. The .md twins of the prose pages are NOT listed
    // (2026-10-08 audit): they duplicate the HTML pages, so search engines
    // would index two copies. They stay reachable via Accept negotiation, the
    // `Link: rel=alternate` header on the HTML page, and carry a canonical
    // Link header pointing back at the HTML (markdown-response.ts).
    // /llms.txt is not listed either: it is a machine entry point at its
    // well-known path (llmstxt.org convention), not a page to rank.
  ]

  // Essay routes are derived from the registry so /essays index, sitemap, and
  // the "More essays" footer can never drift apart. Each essay under /essays/*
  // ships a `.md` twin via its <slug>.md/route.ts; only the HTML page is
  // listed (see the note above STATIC_ENTRIES' LLM entry).
  const ESSAY_ENTRIES: SitemapEntry[] = publishedEssays().flatMap(e => {
    const html: SitemapEntry = {
      loc: `${base}${e.href}`,
      changefreq: 'monthly',
      priority: e.slug === 'history' ? 0.8 : 0.5,
    }
    return [html]
  })

  const READING_CLUB_DETAIL_ENTRIES = await getReadingClubDetailEntries()

  return [...STATIC_ENTRIES, ...ESSAY_ENTRIES, ...READING_CLUB_DETAIL_ENTRIES]
}
