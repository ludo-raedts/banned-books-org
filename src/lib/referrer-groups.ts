// Referrer grouping for /admin/stats.
//
// We store one hostname per pageview (pageviews.referrer_host). One platform
// shows up under many hosts (l./m./lm.facebook.com, uk./ca./….search.yahoo.com,
// the Reddit Android app, …). This module maps hosts to a platform ("group")
// and a coarse category, purely for display and filtering — nothing is
// rewritten in the database.
//
// A stats filter value (?ref=) is one of:
//   ''            direct / no referrer
//   'example.org' one exact host
//   'group:<id>'  every host of a platform
//   'cat:<id>'    every host of a category

export type RefCategory = 'search' | 'social' | 'ai' | 'education' | 'other'

export const CATEGORY_LABEL: Record<RefCategory, string> = {
  search: 'Search engines',
  social: 'Social',
  ai: 'AI assistants',
  education: 'Education',
  other: 'Other sites',
}

/** Categories offered as a quick filter ("other" is the remainder). */
export const FILTER_CATEGORIES: RefCategory[] = ['search', 'social', 'ai', 'education']

type Rule = {
  /** platform id; null = keep each host as its own row, only set the category */
  id: string | null
  label: string
  category: RefCategory
  test: RegExp
}

// Order matters: the first match wins (gemini.google.com and classroom.google.com
// must come before the generic Google rule).
const RULES: Rule[] = [
  // AI assistants
  { id: 'chatgpt', label: 'ChatGPT', category: 'ai', test: /^(chatgpt\.com|chat\.openai\.com|openai\.com)$/ },
  { id: 'claude', label: 'Claude', category: 'ai', test: /^(.+\.)?claude\.ai$/ },
  { id: 'perplexity', label: 'Perplexity', category: 'ai', test: /(^|\.)perplexity\.ai$/ },
  { id: 'gemini', label: 'Gemini', category: 'ai', test: /^gemini\.google\.com$/ },
  { id: 'copilot', label: 'Copilot', category: 'ai', test: /^copilot\.microsoft\.com$/ },
  { id: 'meta-ai', label: 'Meta AI', category: 'ai', test: /^(.+\.)?meta\.ai$/ },

  // Education / LMS
  { id: 'google-classroom', label: 'Google Classroom', category: 'education', test: /^classroom\.google\./ },
  { id: 'canvas', label: 'Canvas (Instructure)', category: 'education', test: /(^|\.)instructure\.com$/ },
  { id: 'itslearning', label: 'itslearning', category: 'education', test: /(^|\.)itslearning\.com$/ },
  { id: null, label: '', category: 'education', test: /(^|\.)(ilias|moodle|schoology|blackboard|brightspace|d2l)[^.]*\./ },

  // Search engines
  { id: 'google', label: 'Google', category: 'search', test: /^(.+\.)?google\.[a-z.]+$|^com\.google\.android\.googlequicksearchbox$/ },
  { id: 'bing', label: 'Bing', category: 'search', test: /(^|\.)bing\.com$/ },
  { id: 'yahoo', label: 'Yahoo', category: 'search', test: /(^|\.)yahoo\.(com|co\.jp)$/ },
  { id: 'duckduckgo', label: 'DuckDuckGo', category: 'search', test: /(^|\.)duckduckgo\.com$/ },
  { id: 'yandex', label: 'Yandex', category: 'search', test: /^(.+\.)?yandex\.[a-z.]+$|^ya\.ru$/ },
  { id: 'ecosia', label: 'Ecosia', category: 'search', test: /(^|\.)ecosia\.org$/ },
  { id: 'brave', label: 'Brave Search', category: 'search', test: /(^|\.)search\.brave\.com$/ },
  { id: 'qwant', label: 'Qwant', category: 'search', test: /(^|\.)qwant\.com$/ },
  { id: 'kagi', label: 'Kagi', category: 'search', test: /(^|\.)kagi\.com$/ },
  { id: 'startpage', label: 'Startpage', category: 'search', test: /(^|\.)startpage\.com$/ },
  { id: 'lilo', label: 'Lilo', category: 'search', test: /(^|\.)lilo\.org$/ },
  { id: 'oceanhero', label: 'OceanHero', category: 'search', test: /(^|\.)oceanhero\.today$/ },
  { id: 'baidu', label: 'Baidu', category: 'search', test: /(^|\.)baidu\.com$/ },

  // Social
  { id: 'facebook', label: 'Facebook', category: 'social', test: /(^|\.)facebook\.com$|^fb\.(com|me)$/ },
  { id: 'instagram', label: 'Instagram', category: 'social', test: /(^|\.)instagram\.com$/ },
  { id: 'threads', label: 'Threads', category: 'social', test: /(^|\.)threads\.(com|net)$/ },
  { id: 'reddit', label: 'Reddit', category: 'social', test: /(^|\.)reddit\.com$|^com\.reddit\.|^redd\.it$/ },
  { id: 'twitter', label: 'Twitter / X', category: 'social', test: /(^|\.)twitter\.com$|^x\.com$|^t\.co$/ },
  { id: 'linkedin', label: 'LinkedIn', category: 'social', test: /(^|\.)linkedin\.com$|^lnkd\.in$/ },
  { id: 'bluesky', label: 'Bluesky', category: 'social', test: /^bsky\.app$/ },
  { id: 'hackernews', label: 'Hacker News', category: 'social', test: /^news\.ycombinator\.com$/ },
  { id: 'pinterest', label: 'Pinterest', category: 'social', test: /(^|\.)pinterest\.[a-z.]+$/ },
  { id: 'tiktok', label: 'TikTok', category: 'social', test: /(^|\.)tiktok\.com$/ },
  { id: 'youtube', label: 'YouTube', category: 'social', test: /(^|\.)youtube\.com$|^youtu\.be$/ },

  // Other platforms that fan out over several hosts
  { id: 'wikipedia', label: 'Wikipedia', category: 'other', test: /(^|\.)(wikipedia|wikimedia|wikidata)\.org$/ },
  { id: 'microsoft365', label: 'Microsoft 365 / Teams', category: 'other', test: /(^|\.)officeapps\.live\.com$|^teams\.public\.onecdn\.static\.microsoft$|(^|\.)teams\.microsoft\.com$/ },
]

