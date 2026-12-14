/**
 * South Africa — Jacobsens' "Index of Objectionable Literature (Customs Act No. 55 of 1955)" — Stap 0 builder.
 *
 * Source: Rhodes University Cory Library scan (item 14918, PDF https://digitalarchives.ru.ac.za/files/original/dda8501568f15bd71770dff1ff1c707c90324ffa.pdf,
 * 352 pp., OCR layer). A commercial looseleaf compilation of the Customs & Excise / Publications Board lists published in the Government
 * Gazette, c. 1956–1970. We reuse FACTS only (title, author, the fact of an import prohibition). Raw text: pdftotext -layout → data/source-research/jacobsen-raw/jac.txt (gitignored).
 *
 * Layout: "LISTNO  Title ...   Author." per line (3+ space column gap), multi-line titles indented. The "List No." is the serial number of the Gazette
 * list that prohibited the title. The index gives NO ban date and NO reason. Year is therefore INFERRED from the list number:
 *   - two hard anchors from Jacobsens' own cover letters: List 516 = 6 Dec 1967, List 619 = 1 Dec 1969;
 *   - every dated periodical entry gives a lower bound; per list number we take the median of the latest year mentioned, then fit a monotone
 *     (isotonic) curve through those medians + the anchors, and interpolate linearly between list numbers.
 * Plain lists 110–515 have no dated anchors (interpolated, ±2 yr) → review. Lettered series (A./B./C.), lists < 14 and > 700 are not on that curve → review without a year. Rows carry _raw.year_basis = 'inferred_from_list_no'.
 * Periodicals/pamphlets/blanket author entries are dropped (books only). reason is 'other' (the index states none).
 *
 * Output: data/south-africa-jacobsen-<date>.json — seed for scripts/_import_bbw_quickwins_2026_11_03.ts
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import OpenAI from 'openai'
import { OPENAI_STRONG, OPENAI_NO_REASONING } from '../src/lib/llm-models'

const TXT = 'data/source-research/jacobsen-raw/jac.txt'
const CACHE = 'data/source-research/jacobsen-llm-cache.json'
const SOURCE_URL = 'https://digitalarchives.ru.ac.za/s/cory/item/14918'
const SOURCE_NAME = "Jacobsens' Index of Objectionable Literature (Customs Act No. 55 of 1955), Cory Library, Rhodes University"
const CHUNK = 40
const today = new Date().toISOString().slice(0, 10)
const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec|Januarie|Maart|Mei|Junie|Julie|Augustus|Desember'

interface Entry { token: string; series: 'num' | 'CL' | 'letter'; n: number | null; text: string; yearsMax: number | null; lineNo: number }

function parse(): Entry[] {
  const L = readFileSync(TXT, 'utf8').split('\n')
  const start = L.findIndex((l, i) => i > 1300 && /List\s*No/i.test(l))
  const tok = /^\s{0,6}(CL\s?[.,:]?\s?(\d{3})|[ABC]\s?[.,]\s?\d{1,2}|(\d{1,4})(?: (\d))?)\s+(\S.*)$/
  const stop = /INDEX OF OBJECTION|List\s*No\.?\s+Title|Jacobsen|JACOBSEN|^\s*-\d+-|^\s*\(\d{3,4}\)\s*$|PUBLICATIONS\s+DECLARED/i
  const out: Entry[] = []
  let cur: { token: string; series: Entry['series']; n: number | null; parts: string[]; line: number } | null = null
  const flush = () => {
    if (!cur) return
    const text = cur.parts.join(' ').replace(/\s{3,}/g, ' || ').replace(/\s+/g, ' ').trim()
    const ys = [...text.matchAll(/\b(19[4-7]\d)\b/g)].map((m) => Number(m[1]))
    out.push({ token: cur.token, series: cur.series, n: cur.n, text, yearsMax: ys.length ? Math.max(...ys) : null, lineNo: cur.line })
    cur = null
  }
  for (let i = start; i < L.length; i++) {
    const l = L[i]
    if (stop.test(l)) { flush(); continue }
    const m = l.match(tok)
    if (m) {
      flush()
      const token = m[1].replace(/\s+/g, '')
      const series: Entry['series'] = /^CL/.test(token) ? 'CL' : /^[ABC]/.test(token) ? 'letter' : 'num'
      const n = series === 'CL' ? Number(m[2]) : series === 'num' ? Number(m[3] + (m[4] ?? '')) : null
      cur = { token, series, n, parts: [m[5]], line: i + 1 }
    } else if (cur && l.trim() && /^\s{6,}/.test(l) && cur.parts.length < 6) cur.parts.push(l.trim())
    else if (!l.trim()) flush()
  }
  flush()
  return out
}

// ---------- list number -> year (isotonic fit) ----------
function buildYearCurve(entries: Entry[], series: 'num' | 'CL'): (n: number) => number {
  const by = new Map<number, number[]>()
  for (const e of entries) if (e.series === series && e.n != null && e.yearsMax && e.n >= 14 && e.n <= 700) (by.get(e.n) ?? by.set(e.n, []).get(e.n)!).push(e.yearsMax)
  const pts: { x: number; y: number; w: number }[] = []
  for (const [n, ys] of [...by].sort((a, b) => a[0] - b[0])) {
    if (ys.length < 3) continue
    if (series === 'num' && n > 109 && n < 516) continue // plain 110–515 has no reliable dated entries → interpolate between 109 and 516
    ys.sort((a, b) => a - b)
    pts.push({ x: n, y: ys[Math.floor(ys.length / 2)], w: Math.min(ys.length, 10) })
  }
  // hard anchors from Jacobsens' cover letters apply to the plain numbered series only
  const anchors = series === 'num' ? [{ x: 516, y: 1967.93, w: 1000 }, { x: 619, y: 1969.92, w: 1000 }] : []
  for (const a of anchors) { const i = pts.findIndex((p) => p.x === a.x); if (i >= 0) pts[i] = a; else pts.push(a) }
  pts.sort((a, b) => a.x - b.x)
  // pool adjacent violators
  const blocks = pts.map((p) => ({ xs: [p.x], y: p.y, w: p.w }))
  const merged: typeof blocks = []
  for (const b of blocks) {
    merged.push(b)
    while (merged.length > 1 && merged[merged.length - 2].y > merged[merged.length - 1].y) {
      const b2 = merged.pop()!, b1 = merged.pop()!
      merged.push({ xs: [...b1.xs, ...b2.xs], y: (b1.y * b1.w + b2.y * b2.w) / (b1.w + b2.w), w: b1.w + b2.w })
    }
  }
  const fit: { x: number; y: number }[] = []
  for (const b of merged) for (const x of b.xs) fit.push({ x, y: b.y })
  console.log(`year curve points (${series}):`, fit.map((f) => `${f.x}→${f.y.toFixed(1)}`).join(' '))
  return (n: number) => {
    if (n <= fit[0].x) return fit[0].y
    if (n >= fit[fit.length - 1].x) return fit[fit.length - 1].y
    const j = fit.findIndex((f) => f.x >= n)
    const a = fit[j - 1], b = fit[j]
    return a.y + ((b.y - a.y) * (n - a.x)) / (b.x - a.x)
  }
}

// ---------- LLM classification ----------
interface Item { i: number; kind: 'book' | 'periodical' | 'pamphlet' | 'blanket' | 'other'; title: string | null; author: string | null; english_title: string | null; english_established: boolean; language: string | null }
const cache: Record<string, Item[]> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}
const openai = new OpenAI()
const SYSTEM = `You read OCR'd entries of the South African "Index of Objectionable Literature" (Jacobsens', Customs Act 1955): publications prohibited from import. Each input: {i, text}; text = "title [subtitle/publisher/edition notes] || Author." (the "||" marks the column gap; the author column may be absent). OCR is noisy: stray spaces inside words ("Ern t ic" = "Erotic"), wrong letters.
Return JSON {"items":[...]} one per input, same order: {i, kind, title, author, english_title, english_established, language}.
- kind: "book" = a single titled book (novels incl. pulp paperbacks, non-fiction, plays, poetry, a single-volume work) even if the entry names a publisher/edition. "periodical" = magazine/newspaper/journal/bulletin/serial, issue numbers ("Vol. 3 No. 2", "all future issues", months), annuals. "pamphlet" = leaflet, circular, poster, manifesto, speech/report brochure, leaflet series, film/record. "blanket" = a whole author/publisher/series is prohibited ("all works by", "all publications of"). "other" = unreadable/not a publication.
- title: the title only, OCR-repaired, in the original language, Title Case, WITHOUT publisher/edition notes ("(Penguin)", "Hard Cover", "Soft Cover", "Panther 1385"), leading/trailing "The/Die" kept as the title has them. author: "First Last" (repair OCR; initials allowed, e.g. "D. H. Lawrence"); null if no author column or unreadable. Never invent an author from memory when the text has none.
- english_title: the established English title ONLY if the entry's title is in another language AND an English edition with that title exists; else null. english_established=true only then. language: ISO 639-1 of the title (en, de, fr, af, es, ...).`

async function classify(ci: number, es: { i: number; text: string }[]): Promise<Item[]> {
  const key = String(ci)
  if (cache[key]) return cache[key]
  const res = await openai.chat.completions.create({
    ...OPENAI_NO_REASONING, model: OPENAI_STRONG, temperature: 0, response_format: { type: 'json_object' },
    messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: 'Return JSON.\n' + JSON.stringify(es) }],
  })
  const items = (JSON.parse(res.choices[0]?.message?.content ?? '{}').items ?? []) as Item[]
  cache[key] = items
  writeFileSync(CACHE, JSON.stringify(cache))
  return items
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const PERIODICAL_RE = new RegExp(`all (future|ensuing|subsequent|further) (issues|editions)|issues? dated|\\((magazine|newspaper)\\)|\\bVol\\.?\\s*[IVXLC\\d]+[ ,.]+(No|Nos)\\b|\\bNos?\\.?\\s*\\d+[ ,.]*(of|dated|for)?\\s*(${MONTHS})|(${MONTHS})\\.?[ ,]+(19[4-7]\\d)\\b.*\\b(No|Nos|Vol|issue)`, 'i')

async function main() {
  const all = parse()
  console.log(`parsed ${all.length} entry lines`)
  const curves = { num: buildYearCurve(all, 'num'), CL: buildYearCurve(all, 'CL') }
  const dropped: Record<string, number> = {}
  const bump = (k: string) => (dropped[k] = (dropped[k] ?? 0) + 1)

  const cand: (Entry & { i: number })[] = []
  all.forEach((e, idx) => {
    if (PERIODICAL_RE.test(e.text)) { bump('periodical_regex'); return }
    cand.push({ ...e, i: idx })
  })
  console.log(`${cand.length} candidates for LLM after periodical regex`)
  if (process.argv.includes('--parse-only')) {
    const bySeries: Record<string, number> = {}
    for (const e of all) bySeries[e.series] = (bySeries[e.series] ?? 0) + 1
    console.log('series', bySeries, 'dropped', dropped)
    for (const e of cand.filter((_, k) => k % 400 === 0)) console.log(e.token, '|', e.text.slice(0, 130))
    return
  }

  const rows: unknown[] = [], review: unknown[] = []
  const seen = new Set<string>()
  for (let c = 0; c < cand.length; c += CHUNK) {
    const part = cand.slice(c, c + CHUNK)
    const items = await classify(c / CHUNK, part.map((p) => ({ i: p.i, text: p.text.slice(0, 400) })))
    const byI = new Map(items.map((x) => [x.i, x]))
    for (const e of part) {
      const it = byI.get(e.i)
      if (!it) { bump('no_item'); continue }
      if (it.kind !== 'book') { bump(it.kind); continue }
      if (!it.title || it.title.trim().length < 2) { bump('no_title'); continue }
      // guard: every long title word must be (fuzzily) in the OCR text, so the LLM cannot invent a title
      const ocr = norm(e.text)
      const miss = norm(it.title).split(' ').filter((t) => t.length > 4).filter((t) => !ocr.includes(t.slice(0, Math.max(4, t.length - 2))))
      if (miss.length > 1) { bump('not_in_source'); continue }
      const k = norm(it.title) + '|' + norm(it.author ?? '')
      if (seen.has(k)) { bump('duplicate'); continue }
      seen.add(k)
      const curveOk = e.n != null && e.series !== 'letter' && e.n >= 14 && e.n <= 700
      const year = curveOk ? Math.round(curves[e.series as 'num' | 'CL'](e.n!)) : null
      const hasAuthor = !!it.author
      const lowConf = e.series === 'num' && e.n != null && e.n > 109 && e.n < 516 // interpolated across a stretch without dated anchors (±2 yr)
      const row = {
        key: `ZA-jacobsen-${e.token}-${e.lineNo}`, country_code: 'ZA', year, scope_slug: 'government', action_type: 'banned', ban_status: 'historical', reason_slug: 'other',
        title: it.english_title ?? it.title, title_native: it.english_title ? it.title : null, title_english_meaningful: it.english_established ? it.english_title : null,
        authors: hasAuthor ? [{ display_name: it.author }] : [], author_check: hasAuthor,
        description_ban: `Prohibited from importation into South Africa under the Customs Act of 1955: listed as List No. ${e.token} in Jacobsens' Index of Objectionable Literature, which compiled the lists published in the Government Gazette. The index gives no reason and no date; the year is estimated from the list's position in the numbered sequence.`,
        source_url: SOURCE_URL, source_name: SOURCE_NAME, source_type: 'reference', region: null, institution: null,
        _raw: { list_token: e.token, series: e.series, year_basis: year ? (lowConf ? 'interpolated_low_confidence' : 'inferred_from_list_no') : 'none', ocr: e.text.slice(0, 200), lang: it.language },
      }
      ;(year && hasAuthor && !lowConf ? rows : review).push(row)
    }
  }
  const file = `data/south-africa-jacobsen-${today}.json`
  writeFileSync(file, JSON.stringify({ built: today, source: SOURCE_NAME, dropped, rows, review }, null, 1))
  const yrs: Record<string, number> = {}
  for (const r of rows as { year: number }[]) yrs[r.year] = (yrs[r.year] ?? 0) + 1
  console.log(`wrote ${file}: ${rows.length} rows, ${review.length} review; per year`, yrs, 'dropped', dropped)
}
main().catch((e) => { console.error(e); process.exit(1) })
