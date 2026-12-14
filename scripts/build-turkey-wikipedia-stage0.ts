/**
 * Turkey — Turkish Wikipedia "Türkiye'de yasaklanan kitaplar" (revision 37128249, 2026-12-01) — Stap 0 builder.
 *
 * Source: https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27de_yasaklanan_kitaplar (CC BY-SA 4.0). Snapshot saved in
 * data/source-research/turkey-wikipedia-yasaklanan-kitaplar-rev37128249.wikitext. 35 table rows: Kitap | Yazar | Türü | Yasaklanma nedenleri.
 * Each row carries footnotes to the press / sources it relies on; the first footnote URL is kept in _raw.
 *
 * One LLM pass (cached) reads each row's Turkish reason text and returns: ban year (ONLY if the text states it), reason slug, an English
 * title ONLY when a well-established English edition title exists (needed to match our English-titled Turkish rows), authors normalised,
 * action (banned = confiscated/banned; restricted = e.g. only part of the print run withheld). Rows without a stated year go to `review`
 * (the seed format requires a year; we do not invent one).
 *
 * Output: data/turkey-banned-books-wikipedia-<date>.json (seed for scripts/_import_bbw_quickwins_2026_11_03.ts --seed=…)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import OpenAI from 'openai'
import { OPENAI_STRONG, OPENAI_NO_REASONING } from '../src/lib/llm-models'

const WIKITEXT = 'data/source-research/turkey-wikipedia-yasaklanan-kitaplar-rev37128249.wikitext'
const CACHE = 'data/source-research/turkey-wikipedia-llm-cache.json'
const SOURCE_URL = 'https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27de_yasaklanan_kitaplar?oldid=37128249'
const SOURCE_NAME = "Türkçe Vikipedi — Türkiye'de yasaklanan kitaplar (CC BY-SA 4.0)"
const REASONS = ['lgbtq', 'political', 'religious', 'sexual', 'violence', 'racial', 'drugs', 'other', 'obscenity', 'language', 'moral']
// Not a book: an Italian comic-strip series (Capitan Miki) — outside the books-only scope
const NOT_A_BOOK = new Set(['Tommiks'])
const today = new Date().toISOString().slice(0, 10)

interface Raw { n: number; title: string; author: string; genre: string; reason: string; ref: string | null }
const clean = (s: string) =>
  s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/''+/g, '').replace(/\{\{[^}]*\}\}/g, '').replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ').trim()

const w = readFileSync(WIKITEXT, 'utf8')
const tbl = w.match(/\{\|[\s\S]*?\n\|\}/)![0]
const raws: Raw[] = []
for (const blk of tbl.split('\n|-').slice(1)) {
  const cellsRaw = blk.trim().split(/\n\|/).map((c) => c.replace(/^\|/, '').trim()).filter(Boolean)
  if (cellsRaw.length < 3) continue
  const ref = (cellsRaw.join(' ').match(/url=(https?:[^|}\s]+)/) ?? [])[1] ?? null
  const strip = (s: string) => clean(s.replace(/<ref[^>]*\/>/g, '').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, ''))
  raws.push({ n: raws.length + 1, title: strip(cellsRaw[0]), author: strip(cellsRaw[1]), genre: strip(cellsRaw[2]), reason: strip(cellsRaw[3] ?? ''), ref })
}
console.log(`parsed ${raws.length} table rows`)

interface Fix { n: number; ban_year: number | null; reason: string; english_title: string | null; authors: string[]; action: 'banned' | 'restricted'; ban_text_en: string }
const cache: Record<string, Fix[]> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}
const openai = new OpenAI()
const SYSTEM = `You read rows of a Turkish Wikipedia table of banned books: n, title, author, genre, reason (Turkish, may be empty). Respond with JSON {"items":[...]} for EVERY row, same order: {"n","ban_year","reason","english_title","authors","action","ban_text_en"}.
- ban_year: the year the book was banned/confiscated, ONLY if the reason text states it (e.g. "1944'te … toplatıldı" → 1944; "12 Eylül … 1980'de toplatıldı" → 1980). If the text only gives the publication year or no year, null. Never guess from outside knowledge.
- reason: best slug from ${REASONS.join(', ')} (political, religious, sexual/obscenity, moral, racial …) based on the text; "other" if unclear.
- english_title: ONLY a well-established published English title of this work (e.g. "Baba ve Piç" → "The Bastard of Istanbul"; "Küçük Kara Balık" → "The Little Black Fish"). null if there is no established English edition title. Never translate literally yourself.
- authors: array of "First Last" in natural order (Turkish diacritics kept); for pen names or institutions keep the name as given.
- action: "banned" (confiscated / banned / withdrawn by court or authorities); "restricted" only if just a part or an edition was withheld.
- ban_text_en: ONE sentence in English restating what the Turkish text says about the ban (who/when/why only as stated); if the reason is empty write "Listed among books banned in Turkey on Turkish Wikipedia; the page gives no reason." Never add facts that are not in the text.`

async function main() {
  const key = 'all'
  if (!cache[key]) {
    const res = await openai.chat.completions.create({
      ...OPENAI_NO_REASONING, model: OPENAI_STRONG, temperature: 0, response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: 'Return JSON.\n' + JSON.stringify(raws.map(({ n, title, author, genre, reason }) => ({ n, title, author, genre, reason }))) }],
    })
    const items = (JSON.parse(res.choices[0]?.message?.content ?? '{}').items ?? []) as Fix[]
    if (items.length !== raws.length) throw new Error(`LLM returned ${items.length} items for ${raws.length} rows`)
    cache[key] = items
    writeFileSync(CACHE, JSON.stringify(cache))
  }
  const fixes = new Map(cache[key].map((f) => [f.n, f]))
  const rows: unknown[] = []
  const review: unknown[] = []
  for (const r of raws) {
    const f = fixes.get(r.n)!
    const base = {
      key: `TR-wiki-${r.n}`, country_code: 'TR', year: f.ban_year, scope_slug: 'government', action_type: f.action, ban_status: 'historical',
      reason_slug: REASONS.includes(f.reason) ? f.reason : 'other', title: r.title, title_native: r.title, title_english_meaningful: f.english_title,
      authors: f.authors.length ? f.authors.map((display_name) => ({ display_name })) : [{ display_name: 'Anonymous' }], author_check: f.authors.length > 0,
      description_ban: `${f.ban_text_en} (Source: Turkish Wikipedia, "Türkiye'de yasaklanan kitaplar".)`,
      source_url: SOURCE_URL, source_name: SOURCE_NAME, source_type: 'wikipedia', region: null, institution: null,
      _raw: { genre: r.genre, reason_tr: r.reason, footnote_url: r.ref },
    }
    ;(f.ban_year && !NOT_A_BOOK.has(r.title) ? rows : review).push(base)
  }
  const file = `data/turkey-banned-books-wikipedia-${today}.json`
  writeFileSync(file, JSON.stringify({ built: today, source: SOURCE_NAME, rows, review }, null, 1))
  console.log(`wrote ${file}: ${rows.length} rows with a stated ban year, ${review.length} in review (no year in text)`)
}
main().catch((e) => { console.error(e); process.exit(1) })