export type RefGroup = {
  /** platform id, or the host itself when the host is not part of a known platform */
  id: string
  label: string
  category: RefCategory
  /** true when `id` names a platform (filter value 'group:<id>'), false for a lone host */
  isGroup: boolean
}

export function referrerGroup(host: string): RefGroup {
  if (host === '') return { id: '', label: 'Direct / none', category: 'other', isGroup: false }
  for (const r of RULES) {
    if (r.test.test(host)) {
      return r.id === null
        ? { id: host, label: host, category: r.category, isGroup: false }
        : { id: r.id, label: r.label, category: r.category, isGroup: true }
    }
  }
  return { id: host, label: host, category: 'other', isGroup: false }
}

// ── Referring-page capture ──────────────────────────────────────────────────
//
// Besides the host we keep the PATH of the referring page (never the query or
// fragment), but only where that is useful and harmless: a link on someone's
// blog, a Wikipedia article, a public forum thread. Never for search engines
// (the path is the search page), AI assistants (chat / share URLs), LMS and
// Microsoft 365 (course and document URLs), Facebook / Instagram (private
// posts), or webmail / docs / chat tools.
const PUBLIC_FORUM_GROUPS = new Set(['reddit', 'hackernews', 'bluesky', 'twitter', 'wikipedia'])
const NO_PATH_HOSTS = /(^|\.)(canva\.com|notion\.so|slack\.com|office\.com|outlook\.[a-z.]+|mail\.[a-z.]+|docs\.[a-z.]+|drive\.[a-z.]+|teams\.[a-z.]+)$/

export function shouldStoreReferrerPath(host: string): boolean {
  if (host === '' || NO_PATH_HOSTS.test(host)) return false
  const g = referrerGroup(host)
  if (g.isGroup) return PUBLIC_FORUM_GROUPS.has(g.id)
  return g.category === 'other'
}

