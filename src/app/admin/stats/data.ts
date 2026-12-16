import { unstable_cache } from 'next/cache'
import { adminClient } from '@/lib/supabase'
import { withDbRetry } from '@/lib/db-retry'
import { hostMatchesRef, isMultiHostRef, shouldStoreReferrerPath } from '@/lib/referrer-groups'

// ── Filters ──────────────────────────────────────────────────────────────────
// Everything on /admin/stats that is range-scoped reads from the daily rollups
// (pageviews_daily, pageviews_daily_dim) — tiny tables, so a range switch never
// touches the raw pageviews table. Two exceptions, both cached 5 min per filter
// combination: the top-pages drill-down, and the "Last 24h" view, which needs
// hourly resolution the daily rollups don't have and reads ~3k raw rows
// (admin_hourly_traffic / admin_window_*; see 20261116170000).

export const RANGES = ['24h', '7', '30', '90', 'all'] as const
export type RangeKey = (typeof RANGES)[number]

export const RANGE_LABEL: Record<RangeKey, string> = {
  '24h': '24 hours',
  '7': '7 days',
  '30': '30 days',
  '90': '90 days',
  all: 'All time',
}

export type StatsFilters = {
  range: RangeKey
  /** referrer host; 'group:<platform>' / 'cat:<category>' = several hosts; '' = direct / no referrer; null = no filter */
  ref: string | null
  /** ISO country code; '' = unknown; null = no filter */
  country: string | null
}

type RawParams = Record<string, string | string[] | undefined>

function one(v: string | string[] | undefined): string | null {
  const s = Array.isArray(v) ? v[0] : v
  return s === undefined ? null : s
}

export function parseFilters(sp: RawParams): StatsFilters {
  const range = one(sp.range)
  const ref = one(sp.ref)
  const country = one(sp.country)
  return normalise({
    range: (RANGES as readonly string[]).includes(range ?? '') ? (range as RangeKey) : '30',
    // Hostnames (optionally group:/cat: + id) / ISO codes only — these go into an RPC parameter and the URL.
    ref: ref !== null && /^((group|cat):)?[a-z0-9.-]{0,100}$/i.test(ref) ? ref.toLowerCase() : null,
    country: country !== null && /^[A-Za-z]{0,2}$/.test(country) ? country.toUpperCase() : null,
  })
}

/** Referrer wins when both are in the URL (one dimension at a time). */
function normalise(f: StatsFilters): StatsFilters {
  return f.ref !== null && f.country !== null ? { ...f, country: null } : f
}

/** Builds a /admin/stats URL, dropping filters that are unset / default. */
export function statsHref(f: StatsFilters, patch: Partial<StatsFilters> = {}): string {
  const next = { ...f, ...patch }
  // The traffic rollup can scope to one dimension at a time: choosing a
  // referrer replaces a country filter and vice versa.
  if (patch.ref != null && patch.country === undefined) next.country = null
  if (patch.country != null && patch.ref === undefined) next.ref = null
  const q = new URLSearchParams()
  if (next.range !== '30') q.set('range', next.range)
  if (next.ref !== null) q.set('ref', next.ref)
  if (next.country !== null) q.set('country', next.country)
  const s = q.toString()
  return s ? `/admin/stats?${s}` : '/admin/stats'
}

// ── Types ────────────────────────────────────────────────────────────────────

export type DailyTrafficRow = { day: string; visitors: number; pageviews: number }
export type BreakdownRow = { key: string; visitors: number; pageviews: number }
export type TopPageRow = {
  /** 'content' = a book or author page; 'hub' = country / reason / site pages */
  kind: 'content' | 'hub'
  path: string
  pageviews: number
  label: string
  href: string
}

export type TrafficData = {
  /** 'hour' for the Last 24h view: series[].day is then an ISO hour (…THH:00:00.000Z). */
  granularity: 'day' | 'hour'
  from: string
  to: string
  series: DailyTrafficRow[]
  totals: { visitors: number; pageviews: number }
  /** null for "all time" (nothing to compare against) */
  prevTotals: { visitors: number; pageviews: number } | null
  countries: BreakdownRow[]
  referrers: BreakdownRow[]
  prevCountries: Record<string, number>
  prevReferrers: Record<string, number>
}

