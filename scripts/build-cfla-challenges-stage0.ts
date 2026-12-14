/**
 * Canada 2006–2023 — CFLA-FCAB Intellectual Freedom Challenges Survey (annual title lists) — Stap 0 builder.
 *
 * Source: https://cfla-fcab.ca/en/programs/intellectual-freedom-challenges-survey/ — one report/title-list per survey year,
 * published by the Canadian Federation of Library Associations (formerly CLA). No licence stated; facts only (title, author, year,
 * complaint type), always cited. Text extracted from the published PDF/DOC files into data/source-research/cfla-text/<year>.txt
 * (2018–19 is one combined file → year 2019; 2013/2014 are full reports that contain the database).
 *
 * These are CHALLENGES (complaints reported by libraries), not bans: action_type=challenged, scope=public_library, no institution
 * (the lists are anonymous), status historical. One row per unique book across all years (year = first year reported; all years
 * in the ban text), because a ban is one row per book per country.
 *
 * Parse: layouts differ per year (lists, tables, Word tables, running text) → LLM extraction per chunk (cached); only books and
 * graphic novels are kept (DVDs, magazines, policies, services, programmes, "all works of X" rows are dropped). Guard: the
 * extracted title must be recognisable in its chunk.
 *
 * Output: data/canada-cfla-challenges-<date>.json (seed for scripts/_import_bbw_quickwins_2026_11_03.ts --seed=…)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import OpenAI from 'openai'
import { OPENAI_STRONG, OPENAI_NO_REASONING } from '../src/lib/llm-models'

const DIR = 'data/source-research/cfla-text'
const CACHE = 'data/source-research/cfla-llm-cache.json'
const SOURCE_URL = 'https://cfla-fcab.ca/en/programs/intellectual-freedom-challenges-survey/'
const SOURCE_NAME = 'CFLA-FCAB Intellectual Freedom Challenges Survey — annual reports and title lists 2006–2023 (Canadian Federation of Library Associations)'
const YEARS = [2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2019, 2020, 2021, 2022, 2023]
const CHUNK = 9000
const REASONS = ['lgbtq', 'political', 'religious', 'sexual', 'violence', 'racial', 'drugs', 'other', 'obscenity', 'language', 'moral']
const today = new Date().toISOString().slice(0, 10)

interface Item { title: string; author: string | null; material: string; reason: string; province: string | null; generic: boolean }
const cache: Record<string, Item[]> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}
const openai = new OpenAI()
const SYSTEM = `You extract challenged LIBRARY MATERIALS from text of an annual Canadian library "challenges survey" report (various layouts: plain lists "Title, by Author", "Title:/Creator:/Problem:" blocks, tables whose cells may be on separate lines, running prose, Word tables flattened to text). Text may start or end mid-entry; ignore a cut-off first/last entry you cannot read fully.
Respond with JSON: {"items":[{"title","author","material","reason","province","generic"}]} — one item per challenged item.
- title: the work's title only (no "by", no year/publisher/city/series note). author: "First Last; First Last" as printed, or null.
- material: one of "book","graphic_novel","dvd","magazine","policy","service","program","other". Textbooks and picture books are "book". Comics/BD/manga are "graphic_novel".
- reason: the best single slug from ${REASONS.join(', ')} (lgbtq = LGBTQ+/gender content; sexual = sexual content/age-inappropriate sexuality; racial = racism/stereotypes; violence; drugs; language = profanity; religious; political; moral/obscenity as fitting; other).
- province: 2-letter code if shown else null.
- generic=true if the entry is NOT one specific work (e.g. "All books by X", "13 titles on the Israeli-Palestinian conflict", "Entire collection of …").
Include items of ALL material types so they can be filtered; do not invent items that are not in the text. Never include section headings, summaries or statistics.`

function chunks(text: string): string[] {
  const out: string[] = []
  let cur = ''
  for (const l of text.split('\n')) {
    if (cur.length + l.length > CHUNK && cur) { out.push(cur); cur = '' }
    cur += l + '\n'
  }
  if (cur.trim()) out.push(cur)
  return out
}
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const inChunk = (title: string, text: string) => {
  const toks = norm(title).split(' ').filter((t) => t.length > 3 && !/\d/.test(t))
  if (!toks.length) return true
  const hay = norm(text)
  return toks.filter((t) => hay.includes(t.slice(0, Math.max(4, t.length - 2)))).length / toks.length >= 0.6
}
const surname = (a: string | null) => norm((a ?? '').split(/[;,]| and | et /)[0]).split(' ').filter(Boolean).slice(-1)[0] ?? ''

async function extract(year: number, idx: number, text: string): Promise<Item[]> {
  const key = `${year}:${idx}`
  if (cache[key]) return cache[key]
  for (let a = 0; a < 2; a++) {
    try {
      const res = await openai.chat.completions.create({
        ...OPENAI_NO_REASONING, model: OPENAI_STRONG, temperature: 0, response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: `Survey year ${year}. Return JSON.\n\n${text}` }],
      })
      const items = (JSON.parse(res.choices[0]?.message?.content ?? '{}').items ?? []) as Item[]
      cache[key] = items
      writeFileSync(CACHE, JSON.stringify(cache))
      return items
    } catch (e) { if (a === 1) throw e }
  }
  return []
}

async function main() {
  const perYear: Record<number, number> = {}
  const books = new Map<string, { title: string; author: string | null; years: Set<number>; reasons: Record<string, number>; provinces: Set<string>; first: number }>()
  const dropped: Record<string, number> = {}
  for (const y of YEARS) {
    const text = readFileSync(`${DIR}/${y}.txt`, 'utf8')
    const cs = chunks(text)
    let n = 0
    for (let i = 0; i < cs.length; i++) {
      for (const it of await extract(y, i, cs[i])) {
        const mat = (it.material ?? '').toLowerCase()
        if (!it.title || (mat !== 'book' && mat !== 'graphic_novel')) { dropped[mat || 'untitled'] = (dropped[mat || 'untitled'] ?? 0) + 1; continue }
        if (it.generic) { dropped.generic = (dropped.generic ?? 0) + 1; continue }
        if (!inChunk(it.title, cs[i])) { dropped.not_in_source = (dropped.not_in_source ?? 0) + 1; continue }
        const title = it.title.replace(/\s+/g, ' ').trim()
        const k = norm(title) + '|' + surname(it.author)
        const b = books.get(k) ?? { title, author: it.author, years: new Set<number>(), reasons: {}, provinces: new Set<string>(), first: y }
        b.years.add(y); b.first = Math.min(b.first, y)
        const r = REASONS.includes(it.reason) ? it.reason : 'other'
        b.reasons[r] = (b.reasons[r] ?? 0) + 1
        if (it.province) b.provinces.add(it.province)
        if (!b.author && it.author) b.author = it.author
        books.set(k, b); n++
      }
    }
    perYear[y] = n
    console.log(`${y}: ${cs.length} chunks → ${n} book mentions`)
  }
  const rows = [...books.values()].sort((a, b) => a.first - b.first || a.title.localeCompare(b.title)).map((b, i) => {
    const reason = Object.entries(b.reasons).sort((x, y) => y[1] - x[1])[0][0]
    const yrs = [...b.years].sort().join(', ')
    const authors = (b.author ?? '').split(/;|\band\b|\bet\b/).map((s) => s.trim()).filter(Boolean)
    return {
      key: `CA-CFLA-${i + 1}`, country_code: 'CA', year: b.first, scope_slug: 'public_library', action_type: 'challenged', ban_status: 'historical',
      reason_slug: reason, title: b.title, title_native: null, title_english_meaningful: null,
      authors: authors.length ? authors.map((display_name) => ({ display_name })) : [{ display_name: 'Anonymous' }],
      author_check: authors.length > 0,
      description_ban: `Reported as challenged in Canadian public libraries (a complaint asking for the title to be removed or restricted) in the CFLA-FCAB Intellectual Freedom Challenges Survey, survey year${b.years.size > 1 ? 's' : ''} ${yrs}. The survey lists are anonymous: they do not name the library, and a challenge does not mean the title was removed.`,
      source_url: SOURCE_URL, source_name: SOURCE_NAME, source_type: 'ngo', region: b.provinces.size === 1 ? [...b.provinces][0] : null, institution: null,
      _raw: { years: [...b.years].sort(), provinces: [...b.provinces] },
    }
  })
  const file = `data/canada-cfla-challenges-${today}.json`
  writeFileSync(file, JSON.stringify({ built: today, source: SOURCE_NAME, mentions_per_year: perYear, dropped, rows }, null, 1))
  console.log(`wrote ${file}: ${rows.length} unique books; dropped`, dropped)
}
main().catch((e) => { console.error(e); process.exit(1) })
