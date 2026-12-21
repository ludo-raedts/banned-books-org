/**
 * Spain — Biblioteca Nacional de España, "Auctor Damnatus: Guía de obras españolas prohibidas y censuradas" — Stap 0 builder.
 *
 * Source: https://guias.bne.es/censura (selection pages per section; text saved in data/source-research/bne-censura/). Sections read here:
 * literatura1 (16th–19th c. literature), literatura2 (Franco-era narrative/poetry), erotica, ciencias, teatro. Not read: cine, prensa
 * (periodicals), indices (the Inquisition index volumes themselves). No licence on the guide; credit: "Servicio de Información Bibliográfica
 * de la Biblioteca Nacional de España". We take facts only (author, title, what the censors did) and always cite.
 *
 * IMPORTANT — what the entries are: each entry is a copy held by the BNE; "Fecha"/"Publicación" is the date of THAT copy, not a ban date.
 * The annotation says what the censors did. So:
 *   ban_year      = only when the annotation states a year (index year, "se prohíbe en 1976" …); otherwise null → `review`
 *   action_type   = banned (prohibited / seized / listed in an index) | restricted (authorised only after cuts / expurgated)
 *   scope         = church (Inquisition / Index) | government (state censorship, incl. Franco)
 * One LLM pass per chunk (cached). Guard: the title must be recognisable in its chunk.
 *
 * Output: data/spain-bne-censura-<date>.json (seed for scripts/_import_bbw_quickwins_2026_11_03.ts --seed=…); rows without a stated year → review.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import OpenAI from 'openai'
import { OPENAI_STRONG, OPENAI_NO_REASONING } from '../src/lib/llm-models'

const DIR = 'data/source-research/bne-censura'
const CACHE = 'data/source-research/bne-censura-llm-cache.json'
const SECTIONS: Record<string, string> = {
  literatura1: 'literature of the 16th–19th centuries (Inquisition, index and state censorship)',
  literatura2: 'narrative and poetry under Franco (1939–75)',
  erotica: 'erotic literature of the 19th–20th centuries',
  ciencias: 'science books of the 16th–19th centuries (Inquisition indexes)',
  teatro: 'theatre of the 19th–20th centuries (state theatre censorship, incl. Franco)',
}
const REASONS = ['lgbtq', 'political', 'religious', 'sexual', 'violence', 'racial', 'drugs', 'other', 'obscenity', 'language', 'moral']
const CHUNK = 9000
const SOURCE_NAME = 'Auctor Damnatus: Guía de obras españolas prohibidas y censuradas — Biblioteca Nacional de España (Servicio de Información Bibliográfica)'
const today = new Date().toISOString().slice(0, 10)

interface Item { title: string; authors: string[]; is_book: boolean; action: 'banned' | 'restricted' | null; scope: 'church' | 'government'; ban_year: number | null; reason: string; english_title: string | null; note_en: string | null }
const cache: Record<string, Item[]> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}
const openai = new OpenAI()
const SYSTEM = (section: string) => `You extract entries from the Spanish National Library's guide to censored Spanish works. This section covers: ${section}. Entries look like "Author, First . Title [Fecha/Publicación: …] [Signatura: …] <annotation about what the censors did>" (layouts vary; in the theatre section the annotation may come before "Publicación"). Text may start/end mid-entry: ignore a cut-off first/last entry. Each entry is a BNE copy; its date is the date of the copy, NOT a ban date.
Respond with JSON {"items":[{"title","authors","is_book","action","scope","ban_year","reason","english_title","note_en"}]}, one item per entry:
- title: the work's title, tidied (no "...", no trailing subtitle clutter); authors: ["First Last"] natural order (pen names as given; [] if none).
- is_book: false for card decks, periodicals, films, loose prints, manuscripts that are not a book/play text.
- action: "banned" if the annotation says prohibited / seized / withdrawn / listed in an index entirely; "restricted" if it was authorised or kept only after cuts, expurgation or changes; null if the annotation says nothing about any censorship action.
- scope: "church" for Inquisition / Index decisions; "government" for state/Franco/Republican censorship.
- ban_year: a year ONLY if the annotation states the year of the prohibition / index listing / censorship decision (e.g. "Índice de 1583" → 1583, "se prohíbe en 1976" → 1976, "presentada a censura en 1966" → 1966 only if that is when it was refused). Otherwise null. Never use the copy date.
- reason: best slug from ${REASONS.join(', ')} (religious for Inquisition heresy; moral/sexual/obscenity; political).
- english_title: ONLY a well-established English title of the work (e.g. Lazarillo de Tormes), else null.
- note_en: ONE English sentence restating only what the annotation says the censors did and why; null if the annotation says nothing about censorship.`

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

async function extract(sec: string, idx: number, text: string): Promise<Item[]> {
  const key = `${sec}:${idx}`
  if (cache[key]) return cache[key]
  const res = await openai.chat.completions.create({
    ...OPENAI_NO_REASONING, model: OPENAI_STRONG, temperature: 0, response_format: { type: 'json_object' },
    messages: [{ role: 'system', content: SYSTEM(SECTIONS[sec]) }, { role: 'user', content: 'Return JSON.\n\n' + text }],
  })
  const items = (JSON.parse(res.choices[0]?.message?.content ?? '{}').items ?? []) as Item[]
  cache[key] = items
  writeFileSync(CACHE, JSON.stringify(cache))
  return items
}

async function main() {
  const rows: unknown[] = [], review: unknown[] = []
  const dropped: Record<string, number> = {}
  const seen = new Set<string>()
  let n = 0
  for (const sec of Object.keys(SECTIONS)) {
    const cs = chunks(readFileSync(`${DIR}/${sec}.txt`, 'utf8'))
    let c = 0
    for (let i = 0; i < cs.length; i++) {
      for (const it of await extract(sec, i, cs[i])) {
        if (!it.title || !it.is_book) { dropped.not_book = (dropped.not_book ?? 0) + 1; continue }
        if (!inChunk(it.title, cs[i])) { dropped.not_in_source = (dropped.not_in_source ?? 0) + 1; continue }
        const k = norm(it.title) + '|' + norm((it.authors ?? [])[0] ?? '')
        if (seen.has(k)) { dropped.duplicate = (dropped.duplicate ?? 0) + 1; continue }
        seen.add(k); c++; n++
        const authors = (it.authors ?? []).length ? it.authors.map((display_name) => ({ display_name })) : [{ display_name: 'Anonymous' }]
        const row = {
          key: `ES-bne-${sec}-${n}`, country_code: 'ES', year: it.ban_year, scope_slug: it.scope === 'church' ? 'church' : 'government',
          action_type: it.action ?? 'restricted', ban_status: 'historical', reason_slug: REASONS.includes(it.reason) ? it.reason : 'other',
          title: it.title, title_native: it.title, title_english_meaningful: it.english_title, authors, author_check: (it.authors ?? []).length > 0,
          description_ban: `${it.note_en ?? 'Listed in the Biblioteca Nacional de España guide to censored Spanish works.'} (Source: Biblioteca Nacional de España, "Auctor Damnatus" guide.)`,
          source_url: `https://guias.bne.es/censura/${sec}/seleccion`, source_name: SOURCE_NAME, source_type: 'reference', region: null, institution: null,
          _raw: { section: sec, action_stated: it.action },
        }
        ;(it.ban_year && it.action ? rows : review).push(row)
      }
    }
    console.log(`${sec}: ${cs.length} chunks → ${c} books`)
  }
  const file = `data/spain-bne-censura-${today}.json`
  writeFileSync(file, JSON.stringify({ built: today, source: SOURCE_NAME, dropped, rows, review }, null, 1))
  console.log(`wrote ${file}: ${rows.length} rows (year + action stated), ${review.length} in review; dropped`, dropped)
}
main().catch((e) => { console.error(e); process.exit(1) })