// ── Date helpers (UTC days, same convention as the rollups) ─────────────────

const DAY_MS = 86_400_000
const iso = (d: Date) => d.toISOString().slice(0, 10)

function addDays(day: string, n: number): string {
  return iso(new Date(new Date(`${day}T00:00:00Z`).getTime() + n * DAY_MS))
}

function eachDay(from: string, to: string): string[] {
  const out: string[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d)
  return out
}

// ── Traffic (chart, KPIs, country / referrer breakdowns) ────────────────────

// Site-wide days come from pageviews_daily; a single referrer / country comes
// from the same-shaped rows in pageviews_daily_dim (one filter dimension at a
// time — the rollup has no referrer × country cross-section).
async function dailyRows(
  from: string,
  to: string,
  scope: { dim: 'country' | 'referrer'; keys: string[] } | null,
): Promise<Map<string, DailyTrafficRow>> {
  const sb = adminClient()
  // A scope sums one or more rollup keys (one host, or all hosts of a platform)
  // in SQL; unscoped reads the site-wide daily table.
  const { data, error } = await withDbRetry(
    () => (scope
      ? sb.rpc('admin_dim_daily', { p_dim: scope.dim, p_keys: scope.keys, p_from: from, p_to: to })
      : sb.from('pageviews_daily').select('day, visitors, pageviews')
        .gte('day', from)
        .lte('day', to)
        .order('day', { ascending: true })
        .limit(1000)),
    'daily traffic',
  )
  if (error) throw new Error(`daily traffic: ${error.message}`)
  return new Map(((data ?? []) as { day: string; visitors: number | string; pageviews: number | string }[]).map(r => [
    r.day,
    { day: r.day, visitors: Number(r.visitors), pageviews: Number(r.pageviews) },
  ]))
}

/** Hosts (from the period's referrer lists) that a group:/cat:/host filter selects. */
function resolveRefHosts(ref: string, ...lists: BreakdownRow[][]): string[] {
  const hosts = new Set<string>()
  for (const l of lists) for (const r of l) if (hostMatchesRef(ref, r.key)) hosts.add(r.key)
  return [...hosts]
}

async function dimTotals(dim: 'country' | 'referrer', from: string, to: string, limit: number): Promise<BreakdownRow[]> {
  const { data, error } = await withDbRetry(
    () => adminClient().rpc('admin_dim_totals', { p_dim: dim, p_from: from, p_to: to, p_limit: limit }),
    `admin_dim_totals(${dim})`,
  )
  if (error) throw new Error(`admin_dim_totals(${dim}): ${error.message}`)
  return ((data ?? []) as { key: string; visitors: number | string; pageviews: number | string }[]).map(r => ({
    key: r.key ?? '',
    visitors: Number(r.visitors),
    pageviews: Number(r.pageviews),
  }))
}

const HOUR_MS = 3_600_000
const hourStart = (d: Date) => new Date(Math.floor(d.getTime() / HOUR_MS) * HOUR_MS)

// The 24 hour buckets ending with the current (partial) hour, and the 24 before.
function windows(now: Date) {
  const end = new Date(hourStart(now).getTime() + HOUR_MS)
  const from = new Date(end.getTime() - 24 * HOUR_MS)
  const prevFrom = new Date(from.getTime() - 24 * HOUR_MS)
  return { from, end, prevFrom }
}

async function rpcRows<T>(name: string, args: Record<string, unknown>): Promise<T[]> {
  const { data, error } = await withDbRetry(() => adminClient().rpc(name, args), name)
  if (error) throw new Error(`${name}: ${error.message}`)
  return (data ?? []) as T[]
}

type Breakdowns = Pick<TrafficData, 'countries' | 'referrers' | 'prevCountries' | 'prevReferrers'>

/**
 * With a filter selected, the country / referrer lists describe THAT selection
 * (Social -> its platforms, and the countries those visitors are in). The
 * referrer list is just the matching hosts; the country list needs the raw
 * table (no rollup cross-section). Trend arrows are dropped: the previous
 * period would need raw rows older than the 90-day retention for long ranges.
 */
