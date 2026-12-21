/**
 * Japan 1923–1945 — banned books held by the Imperial Library (NDL) — Stap 0 builder.
 *
 * Source: Ōtsuka Nanae, "国立国会図書館所蔵『発禁図書函号目録』（安寧ノ部・風俗ノ部）",
 * 参考書誌研究 77 (2016), Table (本表), NDL Digital Collections pid 10205753 (internet-published).
 * Local copy (not committed): data/source-research/japan-ndl-hakkogo-honpyo.pdf
 *
 * The table is a facing-page spread: the LEFT (odd) page carries title / author / publisher /
 * year, the RIGHT (even) page carries 函號 + 番號 + 禁止年月日 + shelf marks. Rows are matched by
 * order; the left page is parsed by an LLM that must return exactly as many entries as the right
 * page has rows (retry once, else the page is flagged). The LLM also supplies romaji, an English
 * title, and — for translated foreign works — the original author/title in English.
 *
 * Output: data/japan-hakkin-<date>.json (stage-0 seed for scripts/_import_bbw_quickwins_*.ts --seed=…)
 * Resumable: per-page LLM results cached in data/source-research/japan-llm-cache.json.
 *
 * Usage:
 *   npx tsx --env-file=.env.local scripts/build-japan-hakkin-stage0.ts --pages=1-6     # pilot
 *   npx tsx --env-file=.env.local scripts/build-japan-hakkin-stage0.ts                  # all 77 spreads
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import OpenAI from 'openai'
import { OPENAI_STRONG, OPENAI_NO_REASONING } from '../src/lib/llm-models'

const PDF = 'data/source-research/japan-ndl-hakkogo-honpyo.pdf'
const CACHE = 'data/source-research/japan-llm-cache.json'
const SOURCE_URL = 'https://dl.ndl.go.jp/pid/10205753'
const SOURCE_NAME =
  'Ōtsuka Nanae, 国立国会図書館所蔵『発禁図書函号目録』（安寧ノ部・風俗ノ部）, 参考書誌研究 77 (National Diet Library, 2016)'
const today = new Date().toISOString().slice(0, 10)

const arg = (n: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1]
const pagesArg = arg('pages') // e.g. 1-6 (left-page numbers; each spread = n, n+1)
const [pFrom, pTo] = pagesArg ? pagesArg.split('-').map(Number) : [1, 153]

const pageText = (n: number) =>
  execFileSync('pdftotext', ['-f', String(n), '-l', String(n), '-layout', PDF, '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })

// ── right page ───────────────────────────────────────────────────
const ERA_BASE: Record<string, number> = { 明治: 1867, 大正: 1911, 昭和: 1925, 明: 1867, 大: 1911, 昭: 1925 }
interface Right { kind: '禁安' | '禁風'; vol: number; no: number; dateRaw: string; year: number | null; era: string | null; eraInferred: boolean }
let lastEra = '昭和'
function parseRight(text: string): Right[] {
  const out: Right[] = []
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*(禁[安風])\s*(\d+)\s+(\d+)\s+(.*)$/)
    if (!m) continue
    const rest = m[4].trimStart()
    const d = rest.match(/^(?:[〔［[]?(明治|大正|昭和|明|大|昭)[〕］\]]?\s*)?(\d{1,2})\s*\.(?:\s*\.)?/)
    let year: number | null = null; let era: string | null = null; let inferred = false; let raw = ''
    if (d) {
      raw = rest.split(/\s{2,}/)[0].trim()
      era = d[1] ? (d[1].length === 1 ? { 明: '明治', 大: '大正', 昭: '昭和' }[d[1]]! : d[1]) : null
      if (!era) { era = lastEra; inferred = true } else lastEra = era
      year = ERA_BASE[era] + Number(d[2])
    }
    out.push({ kind: m[1] as '禁安' | '禁風', vol: Number(m[2]), no: Number(m[3]), dateRaw: raw, year, era, eraInferred: inferred })
  }
  return out
}

// ── left page via LLM ────────────────────────────────────────────
interface Entry {
  title_ja: string; subtitle_ja: string | null; series_ja: string | null
  author_ja: string | null; publisher_ja: string | null; pub_year: number | null
  title_romaji: string; title_en: string
  is_translation: boolean; original_author_en: string | null; original_title_en: string | null
  author_en: string | null; confidence: 'high' | 'medium' | 'low'; non_book: boolean
}
const SYSTEM = `You convert one left-hand page of a Japanese pre-war censorship catalogue (発禁図書函号目録: books banned 1923–1945 under the Publishing Law) into JSON.
Each entry in the table is one book: 書名 (title; sub-title in （）, series in 〔〕), 著編者 (author/editor/translator), 出版地, 発行所 (publisher), 出版年 (Taishō/Shōwa/Meiji year), format, volumes, edition, price. Cells wrap over several lines; header lines and page numbers are not entries.
Return {"entries":[...]} with EXACTLY the number of entries requested, in page order (top to bottom). Fields per entry:
title_ja (main title only, as printed), subtitle_ja, series_ja, author_ja (as printed incl. 著/訳/編), publisher_ja,
pub_year (Gregorian integer; Meiji N=1867+N, Taishō N=1911+N, Shōwa N=1925+N; null if absent),
title_romaji (modified Hepburn, with macrons, words spaced, capitalised first word and proper nouns),
title_en (a faithful English translation of the title, not a gloss of the romaji),
is_translation (true if the work is a Japanese translation of a foreign work),
original_author_en / original_title_en (for translations of well-known foreign works: the original author's usual English name and the work's usual English title; null if unsure),
author_en (the author in Western order "Given Family", Hepburn without macrons for a Japanese author; for a translation, the foreign original author; null if no author or no reasonable reading),
confidence ("high" only if title and author readings are certain; "low" if the author's name reading is a guess or the OCR looks damaged),
non_book (true for periodicals, handbills, single-sheet items, or collections that are clearly not a book).
Never invent a bibliographic fact; use null instead.`

const openai = new OpenAI()
const cache: Record<string, Entry[] | { flagged: string }> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}

async function parseLeft(n: number, nRows: number, left: string): Promise<Entry[] | { flagged: string }> {
  const key = String(n)
  if (cache[key]) return cache[key]
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await openai.chat.completions.create({
      ...OPENAI_NO_REASONING, model: OPENAI_STRONG, temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: `The page has exactly ${nRows} entries${attempt ? ` (your previous answer had the wrong count — return exactly ${nRows})` : ''}.\n\n${left}` },
      ],
    })
    const arr = (JSON.parse(res.choices[0]?.message?.content ?? '{}').entries ?? []) as Entry[]
    if (arr.length === nRows) { cache[key] = arr; writeFileSync(CACHE, JSON.stringify(cache)); return arr }
  }
  cache[key] = { flagged: `left/right count mismatch (expected ${nRows})` }
  writeFileSync(CACHE, JSON.stringify(cache))
  return cache[key]
}

// No reliable reading of the author's name: keep the Japanese name instead of 'Anonymous'
// (never for translations — there the printed name is the translator/editor).
function jaAuthors(e: Entry): { display_name: string }[] {
  if (e.is_translation || !e.author_ja) return [{ display_name: 'Anonymous' }]
  const names = e.author_ja
    .replace(/[（(][^）)]*[）)]/g, '')
    .split(/[、,､／/]/)
    .map((x) => x.replace(/(共著|共編|訳編|編著|編纂|著作|著者|[著訳編纂述作])+$/u, '').replace(/\s+/g, ' ').trim())
    .filter((x) => x && !/(社|書房|会|協会|會|研究所|調査所|聯盟|出版部|党|組合|同盟|部|局|院|所)$/u.test(x))
  return names.length ? names.map((n) => ({ display_name: n })) : [{ display_name: 'Anonymous' }]
}

async function main() {
  const rows: Record<string, unknown>[] = []
  const flagged: string[] = []
  let rowsTotal = 0
  for (let n = pFrom; n <= pTo; n += 2) {
    const right = parseRight(pageText(n + 1))
    rowsTotal += right.length
    const left = pageText(n)
    const parsed = await parseLeft(n, right.length, left)
    if ('flagged' in parsed) { flagged.push(`pages ${n}/${n + 1}: ${parsed.flagged}`); console.log(`⚠ ${n}: ${parsed.flagged}`); continue }
    parsed.forEach((e, i) => {
      const r = right[i]
      const latin = (x: string | null | undefined) => !!x && /^[\x20-\x7e\u00c0-\u024f]+$/.test(x)
      const title = (e.title_romaji && e.title_romaji.trim()) || (latin(e.title_ja) ? e.title_ja : null)
      if (!title) { flagged.push(`p${n} #${i + 1} ${e.title_ja}: no romanisation`); return }
      if (e.non_book || r.year === null) { flagged.push(`p${n} #${i + 1} ${e.title_ja}: ${e.non_book ? 'non-book' : 'no ban date'}`); return }
      const kind = r.kind === '禁安' ? '安寧ノ部 (public order)' : '風俗ノ部 (public morals)'
      const authorEn = e.is_translation ? (e.original_author_en ?? e.author_en) : e.author_en
      rows.push({
        key: `JP-${r.kind}-${r.vol}-${r.no}`,
        country_code: 'JP', year: r.year, scope_slug: 'government', action_type: 'banned', ban_status: 'historical',
        reason_slug: r.kind === '禁安' ? 'political' : 'sexual',
        title, title_native: e.title_ja,
        // cross-language match signal ONLY for translations with a known original title; a self-made English gloss
        // of a Japanese title must never drive a match (e.g. 'Utopia')
        title_english_meaningful: e.is_translation ? e.original_title_en : null,
        authors: authorEn ? [{ display_name: authorEn }] : jaAuthors(e),
        author_check: !!authorEn && e.confidence === 'high',
        description_ban:
          `Banned in Japan by the Home Ministry (内務省) under the Publishing Law (出版法) as ${kind}; ban date ${r.dateRaw}${r.eraInferred ? ` (era inferred: ${r.era})` : ''}. ` +
          `Listed in the Imperial Library's 発禁図書函号目録 (函號 ${r.kind} ${r.vol}, no. ${r.no}), transcribed by Ōtsuka Nanae (NDL, 2016).`,
        source_url: SOURCE_URL, source_name: SOURCE_NAME, source_type: 'academic', region: null, institution: null,
        // extras kept for review (ignored by the importer)
        _ja: { author: e.author_ja, publisher: e.publisher_ja, pub_year: e.pub_year, subtitle: e.subtitle_ja, series: e.series_ja, confidence: e.confidence, is_translation: e.is_translation, title_en_literal: e.title_en },
      })
    })
    console.log(`spread ${n}/${n + 1}: ${right.length} rows`)
  }
  const file = `data/japan-hakkin-${today}${pagesArg ? '-pilot' : ''}.json`
  writeFileSync(file, JSON.stringify({ built: today, source: SOURCE_NAME, rows_total_right: rowsTotal, flagged, rows }, null, 1))
  console.log(`\nwrote ${file}: ${rows.length} rows (right-page rows ${rowsTotal}); flagged ${flagged.length}`)
  flagged.slice(0, 20).forEach((f) => console.log('  -', f))
}
main().catch((e) => { console.error(e); process.exit(1) })
