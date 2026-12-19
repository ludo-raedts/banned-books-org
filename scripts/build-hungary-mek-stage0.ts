/**
 * Hungary 1945–46 — "A fasiszta, szovjetellenes és antidemokratikus sajtótermékek jegyzéke"
 * (Lists I–IV, Prime Minister's Press Department) — Stap 0 builder (READ-ONLY, no DB).
 *
 * Basis: decree 530/1945 M.E. (26 Feb 1945), implementing art. 16 of the Moscow armistice:
 * fascist, anti-Soviet and anti-democratic printed matter had to be surrendered and pulped.
 * Source: Hungarian Electronic Library (MEK, "nem jogvédett"):
 *   I (1st ed. Szeged 1945)  https://www.mek.oszk.hu/16200/16201/16201.pdf
 *   I (2nd corrected, 1946)  https://www.mek.oszk.hu/16200/16202/16202.pdf
 *   II  (1945)               https://www.mek.oszk.hu/16200/16256/16256.pdf
 *   III (1946)               https://www.mek.oszk.hu/16200/16257/16257.pdf
 *   IV  (1946)               https://www.mek.oszk.hu/16200/16258/16258.pdf
 *
 * Framing: denazification register (cf. sbz-1946) → REGISTER layer, never books/bans.
 *
 *   for i in 16201 16202 16256 16257 16258; do
 *     curl -s -o data/source-research/hungary-mek/$i.pdf https://www.mek.oszk.hu/16200/$i/$i.pdf
 *     pdftotext -layout data/source-research/hungary-mek/$i.pdf data/source-research/hungary-mek/$i.txt; done
 *   npx tsx scripts/build-hungary-mek-stage0.ts
 *
 * Output: data/hu-mek/stage0-<date>.json + data/hu-mek/summary-<date>.md
 * OCR note: the text layers of 16201/16202/16258 contain letter-spaced noise ("Istv án"). Entries
 * with noise are flagged `ocr_noisy` and are NOT imported until re-OCR'd. List I: 16202 (the
 * corrected 2nd edition) is canonical; 16201 rows are only kept when absent from 16202.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const DIR = 'data/source-research/hungary-mek'
const today = new Date().toISOString().slice(0, 10)

type Kind = 'book' | 'periodical'
interface Row {
  edition: string
  kind: Kind
  language: 'hu' | 'de' | 'other'
  headword: string | null
  printed_author: string | null
  author_display: string | null
  title: string
  imprint: string | null
  pub_year: number | null
  ban_year: number
  note: string | null
  pdf_page: number
  source_file: string
  raw: string
  ocr_noisy: boolean
  skip_reason: string | null
}

const FILES: { id: string; edition: string; ban_year: number; canonical: boolean; ocr?: boolean }[] = [
  { id: '16202', edition: 'I', ban_year: 1945, canonical: true, ocr: true },
  { id: '16201', edition: 'I', ban_year: 1945, canonical: false },
  { id: '16256', edition: 'II', ban_year: 1945, canonical: true },
  { id: '16257', edition: 'III', ban_year: 1946, canonical: true },
  { id: '16258', edition: 'IV', ban_year: 1946, canonical: true, ocr: true },
]

const trim = (s: string) => s.replace(/\s+/g, ' ').trim()
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()

const HONORIFIC = /^(dr|v|vitéz|gr|br|ifj|id|özv|báró|gróf|tábornok|ezredes|prof|ny)\.?$/i
const SHORT_OK = new Set(['a', 'az', 'és', 'is', 'ki', 'ma', 'le', 'el', 'be', 'ne', 'ő', 'ez', 'át', 'ér', 'ég', 'ha', 'mi', 'ti', 'ön', 'én', 'te', 'ír', 'út', 'ül', 'só', 'tó', 'hó', 'nő', 'fű', 'jó', 'ív', 'év', 'ad', 'ah', 'ó', 'ö', 'ü', 'u', 'e', 'o', 'i', 'y', 'k', 'v', 's', 'der', 'die', 'das', 'zu', 'im', 'in', 'an', 'am', 'um', 'es', 'ein', 'la', 'le', 'il', 'di', 'de', 'du', 'et', 'un', 'da', 'se', 'si', 'ed', 'al', 'su', 'en', 'of', 'to', 'by', 'on', 'my', 'he', 'we', 'so', 'no', 'dr', 'fe', 'ré', 'ká', 'ny', 'sz', 'cz', 'zs', 'gy', 'ly', 'ty'])

/** Letter-spaced OCR noise: ≥3 consecutive 1–2-letter tokens, or an unknown 1–2-letter lowercase fragment after a word. */
function isNoisy(s: string): boolean {
  if (/(?:^|\s)\S{1,2}\s\S{1,2}\s\S{1,2}\s\S{1,2}(?:\s|$)/.test(s.replace(/[.,:;]/g, '')) && /(?:^|\s)[A-Za-zÁ-űá-ű]\s[A-Za-zÁ-űá-ű]\s[A-Za-zÁ-űá-ű]\s/.test(s)) return true
  const toks = s.split(/\s+/)
  for (let i = 0; i < toks.length - 1; i++) {
    if (/^[B-ZÁÉÍÓÖŐÚÜŰ]$/.test(toks[i]) && /^[a-záéíóöőúüű]{2,}/.test(toks[i + 1]) && i > 0) return true
    if (/^[b-zéáíóöőúüű]$/.test(toks[i]) && toks[i] !== 'é') return true
  }
  for (let i = 1; i < toks.length - 0; i++) {
    const t = toks[i]
    if (/^[a-záéíóöőúüű]{1,2}$/.test(t) && !SHORT_OK.has(t) && /[a-záéíóöőúüű]$/.test(toks[i - 1])) return true
  }
  return false
}