async function scopeBreakdowns(
  f: StatsFilters,
  win: { from: string; to: string; perDay: boolean },
  base: Breakdowns,
  hostLists: BreakdownRow[][],
): Promise<Breakdowns> {
  if (f.ref === null && f.country === null) return base
  const args = { p_from: win.from, p_to: win.to, p_per_day: win.perDay, p_limit: 500 }
  const toRows = (rows: { key: string; visitors: number | string; pageviews: number | string }[]): BreakdownRow[] =>
    rows.map(r => ({ key: r.key ?? '', visitors: Number(r.visitors), pageviews: Number(r.pageviews) }))
  if (f.ref !== null) {
    const ref = f.ref
    const refArgs = isMultiHostRef(ref)
      ? { p_referrer: null, p_referrers: resolveRefHosts(ref, ...hostLists) }
      : { p_referrer: ref }
    const countries = toRows(await rpcRows('admin_scoped_dim', { p_dim: 'country', ...args, ...refArgs }))
    return {
      countries,
      referrers: base.referrers.filter(r => hostMatchesRef(ref, r.key)),
      prevCountries: {},
      prevReferrers: {},
    }
  }
  const country = f.country as string
  const referrers = toRows(await rpcRows('admin_scoped_dim', { p_dim: 'referrer', ...args, p_country: country }))
  return {
    countries: base.countries.filter(r => r.key === country),
    referrers,
    prevCountries: {},
    prevReferrers: {},
  }
}

async function fetchTraffic24h(f: StatsFilters, now: Date): Promise<TrafficData> {
  const { from, end, prevFrom } = windows(now)
  const win = (a: Date, b: Date) => ({ p_from: a.toISOString(), p_to: b.toISOString() })
  type Num = number | string
  type Dim = { key: string; visitors: Num; pageviews: Num }
  const dim = (r: Dim): BreakdownRow => ({ key: r.key ?? '', visitors: Number(r.visitors), pageviews: Number(r.pageviews) })

  // Referrer lists first (all hosts, so platforms can be summed): a group/cat
  // filter is resolved to the hosts seen in either window.
  const [countries, referrers, prevCountries, prevReferrers] = await Promise.all([
    rpcRows<Dim>('admin_window_dim', { p_dim: 'country', ...win(from, end), p_limit: 50 }),
    rpcRows<Dim>('admin_window_dim', { p_dim: 'referrer', ...win(from, end), p_limit: 500 }),
    rpcRows<Dim>('admin_window_dim', { p_dim: 'country', ...win(prevFrom, from), p_limit: 500 }),
    rpcRows<Dim>('admin_window_dim', { p_dim: 'referrer', ...win(prevFrom, from), p_limit: 500 }),
  ])
  const filt = f.ref !== null && isMultiHostRef(f.ref)
    ? { p_referrer: null, p_referrers: resolveRefHosts(f.ref, referrers.map(dim), prevReferrers.map(dim)), p_country: f.country }
    : { p_referrer: f.ref, p_country: f.country }
  const [hourly, totals, prevTotals] = await Promise.all([
    rpcRows<{ hour: string; visitors: Num; pageviews: Num }>('admin_hourly_traffic', { ...win(from, end), ...filt }),
    rpcRows<{ visitors: Num; pageviews: Num }>('admin_window_totals', { ...win(from, end), ...filt }),
    rpcRows<{ visitors: Num; pageviews: Num }>('admin_window_totals', { ...win(prevFrom, from), ...filt }),
  ])

  const byHour = new Map(hourly.map(r => [new Date(r.hour).toISOString(), r]))
  const series: DailyTrafficRow[] = []
  for (let t = from.getTime(); t < end.getTime(); t += HOUR_MS) {
    const key = new Date(t).toISOString()
    const r = byHour.get(key)
    series.push({ day: key, visitors: Number(r?.visitors ?? 0), pageviews: Number(r?.pageviews ?? 0) })
  }
  const tot = (r: { visitors: Num; pageviews: Num } | undefined) => ({
    visitors: Number(r?.visitors ?? 0),
    pageviews: Number(r?.pageviews ?? 0),
  })

  const lists = await scopeBreakdowns(
    f,
    { from: from.toISOString(), to: end.toISOString(), perDay: false },
    {
      countries: countries.map(dim),
      referrers: referrers.map(dim),
      prevCountries: Object.fromEntries(prevCountries.map(r => [r.key ?? '', Number(r.visitors)])),
      prevReferrers: Object.fromEntries(prevReferrers.map(r => [r.key ?? '', Number(r.visitors)])),
    },
    [referrers.map(dim), prevReferrers.map(dim)],
  )
  return {
    granularity: 'hour',
    from: from.toISOString().slice(0, 16).replace('T', ' '),
    to: 'now',
    series,
    totals: tot(totals[0]),
    prevTotals: tot(prevTotals[0]),
    ...lists,
  }
}

