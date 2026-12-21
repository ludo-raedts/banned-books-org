/**
 * Norway 1944 — "Beslaglagte bøker" (Nasjonal samling, bilag til PM nr. 8, 1944) — Stap 0 builder.
 *
 * Source: Nasjonalbiblioteket digibok URN:NBN:no-nb_digibok_2021032348574 (public domain, license
 * "publicdomain" in the NB catalogue API). OCR = NB's own ALTO, saved as
 * data/source-research/norway-beslaglagte-1944-ocr.txt.
 *
 * Only SECTION II is title-level ("Enkelte bøker av følgende forfattere", ~530 entries).
 * Section I (all books by ~770 authors) and III (all books of 13 publishers) are author/publisher-level
 * bans and are NOT imported as books.
 *
 * Entry parse is rule-based; one LLM pass (batched, cached) only repairs obvious OCR damage in title /
 * author and returns the original unchanged when unsure.
 *
 * Output: data/norway-beslaglagte-1944-<date>.json (seed for scripts/_import_bbw_quickwins_2026_11_03.ts --seed=…)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import OpenAI from 'openai'
import { OPENAI_STRONG, OPENAI_NO_REASONING } from '../src/lib/llm-models'

const OCR = 'data/source-research/norway-beslaglagte-1944-ocr.txt'
const CACHE = 'data/source-research/norway-beslaglagte-llm-cache.json'
const SOURCE_URL = 'https://urn.nb.no/URN:NBN:no-nb_digibok_2021032348574'
const SOURCE_NAME = 'Beslaglagte bøker, bilag til PM nr. 8 (Nasjonal samling, 1944) — Nasjonalbiblioteket, public domain'
const today = new Date().toISOString().slice(0, 10)

// ── 1. section II lines ──────────────────────────────────────────
const all = readFileSync(OCR, 'utf8').split('\n')
const start = all.findIndex((l) => /^II\.\s+Enkelte bøker/.test(l)) // the 2nd (clean) heading follows the garbled one
const s = all.findIndex((l, i) => i > start && /Enkelte bøker/.test(l)) // not used; keep first match
const from = (s > start && s < start + 3 ? s : start) + 1
const to = all.findIndex((l, i) => i > from && /^III\.\s+Alle bøker fra/.test(l))
const lines = all
  .slice(from, to)
  .map((l) => l.trim())
  .filter((l) => l && !/^##\s*p/.test(l) && !/^\d{1,3}$/.test(l) && !/^[A-ZÆØÅ0]$/.test(l))

// ── 2. entries ───────────────────────────────────────────────────
const CITY = /^(?!.*:\s?[«\d])(London|Paris|Stockholm|København|Kobenhavn|Miinchen|München|Zürich|Ziirich|Amsterdam|Wien|Moskva|Leipzig|New York|Oslo|Kristiania|Strassburg|Prag|Praha|Luzern|Göteborg|Helsingfors)\b/
const balanced = (t: string) => (t.match(/«/g) ?? []).length === (t.match(/»/g) ?? []).length
const startsEntry = (l: string) =>
  !CITY.test(l) &&
  !/^\(/.test(l) &&
  (/^«/.test(l) || /^[A-ZÆØÅ][^«»:]{1,80}:\s?[«\d]/.test(l) || /^[A-ZÆØÅ][^ ]*( [^ ]+){0,4}\.\s\(/.test(l))
const entries: string[] = []
for (const l of lines) {
  const prev = entries[entries.length - 1]
  const strong = /^[A-ZÆØÅ][^«»:]{1,80}:\s?«/.test(l) && !CITY.test(l) // survives an OCR-dropped » in the previous entry
  if (prev === undefined || (startsEntry(l) && ((balanced(prev) && /[.)»?!]$/.test(prev)) || strong))) entries.push(l)
  else entries[entries.length - 1] = prev.endsWith('-') ? prev.slice(0, -1) + l : prev + ' ' + l
}

interface Raw { n: number; raw: string; authorRaw: string | null; title: string; publisher: string | null; skip: string | null }
const raws: Raw[] = entries.map((raw, i) => {
  const t = raw.replace(/\s+/g, ' ').trim()
  const m = t.match(/^(.*?):\s*(.*)$/)
  let authorRaw: string | null = null
  let rest = t
  if (m && !/^«/.test(t) && !/^Arbeiderkunst/.test(t) && !/^Braunbuch/.test(t)) {
    // the part before the first colon is an author only if it looks like a name (has a comma or ' og ') or the rest starts with «
    if (/^«/.test(m[2]) || /,/.test(m[1]) || / og /.test(m[1])) { authorRaw = m[1]; rest = m[2] }
  }
  const q = rest.match(/«(.+?)»/)
  let title = q ? q[1] : rest.replace(/\.\s*\(.*$/, '').replace(/\.$/, '')
  if (/^Arbeiderkunst/.test(t)) {
    const a = t.match(/^Arbeiderkunst:\s*(\d+)\.\s*(?:([^«]+?):\s*)?«(.+?)»/)
    if (a) title = `Arbeiderkunst ${a[1]}: ${a[2] ? a[2] + ': ' : ''}${a[3]}`
  }
  const pub = rest.match(/\(([^()]+)\)\.?\s*$/)
  const skip = /Revue|tidsskrift|\bblad\b|Hrsg|Zeitung|avis\b/i.test(t) ? 'periodical' : null
  return { n: i + 1, raw: t, authorRaw, title: title.trim(), publisher: pub ? pub[1].trim() : null, skip }
})

// ── 3. LLM OCR repair + author normalisation ─────────────────────
interface Fix { n: number; title: string; authors: string[]; ocr_fixed: boolean; uncertain: boolean }
const cache: Record<string, Fix[]> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}
const openai = new OpenAI()
const SYSTEM = `You clean entries from an OCR'd 1944 Norwegian list of confiscated books. Each input has n, raw (the whole entry as OCR'd), authorRaw ("Surname, First[, nationality tag like sv./d./t.]" or several authors joined by "og", or null), title (parsed).
Respond with a JSON object {"items":[{"n","title","authors","ocr_fixed","uncertain"}]} for EVERY input, same order.
- title: the title with ONLY obvious OCR damage repaired (e.g. "Miinchen"→"München", "bdesvåg"→"bedrag" only if clear from context, "Varfbr"→"Varför"). Keep the original language and spelling conventions of the period. Never translate, never invent words; if unsure leave unchanged and set uncertain=true.
- authors: array of "First Last" names in natural order (flip "Surname, First"; drop nationality tags and parentheticals like "(m. Lise Lindbåck)" — include a named co-author as its own author). [] if no author.
- ocr_fixed: true if you changed the title or author text beyond reordering.`

async function cleanBatch(batch: Raw[], key: string): Promise<Fix[]> {
  if (cache[key]) return cache[key]
  for (let a = 0; a < 2; a++) {
    const res = await openai.chat.completions.create({
      ...OPENAI_NO_REASONING, model: OPENAI_STRONG, temperature: 0, response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: JSON.stringify(batch.map(({ n, raw, authorRaw, title }) => ({ n, raw, authorRaw, title }))) },
      ],
    })
    const items = (JSON.parse(res.choices[0]?.message?.content ?? '{}').items ?? []) as Fix[]
    if (items.length === batch.length) { cache[key] = items; writeFileSync(CACHE, JSON.stringify(cache)); return items }
  }
  throw new Error(`LLM batch ${key}: wrong item count`)
}

async function main() {
  const keep = raws.filter((r) => !r.skip && r.title)
  const fixes = new Map<number, Fix>()
  for (let i = 0; i < keep.length; i += 40) {
    const b = keep.slice(i, i + 40)
    for (const f of await cleanBatch(b, String(i))) fixes.set(f.n, f)
    console.log(`LLM batch ${i / 40 + 1}/${Math.ceil(keep.length / 40)}`)
  }
  const rows = keep.map((r) => {
    const f = fixes.get(r.n)!
    const authors = f.authors.length ? f.authors.map((display_name) => ({ display_name })) : [{ display_name: 'Anonymous' }]
    return {
      key: `NO-1944-${r.n}`, country_code: 'NO', year: 1944, scope_slug: 'government', action_type: 'banned', ban_status: 'historical',
      reason_slug: 'political', title: f.title, title_native: null, title_english_meaningful: null, authors,
      author_check: f.authors.length > 0 && !f.uncertain,
      description_ban:
        'Confiscated in German-occupied Norway: listed in "Beslaglagte bøker", the annex to Nasjonal samling Propaganda Message no. 8 (1944), as a title whose copies were to be removed from public book collections and bookshops.',
      source_url: SOURCE_URL, source_name: SOURCE_NAME, source_type: 'government', region: null, institution: null,
      _raw: { raw: r.raw, publisher: r.publisher, ocr_fixed: f.ocr_fixed, uncertain: f.uncertain },
    }
  })
  const skipped = raws.filter((r) => r.skip || !r.title).map((r) => `${r.n} ${r.raw.slice(0, 90)}: ${r.skip ?? 'no title'}`)
  const file = `data/norway-beslaglagte-1944-${today}.json`
  writeFileSync(file, JSON.stringify({ built: today, source: SOURCE_NAME, entries_parsed: raws.length, skipped, rows }, null, 1))
  console.log(`wrote ${file}: ${rows.length} rows from ${raws.length} entries; skipped ${skipped.length}`)
}
main().catch((e) => { console.error(e); process.exit(1) })