function despace(s: string): string {
  return s.replace(/\u00ad\s*/g, '')
}

function flipName(raw: string, lang: 'hu' | 'de' | 'other'): string {
  let n = trim(raw).replace(/\s*\((?:szerk|ford|összeáll)[^)]*\)\s*/gi, ' ').trim()
  if (!n) return n
  if (lang !== 'hu' || n.includes(',')) {
    const i = n.indexOf(',')
    if (i > -1) {
      const last = trim(n.slice(0, i))
      const first = trim(n.slice(i + 1)).replace(/,\s*$/, '')
      return trim(`${first} ${last}`)
    }
    return n
  }
  const toks = n.split(/\s+/).filter((t) => !HONORIFIC.test(t))
  if (toks.length === 2) return `${toks[1]} ${toks[0]}`
  return toks.join(' ') // 1 or ≥3 tokens: order ambiguous (Hungarian family-first) → keep as printed
}

function splitAuthors(prefix: string, lang: 'hu' | 'de' | 'other'): string[] {
  return prefix
    .split(/\s+(?:és|und|et|e)\s+|\s*[—–]\s*(?=[A-ZÁÉÍÓÖŐÚÜŰ])|\s*&\s*/)
    .map((p) => flipName(p, lang))
    .filter(Boolean)
}