async function fetchTraffic(range: RangeKey, today: string, f: StatsFilters): Promise<TrafficData> {
  if (range === '24h') return fetchTraffic24h(f, new Date())
  let from: string
  if (range === 'all') {
    const { data } = await adminClient()
      .from('pageviews_daily').select('day').order('day', { ascending: true }).limit(1)
    from = (data?.[0]?.day as string | undefined) ?? today
  } else {
    from = addDays(today, -(Number(range) - 1))
  }
  const days = eachDay(from, today)
  const prevTo = addDays(from, -1)
  const prevFrom = range === 'all' ? null : addDays(from, -days.length)

  // All referrer hosts (not just the top 50) so platforms can be summed and a
  // group/cat filter can be resolved to its hosts.
  const [countries, referrers, prevCountries, prevReferrers] = await Promise.all([
    dimTotals('country', from, today, 50),
    dimTotals('referrer', from, today, 500),
    prevFrom ? dimTotals('country', prevFrom, prevTo, 500) : Promise.resolve([] as BreakdownRow[]),
    prevFrom ? dimTotals('referrer', prevFrom, prevTo, 500) : Promise.resolve([] as BreakdownRow[]),
  ])
  const scope = f.ref !== null
    ? { dim: 'referrer' as const, keys: isMultiHostRef(f.ref) ? resolveRefHosts(f.ref, referrers, prevReferrers) : [f.ref] }
    : f.country !== null ? { dim: 'country' as const, keys: [f.country] }
    : null
  const [cur, prev] = await Promise.all([
    dailyRows(from, today, scope),
    prevFrom ? dailyRows(prevFrom, prevTo, scope) : Promise.resolve(new Map<string, DailyTrafficRow>()),
  ])

  // Days without a rollup row had no tracked traffic: fill with zeros so the
  // x-axis stays linear.
  const series = days.map(day => cur.get(day) ?? { day, visitors: 0, pageviews: 0 })
  const sum = (rows: Iterable<DailyTrafficRow>) => {
    let visitors = 0
    let pageviews = 0
    for (const r of rows) { visitors += r.visitors; pageviews += r.pageviews }
    return { visitors, pageviews }
  }

  // Raw pageviews are pruned at 90 days, so "all time" selections read the last 90.
  const rawFrom = range === 'all' && from < addDays(today, -89) ? addDays(today, -89) : from
  const lists = await scopeBreakdowns(
    f,
    { from: `${rawFrom}T00:00:00Z`, to: `${addDays(today, 1)}T00:00:00Z`, perDay: true },
    {
      countries,
      referrers,
      prevCountries: Object.fromEntries(prevCountries.map(r => [r.key, r.visitors])),
      prevReferrers: Object.fromEntries(prevReferrers.map(r => [r.key, r.visitors])),
    },
    [referrers, prevReferrers],
  )
  return {
    granularity: 'day',
    from,
    to: today,
    series,
    totals: sum(series),
    prevTotals: prevFrom ? sum(prev.values()) : null,
    ...lists,
  }
}

// 5-minute cache per range; `today` is part of the key so a new UTC day never
// serves yesterday's frame. The owner re-checking the page costs no queries.
export const getTraffic = (f: StatsFilters) => {
  const now = iso(new Date())
  // Last 24h: the frame moves every hour, so the hour is part of the key.
  const frame = f.range === '24h' ? new Date().toISOString().slice(0, 13) : now
  return unstable_cache(
    () => fetchTraffic(f.range, now, f),
    ['admin-traffic-v3', f.range, f.ref ?? '∅', f.country ?? '∅', frame],
    { revalidate: 300 },
  )()
}

