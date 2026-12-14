/**
 * USSR — A. V. Blum, "Запрещенные книги русских писателей и литературоведов 1917–1991: Индекс советской цензуры с комментариями"
 * (SPbGUKI, 2003) — Stap 0 builder.
 *
 * Source: https://imwerden.de/pdf/blum_zapreshchennye_knigi_1917-1991_2003__ocr.pdf (freely hosted OCR scan of a COPYRIGHTED book;
 * © Blum / SPbGUKI). We reuse bibliographic FACTS only (author, title, publication, the Glavlit list/order years) — never the book's
 * commentary prose; descriptions are our own one-sentence restatement. The full text lives in data/source-research/blum-raw/ (gitignored).
 * Permission to reuse is the owner's call: the user chose to proceed on facts-only basis (2026-12-14).
 *
 * Entry layout: "N. SURNAME I.O. Title: subtitle. - City: Publisher, year. - pages - copies", editions as "То же", then a status line
 * ("Св. указатель - 1951. Св. список - 1961. Возвр.: Приказ № 23. 25.04.1987.") and a biography paragraph.
 * ban_year = the EARLIEST Glavlit list/order year in the entry's own status line (the year the title is first known to be on a list;
 * stated in the description). No such line → review (no invented years). "Все произведения" (all works of an author) entries are blanket → skipped.
 *
 * Output: data/ussr-blum-glavlit-<date>.json — seed for scripts/_import_bbw_quickwins_2026_11_03.ts
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import OpenAI from 'openai'
import { OPENAI_STRONG, OPENAI_NO_REASONING } from '../src/lib/llm-models'

const TXT = 'data/source-research/blum-raw/blum.txt'
const CACHE = 'data/source-research/blum-llm-cache.json'
const SOURCE_URL = 'https://imwerden.de/pdf/blum_zapreshchennye_knigi_1917-1991_2003__ocr.pdf'
const SOURCE_NAME = 'A. V. Blum, Запрещенные книги русских писателей и литературоведов 1917–1991 (SPbGUKI, 2003)'
const REASONS = ['lgbtq', 'political', 'religious', 'sexual', 'violence', 'racial', 'drugs', 'other', 'obscenity', 'language', 'moral']
const CHUNK = 25
const today = new Date().toISOString().slice(0, 10)

interface Entry { n: number; head: string; ctx: string; authorHint: string }
function parse(): Entry[] {
  const L = readFileSync(TXT, 'utf8').split('\n')
  const start = L.findIndex((l) => /^\s*1\.\s+[А-ЯЁ]{3,}/.test(l))
  const end = L.findIndex((l, i) => i > start + 5000 && l.includes('Список сокращений'))
  const out: { n: number; lines: string[] }[] = []
  let exp = 1, cur: { n: number; lines: string[] } | null = null
  for (let i = start; i < end; i++) {
    const m = L[i].match(/^\s*(\d{1,4})\.\s+(\S.*)$/)
    const n = m ? Number(m[1]) : 0
    if (m && n >= exp && n <= exp + 12) { cur = { n, lines: [m[2].trim()] }; out.push(cur); exp = n + 1; continue } // OCR gaps tolerated
    if (cur && cur.lines.length < 9) cur.lines.push(L[i].trim())
  }
  let hint = ''
  return out.map((e) => {
    const head = e.lines[0]
    const a = head.match(/^([А-ЯЁ][А-ЯЁ\-]+(?: [А-ЯЁ]\.(?:[А-ЯЁ]\.)?)?)(?=\s|$)/)
    if (a) hint = a[1]
    return { n: e.n, head, ctx: e.lines.join(' ').replace(/\s+/g, ' ').slice(0, 700), authorHint: hint }
  })
}

interface Item { n: number; kind: 'book' | 'same_as_previous' | 'all_works' | 'other'; author: string | null; title_ru: string | null; title_en: string | null; english_established: boolean; pub_year: number | null; ban_year: number | null; reason: string; note_en: string | null }
const cache: Record<string, Item[]> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}
const openai = new OpenAI()
const SYSTEM = `You read entries of A. V. Blum's index of books banned in the USSR (Glavlit). Each input: {n, author_hint_ru (surname of the current author block), text}. text = the entry's first lines: "N. [AUTHOR] Title: subtitle. - City: Publisher, year. - pages - copies", editions "То же", then often a status line like "Св. указатель - 1951. Св. список - 1961. Возвр.: Приказ № 23. 25.04.1987." and the start of a biography ("Surname Name Patronymic (1888-1932) - poet…").
Respond JSON {"items":[...]} one per entry, same order: {n, kind, author, title_ru, title_en, english_established, pub_year, ban_year, reason, note_en}.
- kind: "book" for a titled work/edition entry; "same_as_previous" if the entry is "То же" / a further edition or reprint of the preceding title (skip it); "all_works" if it says "Все произведения" / blanket ban of an author's output; "other" if it is not a book (periodical, newspaper issue, list).
- author: full name in natural Latin transliteration, "First Last" (use the biography line for first name and patronymic-free form, e.g. "Nikolai Agnivtsev"; established English spellings like "Yevgeny Zamyatin", "Isaac Babel" preferred); for pseudonym entries use the pseudonym. null if unclear.
- title_ru: the title in Russian (no subtitle clutter, no trailing period). title_en: a transliterated/romanised title if no English edition title exists ("Tvoi narkomy u tebya doma"), or the established English title if there is one; english_established = true ONLY for an established published English title.
- pub_year: year of publication of the first edition listed in this entry; null if absent.
- ban_year: the EARLIEST year of a Glavlit list/index/order named in THIS entry's own status line (Св. указатель/Св. список/Список/Приказ dates before "Возвр."); NOT the publication year, NOT the return/rehabilitation year. null if the entry has no status line in the text given.
- reason: slug from ${REASONS.join(', ')} (political unless the text says otherwise).
- note_en: ONE English sentence: "Listed by Glavlit (…years) for withdrawal from libraries and the book trade; returned to circulation in YYYY." Only facts from the text; omit the return clause if none; null for non-book kinds.`

async function extract(i: number, es: Entry[]): Promise<Item[]> {
  const key = `${i}`
  if (cache[key]) return cache[key]
  const res = await openai.chat.completions.create({
    ...OPENAI_NO_REASONING, model: OPENAI_STRONG, temperature: 0, response_format: { type: 'json_object' },
    messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: 'Return JSON.\n' + JSON.stringify(es.map((e) => ({ n: e.n, author_hint_ru: e.authorHint, text: e.ctx }))) }],
  })
  const items = (JSON.parse(res.choices[0]?.message?.content ?? '{}').items ?? []) as Item[]
  cache[key] = items
  writeFileSync(CACHE, JSON.stringify(cache))
  return items
}

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim()
async function main() {
  const entries = parse()
  console.log(`parsed ${entries.length} numbered entries (last #${entries[entries.length - 1].n})`)
  const rows: unknown[] = [], review: unknown[] = []
  const dropped: Record<string, number> = {}
  const seen = new Set<string>()
  const authorByHint = new Map<string, string>() // continuation entries ("N. Title…") belong to the current author block
  const GENERIC = /^(рассказы|стихи|стихотворения|избранное|избранные (произведения|рассказы|стихи)|сочинения|повести|поэмы|пьесы|однотомник|собрание сочинений|роман|повесть|стихотворения и поэмы)(?![а-яё])/i
  for (let i = 0; i < entries.length; i += CHUNK) {
    const part = entries.slice(i, i + CHUNK)
    const items = await extract(i / CHUNK, part)
    const byN = new Map(items.map((x) => [x.n, x]))
    for (const e of part) {
      const it = byN.get(e.n)
      let carried = false
      if (!it) { dropped.no_item = (dropped.no_item ?? 0) + 1; continue }
      if (it.author) authorByHint.set(e.authorHint, it.author)
      else if (it.kind === 'book') { carried = true; it.author = authorByHint.get(e.authorHint) ?? null } // NOT reliable: authorless collections are sorted by title, so carrying the previous author mis-attributes them
      if (it.kind !== 'book') { dropped[it.kind] = (dropped[it.kind] ?? 0) + 1; continue }
      if (!it.title_ru || !it.author) { dropped.no_title_or_author = (dropped.no_title_or_author ?? 0) + 1; continue }
      if (norm(it.title_ru).split(' ').filter((t) => t.length > 3).some((t) => !norm(e.ctx).includes(t.slice(0, Math.max(4, t.length - 2))))) { dropped.not_in_source = (dropped.not_in_source ?? 0) + 1; continue }
      if (GENERIC.test(it.title_ru.trim()) && it.title_ru.trim().split(/\s+/).length <= 3) { dropped.generic_title = (dropped.generic_title ?? 0) + 1; continue }
      const k = norm(it.title_ru) + '|' + norm(it.author)
      if (seen.has(k)) { dropped.duplicate = (dropped.duplicate ?? 0) + 1; continue }
      seen.add(k)
      const row = {
        key: `SU-blum-${e.n}`, country_code: 'SU', year: it.ban_year, scope_slug: 'government', action_type: 'banned', ban_status: 'historical',
        reason_slug: REASONS.includes(it.reason) ? it.reason : 'political',
        title: it.title_en || it.title_ru, title_native: it.title_ru, title_english_meaningful: it.english_established ? it.title_en : null,
        authors: [{ display_name: it.author }], author_check: true,
        description_ban: `${it.note_en ?? 'Listed by Glavlit for withdrawal from libraries and the book trade.'} (Source: A. V. Blum, index of Soviet censorship, 2003.)`,
        source_url: SOURCE_URL, source_name: SOURCE_NAME, source_type: 'reference', region: null, institution: null,
        _raw: { blum_n: e.n, pub_year: it.pub_year },
      }
      ;(it.ban_year && !carried ? rows : review).push({ ...row, _raw: { ...row._raw, author_uncertain: carried } })
    }
  }
  const file = `data/ussr-blum-glavlit-${today}.json`
  writeFileSync(file, JSON.stringify({ built: today, source: SOURCE_NAME, dropped, rows, review }, null, 1))
  console.log(`wrote ${file}: ${rows.length} rows (ban year from list), ${review.length} in review; dropped`, dropped)
}
main().catch((e) => { console.error(e); process.exit(1) })
