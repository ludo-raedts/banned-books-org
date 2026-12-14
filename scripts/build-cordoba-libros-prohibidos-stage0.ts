/**
 * Argentina 1976–83 — "Biblioteca de Libros Prohibidos" (Archivo Provincial de la Memoria, Córdoba, 2012) — Stap 0 builder.
 *
 * Source: catalogue booklet of the APM / Comisión Provincial de la Memoria (Córdoba), read via the Internet Archive item
 * https://archive.org/details/CatalogoLibrosProhibidos (OCR text saved in data/source-research/).
 * Licence (colophon): "Se permite su reproducción parcial o total, sin fines comerciales, citando la fuente…" → we take
 * author + title facts only, always cite the source.
 *
 * The listing is an alphabetical "Author / Title(s)" list of books the junta censored, withdrew or burned. It carries NO per-title
 * ban year (a handful of decree numbers are reproduced as images, not in the list) → year = 1976 (start of the junta) with the
 * period 1976–83 stated in the ban text. It is a museum collection catalogue, not a decree register, so the ban text says
 * "recorded as censored / withdrawn", never "banned by decree".
 *
 * Parse: OCR lines are cleaned of page headers, then an LLM (chunks of ~90 lines, cached, previous author carried over)
 * extracts {authors, title} and flags non-books. Guard: every extracted title must be recognisable in the chunk text.
 *
 * Output: data/argentina-cordoba-libros-prohibidos-<date>.json (seed for scripts/_import_bbw_quickwins_2026_11_03.ts --seed=…)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import OpenAI from 'openai'
import { OPENAI_STRONG, OPENAI_NO_REASONING } from '../src/lib/llm-models'

const OCR = 'data/source-research/argentina-cordoba-biblioteca-libros-prohibidos-ocr.txt'
const CACHE = 'data/source-research/argentina-cordoba-llm-cache.json'
const SOURCE_URL = 'https://archive.org/details/CatalogoLibrosProhibidos'
const SOURCE_NAME =
  'Biblioteca de Libros Prohibidos (Archivo Provincial de la Memoria / Comisión Provincial de la Memoria, Córdoba, 2012) — reproduction permitted non-commercially with citation'
const today = new Date().toISOString().slice(0, 10)
const CHUNK = 90

const raw = readFileSync(OCR, 'utf8').split('\n').map((l) => l.replace(/\s+/g, ' ').trim())
const start = raw.findIndex((l) => /^Academia de Ciencias de la URSS/.test(l))
const end = raw.findIndex((l, i) => i > start && /^DECRETOS D/.test(l))
if (start < 0 || end < 0) throw new Error('listing boundaries not found')
const lines = raw.slice(start, end).filter((l) => {
  if (!l) return false
  if (/BIBLIOTECA|LIBROS\s+PROH|PROHIB/i.test(l) && l.length < 50) return false // running page header
  if (/^\d{1,3}$/.test(l)) return false
  if ((l.match(/\p{L}/gu) ?? []).length < 3) return false
  return true
})
console.log(`listing: ${lines.length} cleaned lines (OCR lines ${start}–${end})`)

interface Item { authors: string[]; corporate: string | null; title: string; non_book: boolean; uncertain: boolean }
const cache: Record<string, { items: Item[]; lastAuthor: string | null }> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}
const openai = new OpenAI()
const SYSTEM = `You read OCR'd lines of an alphabetical catalogue of books censored by the Argentine military dictatorship (1976-83). Layout: an AUTHOR line ("Surname, First", a co-author list, "AA.VV.", "Anónimo", or a corporate body such as "Academia de Ciencias de la URSS. Instituto de Filosofía"), followed by one or more TITLE lines of that author. A title may wrap over several lines and may be followed by an edition note like "(14a edición)". OCR noise exists (e.g. "DI:" for "DE"); repair only obvious damage, never translate or invent.
Respond with JSON: {"items":[{"authors":["First Last",…],"corporate":null|"Body name","title":"…","non_book":false,"uncertain":false}],"last_author":"the author line that governs the final lines (verbatim) or null"}.
- One item per title, in order. authors: natural order "First Last" (flip "Surname, First"; "y otros"/"AA.VV."/"Anónimo" → authors [] ). A corporate body → authors [] and corporate = its name.
- If the chunk begins with title lines and no author line, they belong to previous_author (given in the input).
- Strip edition notes "(14a edición)" from the title.
- non_book=true for periodicals, almanacs, yearbooks, magazines, parliamentary records, or entries that are clearly not a book title; uncertain=true if the title or author is too damaged to trust.`

async function chunk(i: number, prev: string | null): Promise<{ items: Item[]; lastAuthor: string | null }> {
  const key = String(i)
  if (cache[key]) return cache[key]
  const slice = lines.slice(i, i + CHUNK)
  const res = await openai.chat.completions.create({
    ...OPENAI_NO_REASONING, model: OPENAI_STRONG, temperature: 0, response_format: { type: 'json_object' },
    messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: JSON.stringify({ previous_author: prev, lines: slice }) }],
  })
  const j = JSON.parse(res.choices[0]?.message?.content ?? '{}')
  const out = { items: (j.items ?? []) as Item[], lastAuthor: (j.last_author ?? null) as string | null }
  if (!out.items.length) throw new Error(`empty chunk ${i}`)
  cache[key] = out
  writeFileSync(CACHE, JSON.stringify(cache))
  return out
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const inChunk = (title: string, text: string) => {
  const toks = norm(title).split(' ').filter((t) => t.length > 3 && !/\d/.test(t))
  if (!toks.length) return true
  const hay = norm(text)
  return toks.filter((t) => hay.includes(t.slice(0, Math.max(4, t.length - 2)))).length / toks.length >= 0.5
}

async function main() {
  const all: (Item & { chunkAt: number })[] = []
  let prev: string | null = null
  for (let i = 0; i < lines.length; i += CHUNK) {
    const r = await chunk(i, prev)
    prev = r.lastAuthor
    for (const it of r.items) all.push({ ...it, chunkAt: i })
    console.log(`chunk ${i / CHUNK + 1}/${Math.ceil(lines.length / CHUNK)} → ${r.items.length} items`)
  }
  const dropped: string[] = []
  const seen = new Set<string>()
  const rows: unknown[] = []
  const review: unknown[] = [] // uncertain OCR or 3+ authors (LLM may have merged neighbouring author lines) → NOT in the seed, human review first
  let n = 0
  for (const it of all) {
    const title = (it.title ?? '').replace(/\s*\(\d+[ªa]?\s*ed(ición)?\.?\)\s*$/i, '').replace(/\s*\((Editorial|Ediciones|CEAL)[^)]*\)\s*$/i, '').trim()
    const who = it.corporate ?? it.authors.join(' & ')
    if (!title) { dropped.push(`(no title) ${who}`); continue }
    if (it.non_book) { dropped.push(`non-book: ${who} — ${title}`); continue }
    if (!inChunk(title, lines.slice(it.chunkAt, it.chunkAt + CHUNK).join(' '))) { dropped.push(`not in source: ${who} — ${title}`); continue }
    const k = norm(who) + '|' + norm(title)
    if (seen.has(k)) { dropped.push(`duplicate: ${who} — ${title}`); continue }
    seen.add(k)
    n++
    const corporateNote = it.corporate ? ` (author given in the catalogue as the body "${it.corporate}")` : ''
    ;(it.uncertain || it.authors.length >= 3 ? review : rows).push({
      key: `AR-1976-${n}`, country_code: 'AR', year: 1976, scope_slug: 'government', action_type: 'banned', ban_status: 'historical',
      reason_slug: 'political', title, title_native: null, title_english_meaningful: null,
      authors: it.authors.length ? it.authors.map((display_name) => ({ display_name })) : [{ display_name: 'Anonymous' }],
      author_check: it.authors.length > 0, // false only for Anonymous (nothing to compare)
      description_ban:
        `Recorded as censored and withdrawn from circulation during Argentina's 1976–83 military dictatorship: listed in the "Biblioteca de Libros Prohibidos" catalogue of the Archivo Provincial de la Memoria (Córdoba)${corporateNote}. The catalogue gives no individual ban date; 1976 marks the start of the regime.`,
      source_url: SOURCE_URL, source_name: SOURCE_NAME, source_type: 'museum', region: 'Córdoba', institution: null,
      _raw: { corporate: it.corporate, uncertain: it.uncertain },
    })
  }
  const file = `data/argentina-cordoba-libros-prohibidos-${today}.json`
  writeFileSync(file, JSON.stringify({ built: today, source: SOURCE_NAME, items_extracted: all.length, dropped, rows, review }, null, 1))
  const unc = ((rows as any[]).concat(review as any[])).filter((r) => r._raw.uncertain).length
  console.log(`wrote ${file}: ${rows.length} rows (+${review.length} in review list) from ${all.length} extracted items; dropped ${dropped.length}; uncertain ${unc}; corporate ${(rows as any[]).filter((r) => r._raw.corporate).length}`)
}
main().catch((e) => { console.error(e); process.exit(1) })