// ── Top pages (raw table, filtered by referrer / country) ───────────────────

type RawTopPage = { entity_type: string; entity_id: number | string; path: string; pageviews: number | string }

async function fetchTopPages(f: StatsFilters, today: string): Promise<TopPageRow[]> {
  // The raw table is pruned at 90 days, so "all time" is the last 90 days here.
  let pFrom: string
  let pTo: string
  if (f.range === '24h') {
    const { from, end } = windows(new Date())
    pFrom = from.toISOString()
    pTo = end.toISOString()
  } else {
    const days = f.range === 'all' ? 90 : Number(f.range)
    pFrom = `${addDays(today, -(days - 1))}T00:00:00Z`
    pTo = `${addDays(today, 1)}T00:00:00Z`
  }
  const sb = adminClient()
  let refArgs: { p_referrer: string | null; p_referrers?: string[] } = { p_referrer: f.ref }
  if (f.ref !== null && isMultiHostRef(f.ref)) {
    // Resolve the platform / category to the hosts seen in this window (cheap rollup read).
    const hostRows = f.range === '24h'
      ? (await rpcRows<{ key: string; visitors: number | string; pageviews: number | string }>(
          'admin_window_dim', { p_dim: 'referrer', p_from: pFrom, p_to: pTo, p_limit: 500 },
        )).map(r => ({ key: r.key ?? '', visitors: Number(r.visitors), pageviews: Number(r.pageviews) }))
      : await dimTotals('referrer', pFrom.slice(0, 10), today, 500)
    refArgs = { p_referrer: null, p_referrers: resolveRefHosts(f.ref, hostRows) }
  }
  const { data, error } = await withDbRetry(
    () => sb.rpc('admin_top_pages', {
      p_from: pFrom,
      p_to: pTo,
      ...refArgs,
      p_country: f.country,
      p_limit: 100,
    }),
    'admin_top_pages',
  )
  if (error) throw new Error(`admin_top_pages: ${error.message}`)
  const rows = (data ?? []) as RawTopPage[]

  const bookIds = rows.filter(r => r.entity_type === 'book').map(r => Number(r.entity_id))
  const authorIds = rows.filter(r => r.entity_type === 'author').map(r => Number(r.entity_id))
  // Hub pages are keyed by path (/countries/us, /reasons/political), so their
  // names come from the code / slug in the path.
  const countryCodes = rows.filter(r => r.entity_type === 'country').map(r => r.path.split('/')[2]?.toUpperCase()).filter(Boolean) as string[]
  const reasonSlugs = rows.filter(r => r.entity_type === 'reason').map(r => r.path.split('/')[2]).filter(Boolean) as string[]
  const [books, authors, countries, reasons] = await Promise.all([
    bookIds.length ? sb.from('books').select('id, title, slug').in('id', bookIds) : Promise.resolve({ data: [] }),
    authorIds.length ? sb.from('authors').select('id, display_name, slug').in('id', authorIds) : Promise.resolve({ data: [] }),
    countryCodes.length ? sb.from('countries').select('code, name_en').in('code', countryCodes) : Promise.resolve({ data: [] }),
    reasonSlugs.length ? sb.from('reasons').select('slug, label_en').in('slug', reasonSlugs) : Promise.resolve({ data: [] }),
  ])
  const bookMap = new Map((books.data ?? []).map(b => [Number(b.id), b]))
  const authorMap = new Map((authors.data ?? []).map(a => [Number(a.id), a]))
  const countryMap = new Map((countries.data ?? []).map(c => [String(c.code).toUpperCase(), String(c.name_en)]))
  const reasonMap = new Map((reasons.data ?? []).map(r => [String(r.slug), String(r.label_en)]))

  return rows.map(r => {
    const id = Number(r.entity_id)
    if (r.entity_type === 'book') {
      const b = bookMap.get(id)
      if (b?.slug) return { kind: 'content', path: r.path, pageviews: Number(r.pageviews), label: b.title, href: `/books/${b.slug}` }
    }
    if (r.entity_type === 'author') {
      const a = authorMap.get(id)
      if (a?.slug) return { kind: 'content', path: r.path, pageviews: Number(r.pageviews), label: a.display_name, href: `/authors/${a.slug}` }
    }
    return { kind: 'hub', path: r.path, pageviews: Number(r.pageviews), label: pageLabel(r, countryMap, reasonMap), href: r.path }
  })
}

