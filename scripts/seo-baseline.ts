/**
 * SEO baseline / re-measurement: Search Console totals per page group plus our own
 * pages-per-visit rollup over one window. Read-only. Writes data/gsc/ (gitignored).
 *
 *   pnpm tsx --env-file=.env.local scripts/seo-baseline.ts --start=2026-11-27 --end=2026-12-24
 */
import { promises as fs } from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { google } from 'googleapis'
import { adminClient } from '../src/lib/supabase'

const SITE = 'sc-domain:banned-books.org'
const arg = (n: string) => process.argv.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3)
const start = arg('start'), end = arg('end')
const REWRITTEN = ['mein-kampf', 'lady-chatterleys-lover', 'heartstopper', 'all-quiet-on-the-western-front', 'tropic-of-cancer', 'nineteen-minutes', 'the-picture-of-dorian-gray', 'fanny-hill']

type Row = { keys?: string[] | null; clicks?: number | null; impressions?: number | null; position?: number | null }

async function main() {
  if (!start || !end) throw new Error('--start=YYYY-MM-DD --end=YYYY-MM-DD')
  const gcp = path.join(os.homedir(), '.gcp')
  const keys = JSON.parse(await fs.readFile(path.join(gcp, 'banned-books-gsc-oauth.json'), 'utf8'))
  const k = keys.installed ?? keys.web
  const auth = new google.auth.OAuth2(k.client_id, k.client_secret, k.redirect_uris[0])
  auth.setCredentials(JSON.parse(await fs.readFile(path.join(gcp, 'banned-books-gsc-token.json'), 'utf8')))
  const gsc = google.searchconsole({ version: 'v1', auth })
  const query = async (dimensions: string[]) => {
    const rows: Row[] = []
    for (let startRow = 0; ; startRow += 25000) {
      const r = await gsc.searchanalytics.query({ siteUrl: SITE, requestBody: { startDate: start, endDate: end, dimensions, rowLimit: 25000, startRow } })
      rows.push(...(r.data.rows ?? []))
      if ((r.data.rows?.length ?? 0) < 25000) return rows
    }
  }
  const sum = (rows: Row[]) => {
    const clicks = rows.reduce((s, r) => s + (r.clicks ?? 0), 0)
    const impressions = rows.reduce((s, r) => s + (r.impressions ?? 0), 0)
    const position = impressions ? rows.reduce((s, r) => s + (r.position ?? 0) * (r.impressions ?? 0), 0) / impressions : 0
    return { pages: rows.length, clicks, impressions, ctrPct: impressions ? +(100 * clicks / impressions).toFixed(2) : 0, position: +position.toFixed(1) }
  }
  const site = sum(await query([]))
  const pages = await query(['page'])
  const p = (r: Row) => new URL(r.keys![0]).pathname
  const groups = {
    'all pages with an impression': sum(pages),
    'book pages': sum(pages.filter(r => p(r).startsWith('/books/'))),
    '8 rewritten books': sum(pages.filter(r => REWRITTEN.includes(p(r).replace('/books/', '')))),
    'country pages': sum(pages.filter(r => p(r).startsWith('/countries/'))),
    'reason pages': sum(pages.filter(r => p(r).startsWith('/reasons/'))),
  }
  const perBook = Object.fromEntries(REWRITTEN.map(s => [s, sum(pages.filter(r => p(r) === `/books/${s}`))]))
  const { data, error } = await adminClient().from('pageviews_daily').select('day,visitors,pageviews').gte('day', start).lte('day', end).order('day')
  if (error) throw error
  const visits = data!.reduce((s, d) => s + d.visitors, 0), views = data!.reduce((s, d) => s + d.pageviews, 0)
  const own = { days: data!.length, visitorDays: visits, pageviews: views, pagesPerVisit: visits ? +(views / visits).toFixed(2) : 0 }
  const key = process.env.BING_WEBMASTER_API_KEY
  if (!key) throw new Error('BING_WEBMASTER_API_KEY missing')
  const res = await fetch(`https://ssl.bing.com/webmaster/api.svc/json/GetRankAndTrafficStats?siteUrl=${encodeURIComponent('https://banned-books.org/')}&apikey=${key}`)
  if (!res.ok) throw new Error(`Bing API ${res.status}`)
  const days = ((await res.json()).d as { Date: string; Clicks: number; Impressions: number }[])
    .map(d => ({ ...d, day: new Date(Number(d.Date.match(/\d+/)![0])).toISOString().slice(0, 10) }))
    .filter(d => d.day >= start && d.day <= end)
  const bing = { days: days.length, clicks: days.reduce((s, d) => s + d.Clicks, 0), impressions: days.reduce((s, d) => s + d.Impressions, 0) }
  const out = { measuredAt: new Date().toISOString(), start, end, searchConsoleSite: site, groups, perBook, ownTraffic: own, bing }
  const file = `data/gsc/seo-baseline-${start}_${end}.json`
  await fs.writeFile(file, JSON.stringify(out, null, 2))
  console.log(JSON.stringify(out, null, 1), '\n->', file)
}
main().catch(e => { console.error(e.message ?? e); process.exit(1) })