/**
 * Path of a referring URL, or null: origin-only referrers ('/'), hosts we do
 * not store paths for, or anything unparsable. Query and fragment are dropped;
 * capped at 200 chars.
 */
export function extractReferrerPath(referer: string | null, host: string | null): string | null {
  if (!referer || !host || !shouldStoreReferrerPath(host)) return null
  try {
    const path = new URL(referer).pathname
    if (path === '' || path === '/') return null
    return path.slice(0, 200)
  } catch {
    return null
  }
}

/** The ?ref= value that selects this group (platform) or lone host. */
export function refFilterValue(g: RefGroup): string {
  return g.isGroup ? `group:${g.id}` : g.id
}

/** Does `host` belong to the selection `ref` (group:… / cat:… / exact host)? */
export function hostMatchesRef(ref: string, host: string): boolean {
  if (host === '') return ref === ''
  if (ref.startsWith('group:')) {
    const g = referrerGroup(host)
    return g.isGroup && g.id === ref.slice('group:'.length)
  }
  if (ref.startsWith('cat:')) return referrerGroup(host).category === ref.slice('cat:'.length)
  return host === ref
}

export const isMultiHostRef = (ref: string) => ref.startsWith('group:') || ref.startsWith('cat:')

// ── Aggregation ──────────────────────────────────────────────────────────────

export type HostRow = { key: string; visitors: number; pageviews: number }

export type GroupedRow = RefGroup & {
  /** ?ref= value that selects the whole row */
  filter: string
  visitors: number
  pageviews: number
  /** visitors in the previous period (null when there is no comparison) */
  prevVisitors: number | null
  hosts: (HostRow & { prevVisitors: number | null })[]
}

/**
 * Sums per-host rows into platform rows, sorted by visitors. Visitors are
 * summed across hosts: someone arriving the same day via l.facebook.com and
 * m.facebook.com counts twice (negligible, and the rollup can't dedupe it).
 */
export function groupReferrerRows(rows: HostRow[], prev: Record<string, number> | null): GroupedRow[] {
  const byId = new Map<string, GroupedRow>()
  for (const r of rows) {
    const g = referrerGroup(r.key)
    const filter = refFilterValue(g)
    const before = prev ? (prev[r.key] ?? 0) : null
    let row = byId.get(filter)
    if (!row) {
      row = { ...g, filter, visitors: 0, pageviews: 0, prevVisitors: prev ? 0 : null, hosts: [] }
      byId.set(filter, row)
    }
    row.visitors += r.visitors
    row.pageviews += r.pageviews
    if (before !== null && row.prevVisitors !== null) row.prevVisitors += before
    row.hosts.push({ ...r, prevVisitors: before })
  }
  const out = [...byId.values()]
  for (const row of out) row.hosts.sort((a, b) => b.visitors - a.visitors || a.key.localeCompare(b.key))
  return out.sort((a, b) => b.visitors - a.visitors || a.label.localeCompare(b.label))
}

export type CategoryTotal = { id: RefCategory; label: string; visitors: number }

export function categoryTotals(rows: HostRow[]): CategoryTotal[] {
  const sums = new Map<RefCategory, number>()
  for (const r of rows) {
    if (r.key === '') continue
    const c = referrerGroup(r.key).category
    sums.set(c, (sums.get(c) ?? 0) + r.visitors)
  }
  return FILTER_CATEGORIES.map(id => ({ id, label: CATEGORY_LABEL[id], visitors: sums.get(id) ?? 0 }))
}

/** Human label for any ?ref= value (host labels are handled by the caller). */
export function refSelectionLabel(ref: string): string | null {
  if (ref.startsWith('group:')) {
    const id = ref.slice('group:'.length)
    return RULES.find(r => r.id === id)?.label ?? id
  }
  if (ref.startsWith('cat:')) {
    const c = ref.slice('cat:'.length) as RefCategory
    return CATEGORY_LABEL[c] ?? c
  }
  return null
}