const STATIC_PAGE_LABELS: Record<string, string> = {
  '/': 'Homepage',
  '/search': 'Search',
  '/news': 'News',
  '/discover': 'Discover',
  '/about': 'About',
  '/stats': 'Statistics',
}

const titleCase = (slug: string) => slug.replace(/-/g, ' ').replace(/^\w/, c => c.toUpperCase())

// A readable name for non-book/author pages, so the list doesn't mix titles
// with raw paths. Falls back to the path itself for anything unrecognised.
function pageLabel(r: RawTopPage, countries: Map<string, string>, reasons: Map<string, string>): string {
  const [, section, rest] = r.path.split('/')
  if (r.entity_type === 'country' && rest) {
    const name = countries.get(rest.toUpperCase())
    if (name) return `Banned in ${name}`
  }
  if (r.entity_type === 'reason' && rest) {
    const label = reasons.get(rest)
    if (label) return `Banned for: ${label}`
  }
  if (STATIC_PAGE_LABELS[r.path]) return STATIC_PAGE_LABELS[r.path]
  if (section === 'banned-books' && /^\d{3,4}$/.test(rest ?? '')) return `Banned in ${rest}`
  if (section === 'essays' && rest) return `Essay: ${titleCase(rest)}`
  return r.path
}

export const getTopPages = (f: StatsFilters) => {
  const today = iso(new Date())
  const frame = f.range === '24h' ? new Date().toISOString().slice(0, 13) : today
  return unstable_cache(
    () => fetchTopPages(f, today),
    ['admin-top-pages-v4', f.range, f.ref ?? '∅', f.country ?? '∅', frame],
    { revalidate: 300 },
  )()
}

// ── Referring pages (raw table; only hosts whose path we store) ─────────────

export type ReferringPageRow = { host: string; path: string; pageviews: number }
export type ReferringPages = {
  rows: ReferringPageRow[]
  /** pageviews from the eligible hosts that carried a path / did not */
  withPath: number
  withoutPath: number
}

async function fetchReferringPages(f: StatsFilters, today: string, hosts: string[]): Promise<ReferringPages> {
  if (hosts.length === 0) return { rows: [], withPath: 0, withoutPath: 0 }
  let pFrom: string
  let pTo: string
  if (f.range === '24h') {
    const { from, end } = windows(new Date())
    pFrom = from.toISOString()
    pTo = end.toISOString()
  } else {
    const days = f.range === 'all' ? 90 : Number(f.range)
    pFrom = `${addDays(today, -(days - 1))}T00:00:00Z`
    pTo = `${addDays(today, 1)}T00:00:00Z`
  }
  const data = await rpcRows<{ referrer_host: string; referrer_path: string | null; pageviews: number | string }>(
    'admin_referrer_pages', { p_from: pFrom, p_to: pTo, p_hosts: hosts, p_limit: 100 },
  )
  const out: ReferringPages = { rows: [], withPath: 0, withoutPath: 0 }
  for (const r of data) {
    const n = Number(r.pageviews)
    if (r.referrer_path === null) out.withoutPath += n
    else {
      out.withPath += n
      out.rows.push({ host: r.referrer_host, path: r.referrer_path, pageviews: n })
    }
  }
  return out
}

/** Referring pages for the current referrer filter (all eligible hosts when none is set). */
export const getReferringPages = (f: StatsFilters, referrers: BreakdownRow[]) => {
  const hosts = referrers
    .map(r => r.key)
    .filter(h => shouldStoreReferrerPath(h) && (f.ref === null || hostMatchesRef(f.ref, h)))
  const today = iso(new Date())
  const frame = f.range === '24h' ? new Date().toISOString().slice(0, 13) : today
  return unstable_cache(
    () => fetchReferringPages(f, today, hosts),
    ['admin-referring-pages', f.range, f.ref ?? '∅', frame],
    { revalidate: 300 },
  )()
}