const PLACE_YEAR = /(?:^|[.!?»”")\s])((?:Bp|Budapest|[A-ZÁÉÍÓÖŐÚÜŰ][a-záéíóöőúüű]{2,}(?:\s[a-záéíóöőúüű]+)?)\.?\s*,?\s*(?:1[89]\d\d|é\.\s?n\.|19\d\d))/

function parseEntry(text: string, lang: 'hu' | 'de' | 'other', prevAuthors: string[] | null) {
  let t = trim(despace(text))
  let inherited = false
  if (/^[—–-]\s/.test(t)) {
    t = t.replace(/^[—–-]\s*/, '')
    inherited = !!prevAuthors
  }
  let authors: string[] = []
  let printed: string | null = null
  if (inherited && prevAuthors) {
    authors = prevAuthors
  } else {
    const m = t.match(/^([^:]{3,80}?):\s+(\S.*)$/)
    if (m) {
      const pre = m[1]
      const w = pre.split(/\s+/)
      if (w.length <= 7 && !/\d/.test(pre) && !/[?!]/.test(pre) && /^[A-ZÁÉÍÓÖŐÚÜŰ]/.test(pre)) {
        printed = pre
        authors = splitAuthors(pre, lang)
        t = m[2]
      }
    }
  }
  let title = t
  let imprint: string | null = null
  const pm = PLACE_YEAR.exec(t.slice(Math.min(6, t.length)))
  let pubYear: number | null = null
  if (pm) {
    const idx = Math.min(6, t.length) + pm.index + (pm[0].length - pm[1].length)
    title = trim(t.slice(0, idx)).replace(/[.,;:\s]+$/, '')
    imprint = trim(t.slice(idx)).replace(/[.,;\s]+$/, '')
    const y = imprint.match(/\b(1[89]\d\d)\b/)
    if (y && parseInt(y[1], 10) <= 1946) pubYear = parseInt(y[1], 10)
  } else {
    title = trim(t).replace(/[.,;\s]+$/, '')
    const y = [...t.matchAll(/\b(1[89]\d\d)\b/g)].pop()
    if (y) pubYear = parseInt(y[1], 10)
  }
  return { authors, printed, title, imprint, pubYear, inherited }
}

const rows: Row[] = []
const problems: string[] = []

for (const f of FILES) {
  const full = readFileSync(`${DIR}/${f.id}${f.ocr ? '.ocr' : ''}.txt`, 'utf8') // ocr: scripts/ocr-hungary-mek.py
  const pages = full.split('\f')
  let section: { kind: Kind; lang: 'hu' | 'de' | 'other' } | null = null
  let cur: { text: string; page: number } | null = null
  let prevAuthors: string[] | null = null
  let stop = false
  let started = false // front matter (decree, preface) mentions the section names: ignore until the first book heading
  const out: Row[] = []

  const flush = () => {
    if (!cur || !section) { cur = null; return }
    const e = parseEntry(cur.text, section.lang, prevAuthors)
    if (e.authors.length) prevAuthors = e.authors
    else if (!e.inherited) prevAuthors = null
    if (e.title.length >= 2 && /[A-Za-zÁ-űá-ű]{2}/.test(e.title)) {
      const raw = trim(despace(cur.text))
      out.push({
        edition: f.edition,
        kind: section.kind,
        language: section.lang,
        headword: e.authors[0] ? fold(e.authors[0]).split(' ').pop() ?? null : fold(e.title).split(' ')[0] ?? null,
        printed_author: e.printed,
        author_display: e.authors.length ? e.authors.join(' & ') : null,
        title: e.title,
        imprint: e.imprint,
        pub_year: e.pubYear,
        ban_year: f.ban_year,
        note: null,
        pdf_page: cur.page,
        source_file: `${f.id}.pdf`,
        raw,
        ocr_noisy: isNoisy(raw),
        skip_reason: /röpirat|röplap|\bH\. ?ny\. ?n\b|\bFk\.|plakát|falragasz|\bfelhívás\b/i.test(raw) ? 'pamphlet/leaflet' : null,
      })
    }
    cur = null
  }

  pages.forEach((pg, pi) => {
    if (stop) return
    for (const line0 of pg.split('\n')) {
      if (stop) return
      const line = line0.replace(/\s+$/, '')
      const bare = line.trim()
      if (!bare) continue
      const up = bare.replace(/[\s.]+/g, '').toUpperCase()
      if (f.ocr) {
        const h = bare.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '')
        if (bare.length < 70) {
          if (/magyarnyelv\w*konyv/.test(h)) { flush(); started = true; section = { kind: 'book', lang: 'hu' }; continue }
          if (/nemet(nyelv)?\w*(konyv|muvek)/.test(h) && !/\d/.test(bare)) { flush(); if (started) section = { kind: 'book', lang: 'de' }; continue }
          if (/(olasz|francia|angol)\w*nyelv\w*(konyv|\s)?/.test(h) && /konyv|nyelv/.test(h) && bare === bare.toUpperCase()) { flush(); if (started) section = { kind: 'book', lang: 'other' }; continue }
          if (/idegennyelven\w*kiadott/.test(h)) { flush(); if (started) section = { kind: 'book', lang: 'de' }; continue }
          if (h === 'konyvek' && section) continue
          if (/^\d?(nemet|olasz|francia|egyeb|angol|spanyol)\w*$/.test(h) && bare.length < 25) continue
          if (started && (/(napilapokes|hirlapokes|hirlapok)\w*folyoirat/.test(h) || /^(i|ii|iii|iv|v)?idegennyelvufolyoirat/.test(h) || /^folyoiratok$/.test(h))) { flush(); section = { kind: 'periodical', lang: 'hu' }; continue }
          if (/^tartalom$/.test(h) || /^helyreigazitas/.test(h)) { flush(); stop = true; return }
        }
      }
      // section headings
      if (/^(MAGYAR(NYELVŰ|NYELVŰ)|MAGYARNYELVŰ|MAGYAR\s?NYELVŰ)K?.*(KÖNYV|MŰ|MÜ)/i.test(bare.replace(/\s+/g, '')) && bare === bare.toUpperCase() && bare.length < 60) { flush(); started = true; section = { kind: 'book', lang: 'hu' }; continue }
      if (/^M\s?AGYAR\s+NYELVŰ\s+K\s?Ö\s?N\s?Y\s?V/i.test(bare) && bare.length < 60) { flush(); started = true; section = { kind: 'book', lang: 'hu' }; continue }
      if (/^N\s?[ÉE]\s?M\s?E?T\s?\s?NYELV[ŰU]\s+(K\s?Ö\s?N\s?Y\s?V|M[ŰÜ]VEK)/i.test(bare) && bare.length < 60) { flush(); section = { kind: 'book', lang: 'de' }; continue }
      if (/^[IVX]+\.\s*Magyar\s?nyelvű\s+könyvek\.?$/i.test(bare)) { flush(); started = true; section = { kind: 'book', lang: 'hu' }; continue }
      if (/^[IVX]+\.\s*(Német|Francia|Olasz|Idegen)[^.]*könyvek\.?$/i.test(bare)) { flush(); section = { kind: 'book', lang: 'de' }; continue }
      if (/^[IVX]+\.\s*(Hírlapok|Folyóiratok)/i.test(bare)) { flush(); if (!started) continue; section = { kind: 'periodical', lang: 'hu' }; continue }
      if (/^(FRANCIA|OLASZ)/.test(bare) && /NYELVŰ KÖNYVEK/.test(bare)) { flush(); section = { kind: 'book', lang: 'other' }; continue }
      if (/^(HÍRLAPOK|M\s?AGYAR NYELVŰ H|NÉM\s?ET ÉS MÁS NYELVŰ H)/i.test(bare.replace(/\s+/g, ' ')) && bare === bare.toUpperCase() && bare.length < 70) { flush(); if (!started) continue; section = { kind: 'periodical', lang: 'hu' }; continue }
      if (/^FOLYÓIRATOK\.?$/.test(bare)) { flush(); if (!started) continue; section = { kind: 'periodical', lang: 'hu' }; continue }
      if (/^ZENEMŰVEK/i.test(bare) && bare === bare.toUpperCase() && bare.length < 30) { flush(); section = null; continue }
      if (/^(OLASZ NYELVŰ )?KÖNYVEK$/.test(bare) && section) { flush(); section = { kind: 'book', lang: /OLASZ/.test(bare) ? 'other' : section.lang }; continue }
      if (/HELYREIGAZ[ÍI]T[ÁA]S/i.test(bare.replace(/\s+/g, '')) && bare === bare.toUpperCase() && !/^\d/.test(bare)) { flush(); stop = true; return }
      if (/^TARTALOM[.:]?$/.test(bare)) { flush(); stop = true; return }
      if (!section) continue
      // noise: page numbers, roman numerals, single-letter dividers, section sub-heads
      if (/^[\d\-–—\s.]+$/.test(bare) && !/^[—–]/.test(bare)) continue
      if (/^[IVXLC]{1,6}\.?$/.test(bare)) continue
      if (/^[A-ZÁÉÍÓÖŐÚÜŰ]{1,2}\.?$/.test(bare)) continue
      if (/^(Magyar|Német|Francia|Egyéb|Idegen)\s+nyelven\.?$/i.test(bare)) continue
      const indent = line.length - line.trimStart().length
      const isDash = /^[—–■-]+\s/.test(bare)
      if (isDash || indent <= 2) {
        flush()
        cur = { text: isDash ? bare.replace(/^[—–■-]+\s*/, '— ') : bare, page: pi + 1 }
      } else if (cur) {
        // OCR files only (II/III keys are already in the DB and hash the raw text): rejoin line-end hyphenation
        if (f.ocr && /[a-záéíóöőúüű]-$/.test(cur.text) && /^[a-záéíóöőúüű]/.test(bare)) cur.text = cur.text.slice(0, -1) + bare
        else cur.text += ' ' + bare
      }
      // join soft-hyphen breaks
      if (cur && /\u00ad$/.test(cur.text)) cur.text = cur.text.replace(/\u00ad$/, '')
    }
  })
  flush()
  const label = f.canonical ? '' : ' (non-canonical 1st ed.)'
  console.log(`${f.id} ${f.edition}${label}: ${out.length} entries, books ${out.filter((r) => r.kind === 'book').length}, periodicals ${out.filter((r) => r.kind === 'periodical').length}, noisy ${out.filter((r) => r.ocr_noisy).length}`)
  rows.push(...(f.canonical ? out : out.map((r) => ({ ...r, note: 'first-edition-only' }))))
}

// List I: keep 16201 rows only when absent from the corrected 16202 (compare folded raw prefix)
const keyOf = (r: Row) => `${fold(r.author_display ?? '')}|${fold(r.title).slice(0, 40)}`
const canonI = new Set(rows.filter((r) => r.source_file === '16202.pdf').map(keyOf))
const final = rows.filter((r) => r.source_file !== '16201.pdf' || !canonI.has(keyOf(r)))
const droppedDup = rows.length - final.length

mkdirSync('data/hu-mek', { recursive: true })
const file = `data/hu-mek/stage0-${today}.json`
writeFileSync(file, JSON.stringify(final.map((r, i) => ({ seq: i + 1, ...r })), null, 1))
const clean = final.filter((r) => !r.ocr_noisy)
const by = (xs: Row[]) => xs.reduce<Record<string, number>>((a, r) => { const k = `${r.edition}/${r.kind}${r.ocr_noisy ? '/noisy' : ''}`; a[k] = (a[k] ?? 0) + 1; return a }, {})
const md = [
  `# Hungary MEK 1945–46 stage-0 — ${today}`,
  `rows ${final.length} (dropped ${droppedDup} 1st-edition duplicates) · clean ${clean.length} · noisy ${final.length - clean.length}`,
  '', '```', JSON.stringify(by(final), null, 1), '```', '',
  '## sample clean', ...clean.filter((r) => r.kind === 'book').slice(0, 25).map((r) => `- [${r.edition}] ${r.author_display ?? '—'} | ${r.title} | ${r.imprint ?? '—'} | ${r.pub_year ?? '—'}`),
  '', '## sample noisy', ...final.filter((r) => r.ocr_noisy).slice(0, 15).map((r) => `- [${r.edition}] ${r.raw.slice(0, 120)}`),
].join('\n')
writeFileSync(`data/hu-mek/summary-${today}.md`, md)
console.log(md.slice(0, 5000))
console.log('\nwrote', file, problems.length ? problems : '')
