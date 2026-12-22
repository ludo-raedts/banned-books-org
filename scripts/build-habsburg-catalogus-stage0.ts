/**
 * Habsburg "Catalogus librorum a Commissione Caes. Reg. Aulica prohibitorum" (Editio nova, Vienna:
 * Kaliwoda, 1774) — Stap 0 builder (READ-ONLY, no DB).
 *
 * The cumulative printed catalogue of the Vienna Bücher-Zensur-Hofkommission: every title prohibited
 * in the Habsburg hereditary lands and still on the list in 1774. One alphabet A–Z (title keyword
 * first), plus a "Nachtrag". The catalogue gives NO date of prohibition per title → ban_year is null;
 * the only honest date is "listed as prohibited in the 1774 edition" (terminus ante quem).
 *
 * Source: Wienbibliothek im Rathaus, urn:nbn:at:AT-WBR-45513, Public Domain Mark 1.0
 *   https://www.digital.wienbibliothek.at/content/titleinfo/1444087   (IIIF: /i3f/v20/1444087/manifest)
 * NOT used: Bachleitner's database (zensur.univie.ac.at) and the Kasseler Liste.
 *
 * Framing: state censorship (register framing 'repression') → REGISTER layer, never books/bans.
 *
 *   python3 scripts/fetch-habsburg-catalogus-pages.py                 # IIIF → pages/c005…c359.jpg
 *   TESSDATA_PREFIX=… python3 scripts/ocr-habsburg-catalogus.py      # pages/c*.jpg → ocr-a.txt, ocr-b.txt
 *   npx tsx --env-file=.env.local scripts/transcribe-habsburg-catalogus-llm.ts   # pages → llm-<model>.txt
 *   npx tsx scripts/build-habsburg-catalogus-stage0.ts
 *
 * Output: data/at-catalogus-1774/stage0-<date>.json + summary-<date>.md (stage0-sample-… when fewer
 * than 300 pages are on disk). Rows with review_reasons should be checked against the scan.
 *
 * Printed entry forms (see summary): title-headed with inverted article/adjective in parentheses
 * ("Himmelsweg (der wahre) ein bewährtes Recept …"), author-headed in the genitive/with forenames in
 * parentheses ("Abeln (Fried. Sophia) das eroberte Schlesien"), "— —" ditto entries repeating the
 * headword, and cross-references ("Angelika. sieh Geschichte."). Imprint = place + year + format
 * ("Frankf. und Leipzig 1747. in 8."), often without place or year.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { flagValue } from './lib/cli'

const DIR = 'data/source-research/habsburg-catalogus-1774'
const OUT = flagValue('out') ?? 'data/at-catalogus-1774' // --out=<dir> for trial runs on a partial download
const today = new Date().toISOString().slice(0, 10)
const EDITION_YEAR = 1774
// Primary text: the vision-model transcription (scripts/transcribe-habsburg-catalogus-llm.ts). Pass
// --input=ocr-a.txt to parse the tesseract layout instead. ocr-b.txt (tesseract) always cross-checks years.
const INPUT = flagValue('input') ?? 'llm-gpt-6-sol.txt'

type Kind = 'book' | 'periodical' | 'blanket' | 'xref'
type Lang = 'de' | 'fr' | 'la' | 'it' | 'en' | 'other'
interface Row {
  edition: string
  section: 'main' | 'nachtrag'
  kind: Kind
  language: Lang
  headword: string | null
  printed_author: string | null
  author_display: string | null
  author_hint: string | null // "von/par/di <Name>" inside the title: unverified, never used as author_display
  title: string // as printed (long s normalised, hyphenation rejoined)
  title_natural: string // inversion undone, ditto headword restored — the string to slug for matching
  imprint: string | null
  pub_place: string | null
  pub_year: number | null
  format: string | null
  ban_year: null // the catalogue gives no per-title date
  listed_in_edition: number
  note: string | null
  see: string | null
  canvas: number
  printed_page: number | null
  source_url: string
  raw: string
  ocr_noisy: boolean
  noise_reasons: string[]
  year_confirmed: boolean | null // pass-A year also read by pass B (null = no year)
  sample_edge: boolean // entry may be cut by a page that is not in the sample
  skip_reason: string | null
  review_reasons: string[]
}

const trim = (s: string) => s.replace(/\s+/g, ' ').trim()
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

/** OCR normalisation that does not guess letters: long s, dash runs, spacing around punctuation. */
function norm(s: string): string {
  return trim(
    s
      .replace(/ſ/g, 's')
      .replace(/^([—–\- ]*)([a-zäöü][^()]{2,40}\))/, '$1($2') // inverted adjective whose "(" the OCR dropped
      .replace(/[«»]/g, '-')
      .replace(/\s+([,.;:)])/g, '$1')
      .replace(/\(\s+/g, '(')
      .replace(/\bC\(\s*/g, '(')
      .replace(/([a-zäöü])\s?[-:]\s(in\s?\d)/g, '$1. $2')
      .replace(/(\d{4})\s?[-:;«»,]+\s?(in)\b/gi, '$1. $2')
      .replace(/\b[1I]n\s?(\d|fol)/g, 'in $1')
      .replace(/\b10 (\d{1,2})\b/g, 'in $1'),
  )
}

const DITTO = /^[\-—–=~_.“”"'‘’,]*[\-—–=]{1,4}[“”"'‘’]?\s*[\-—–=]{1,4}\s*/
const FORMAT = /\bin\s?(fol(?:io)?|2|4|8|12|16|18|24|32)(?:vo|to|mo|o)?\b[.,;:+»«-]*/i
const YEAR = /\b(1[4-7]\d\d)\b/g
const XREF = /\b(?:[Ss]ieh|[Ss]iehe|[Vv]ide|[Vv]id\.|[Vv]oyez)\s+(.{2,80}?)\.?\s*$/
const PARTICLE = /^(?:a|ab|de|du|des|von|van|der|della|del|di|le|la|d'|l')$/i
const ARTICLE = /^(?:der|die|das|des|dem|den|ein|eine|einer|eines|le|la|les|l'|un|une|il|lo|gli|i|the|an?)$/i
const PERIODICAL = /\b(journal|zeitung|zeitungen|wochenschrift|monatsschrift|wochenblatt|w[öo]chentlich|magazin|gazette|gazetier|mercure|nouvelles (?:ecclesiastiques|litteraires)|bibliothek \(|bibliotheque (?:raisonn|germanique|britannique|universelle)|acta eruditorum|anzeigen|intelligenzblatt|correspondance litteraire|st[üu]ck(?:e|en)?\b)/i

const STOP: Record<Exclude<Lang, 'other'>, RegExp> = {
  de: /\b(der|die|das|und|von|oder|zu|den|des|dem|ein|eine|einer|über|aus|mit|durch|nebst|wie|welche|sieh|für|auf|vom|zur|zum|ist|nicht)\b/gi,
  fr: /\b(le|la|les|du|des|et|ou|sur|par|pour|avec|dans|une?|aux?|qui|traduit|traduite|histoire|lettres|memoires|oeuvres|tomes?|parties)\b|\b[dl]'/gi,
  la: /\b(sive|seu|ad|cum|per|ex|auctore|authore|libri?|opus|opera|eius|ejus|quae|quibus|et|de)\b|[a-z]{3,}(?:orum|arum|ibus|tionis|tiones|icum|icae)\b/gi,
  it: /\b(di|del|della|delle|dei|degli|il|ovvero|overo|con|nel|nella|che|divisa|sei|vita|lettere)\b/gi,
  en: /\b(the|of|and|or|with|by|history|letters|works|two|being|his|an?)\b/gi,
}
function detectLang(s: string): Lang {
  let best: Lang = 'other'
  let top = 0
  for (const [l, re] of Object.entries(STOP) as [Exclude<Lang, 'other'>, RegExp][]) {
    const n = (s.match(re) ?? []).length * (l === 'la' ? 0.8 : 1)
    if (n > top) { top = n; best = l }
  }
  return top >= 1 ? best : 'other'
}

function noise(raw: string, pubYear: number | null, yearConfirmed: boolean | null): string[] {
  const r: string[] = []
  if (/[<>|\\{}*^~_@#$%+=]|[“”"]\w|\w["“”]\w/.test(raw)) r.push('junk-char')
  const toks = raw.split(/\s+/)
  const mixed = toks.filter((t) => /[A-Za-zäöü]\d|\d[A-Za-zäöü]/.test(t) && !/^\d{1,2}(te[rnms]?|ter|ten|tes|me|eme|e)\b/i.test(t) && !/^in\d/.test(t))
  if (mixed.length) r.push('digit-letter-mix')
  if (toks.filter((t) => /^[b-hj-zB-HJ-Z]$/.test(t)).length >= 2) r.push('stray-letters')
  if (/(?:^|\s)[A-ZÄÖÜ]?[a-zäöü]*[A-ZÄÖÜ]{1}[a-zäöü]+[A-ZÄÖÜ][a-zäöü]*/.test(raw.replace(/\b(?:Mc|Mac|De|Du|La|Le|St)[A-Z]/g, ''))) r.push('case-mix')
  if (pubYear !== null && yearConfirmed === false) r.push('year-unconfirmed')
  const ys = [...raw.matchAll(/\b(\d{4})\b/g)].map((m) => +m[1])
  if (ys.some((y) => y > EDITION_YEAR || y < 1450)) r.push('year-out-of-range')
  if (!FORMAT.test(raw) && !XREF.test(raw)) r.push('no-format')
  return r
}

interface Parsed { title: string; imprint: string | null; place: string | null; year: number | null; format: string | null; note: string | null; see: string | null }
function parseBody(t0: string): Parsed {
  let t = t0
  let see: string | null = null
  let note: string | null = null
  let format: string | null = null
  let tail = ''
  const fm = FORMAT.exec(t)
  if (fm) {
    // the FIRST format token closes the main imprint ("… 1744. in 8. Auch … London 1736. in 8." → note)
    format = fm[1].toLowerCase().startsWith('fol') ? 'fol' : fm[1]
    tail = trim(t.slice(fm.index + fm[0].length)).replace(/^[.,;\s-]+/, '')
    t = trim(t.slice(0, fm.index))
  }
  const xm = XREF.exec(tail || t)
  if (xm) {
    see = trim(xm[1]).replace(/[.,;]+$/, '')
    if (tail) tail = trim(tail.slice(0, xm.index))
    else t = trim(t.slice(0, xm.index))
  }
  if (tail) note = tail.replace(/^[°*·.,;\s-]+|[.,;\s-]+$/g, '') || null
  // year: last plausible year in the remaining text
  let year: number | null = null
  let yIdx = -1
  for (const m of t.matchAll(YEAR)) {
    const y = +m[1]
    if (y >= 1450 && y <= EDITION_YEAR) { year = y; yIdx = m.index ?? -1 }
  }
  let title = t
  let imprint: string | null = null
  let place: string | null = null
  if (year !== null && yIdx > -1 && yIdx > t.length - 14) {
    const before = t.slice(0, yIdx)
    // place = the last clause before the year: after ". " / ", " / ") ", starting with a capital or a preposition
    const pm = /(?:^|[.,;)]\s+)((?:(?:à|a|in|zu|im|en|aux?)\s+(?:la\s+|le\s+)?)?[A-ZÄÖÜ][\wäöüßéèáí'-]*\.?(?:\s+(?:und|&|et|e|u\.)\s+[A-ZÄÖÜ][\wäöüßéèáí'-]*\.?|\s+(?:am|an der|in|sur|bey|bei)\s+[A-ZÄÖÜ][\wäöüßéèáí'-]*\.?){0,2})\s*,?\s*$/.exec(before)
    if (pm && pm[1].split(/\s+/).length <= 6) {
      place = pm[1]
      const cut = before.length - pm[0].length + (pm[0].length - pm[0].replace(/^[.,;)]\s+/, '').length)
      title = trim(before.slice(0, cut))
      imprint = trim(`${place} ${year}`)
    } else {
      title = trim(before)
      imprint = String(year)
    }
  }
  title = title.replace(/[.,;:\s-]+$/, '')
  return { title, imprint, place, year, format, note, see }
}

/** "Head (paren) rest": author-headed vs inverted article/adjective. */
function splitHead(title: string): { author: string | null; printed: string | null; natural: string; headword: string } {
  const m = /^([A-ZÄÖÜ][\wäöüßéèæœ'-]+)\s*\(([^)]{1,40})\)\s*(.*)$/.exec(title)
  if (!m) return { author: null, printed: null, natural: title, headword: fold(title).split(' ')[0] ?? '' }
  const [, head, paren, rest] = m
  const p = trim(paren)
  const first = p.split(/\s+/)[0]
  const nameLike = (/^[A-ZÄÖÜ]/.test(first) && !ARTICLE.test(first)) || /^(?:a|ab|da|de|du|von|van)\s+[A-ZÄÖÜ]/.test(p)
  if (nameLike) {
    // German genitive on both parts ("Hildebrands (Wolfgangs)") → undo it; Latin genitives stay as printed
    const german = /s$/.test(head) && /s$/.test(p)
    const author = german ? `${p.slice(0, -1)} ${head.slice(0, -1)}` : `${p} ${head}`
    return { author: trim(author), printed: `${head} (${p})`, natural: rest, headword: fold(head) }
  }
  const cap = p.charAt(0).toUpperCase() + p.slice(1)
  return { author: null, printed: null, natural: trim(`${cap} ${head} ${rest}`), headword: fold(head) }
}

const AUTHOR_HINT = /\b(?:von|par|durch|di|del|by|auctore|authore|autore|per)\s+((?:(?:M\.|Mr\.|Mad\.|Hrn\.|Herrn|P\.|D\.|Dr\.|l'Abb[eé]|Abb[eé])\s+)*(?:(?:de|du|von|van)\s+)?[A-ZÄÖÜ][\wäöüßéè'-]+\.?(?:\s+(?:de|du|von|van|della)\s+[A-ZÄÖÜ][\wäöüßéè'-]+|\s+[A-ZÄÖÜ][\wäöüßéè'-]+\.?){0,2})/

// ── read OCR ────────────────────────────────────────────────────────────────
const manifest = JSON.parse(readFileSync(`${DIR}/manifest.json`, 'utf8'))
const canvases: { label: string; images: { resource: { service: { '@id': string } } }[] }[] = manifest.sequences[0].canvases
const NACHTRAG_FROM = 351 // manifest structure "Nachtrag" = canvases 351–359
const pagesA = readFileSync(`${DIR}/${INPUT}`, 'utf8').split('\f')
const pagesB = new Map(readFileSync(`${DIR}/ocr-b.txt`, 'utf8').split('\f').map((p) => { const [h, ...r] = p.split('\n'); return [h.trim(), r.join('\n')] as const }))

// wording checked by eye against the scan (these rows carry a whole-category ban, so they must be exact)
const CHECKED_AGAINST_SCAN: Record<number, [string, string]> = { 117: ['wie sie Namen haben, verboten', 'wie sie Namen haben, verbothen'] }

const rows: Row[] = []
let leadInFragments = 0
let prevCanvas = -99
let cur: { text: string; canvas: number; ditto: boolean; edge: boolean } | null = null
let head: { headword: string; headWord1: string; author: string | null; printed: string | null } | null = null
const yearsA = new Map<number, { row: Row; year: number }[]>()

function flush(edge = false) {
  if (!cur) return
  let raw = norm(cur.text)
  const canvas = cur.canvas
  const fix = CHECKED_AGAINST_SCAN[canvas]
  if (fix) raw = raw.replace(fix[0], fix[1])
  const body = cur.ditto ? trim(raw.replace(DITTO, '')) : raw
  const p = parseBody(body)
  let author: string | null = null
  let printed: string | null = null
  let natural = p.title
  let headword: string | null = null
  const orphanDitto = cur.ditto && !head // head entry is on a page outside the sample
  if (orphanDitto) {
    natural = p.title
  } else if (cur.ditto && head) {
    headword = head.headword
    if (head.author) { author = head.author; printed = head.printed; natural = p.title }
    else {
      const pm = /^\(([^)]{1,40})\)\s*(.*)$/.exec(p.title)
      natural = pm ? trim(`${pm[1].charAt(0).toUpperCase()}${pm[1].slice(1)} ${head.headWord1} ${pm[2]}`) : trim(`${head.headWord1} ${p.title}`)
    }
  } else {
    const h = splitHead(p.title)
    author = h.author; printed = h.printed; natural = h.natural; headword = h.headword
    head = { headword: h.headword, headWord1: p.title.split(/[\s(,.]/)[0], author: h.author, printed: h.printed }
  }
  const pureXref = !!p.see && !p.format && !p.year && fold(natural).split(' ').length <= 4
  // whole categories forbidden in one line ("Alle Gespräche …, wie sie immer Namen haben mögen, sind … verbothen")
  const blanket = /\balle\b/i.test(raw) && /\bverbot(?:h)?en\b/i.test(raw)
  if (blanket) {
    author = null
    printed = null
    natural = raw.replace(/^NB\.?\s*/, '')
    headword = fold(natural.replace(/^alle\s+/i, '')).split(' ')[0]
  }
  const hint = blanket ? null : AUTHOR_HINT.exec(natural)?.[1] ?? null
  const c = canvases[canvas - 1]
  const pageId = c.images[0].resource.service['@id'].split('/').pop()
  const row: Row = {
    edition: String(EDITION_YEAR),
    section: canvas >= NACHTRAG_FROM ? 'nachtrag' : 'main',
    kind: blanket ? 'blanket' : pureXref ? 'xref' : PERIODICAL.test(raw) ? 'periodical' : 'book',
    language: detectLang(natural),
    headword,
    printed_author: printed,
    author_display: author,
    author_hint: author ? null : hint,
    title: p.title,
    title_natural: natural.replace(/[.,;:\s-]+$/, ''),
    imprint: p.imprint,
    pub_place: p.place,
    pub_year: p.year,
    format: p.format,
    ban_year: null,
    listed_in_edition: EDITION_YEAR,
    note: p.note,
    see: p.see,
    canvas,
    printed_page: /^\d+$/.test(c.label) ? parseInt(c.label, 10) : null,
    source_url: `https://www.digital.wienbibliothek.at/content/pageview/${pageId}`,
    raw,
    ocr_noisy: false,
    noise_reasons: [],
    year_confirmed: null,
    sample_edge: cur.edge || edge,
    skip_reason: pureXref ? 'cross-reference' : orphanDitto ? 'ditto-head-outside-sample' : null,
    review_reasons: [],
  }
  // "Loccatelli (Petri) sieh Exorcismi" has nothing left once head and reference are split off
  if (row.kind === 'xref' && !row.title_natural) row.title_natural = row.printed_author ?? row.title
  if (fold(row.title_natural).length >= 3 || row.kind === 'xref') {
    rows.push(row)
    if (row.pub_year !== null) { const l = yearsA.get(canvas) ?? []; l.push({ row, year: row.pub_year }); yearsA.set(canvas, l) }
  }
  cur = null
}

const IS_TESSERACT = INPUT.startsWith('ocr')
// tesseract layout: tells per page whether it opens mid-entry and how many entries it starts
const layout = new Map(readFileSync(`${DIR}/ocr-a.txt`, 'utf8').split('\f').map((p) => {
  const [h, ...l] = p.split('\n')
  const body = l.filter((x) => x.trim() && !/^\s*[A-Z]\.?\s*$/.test(x))
  return [h.trim(), { opensMidEntry: /^ {8}/.test(body[0] ?? ''), firstLine: (body[0] ?? '').replace(/^[^\p{L}\d]+/u, '') }] as const
}))
const LETTER_HEADING = /^(?:(?:[A-Z]|u|und)\s?[.,]?\s*[-—–]?\s*){1,4}$|^Nachtrag\.?$/
const entryStarts = new Map<number, number>()
let tailDisagreements = 0

const append = (text: string) => {
  // rejoin line-end hyphenation (antiqua "-", Fraktur "=" read as - = « z)
  if (/[a-zäöüſ][-=«»]$/.test(cur!.text) && /^[a-zäöüſ]/.test(text)) cur!.text = cur!.text.slice(0, -1) + text
  else cur!.text += ' ' + text
}

for (const pg of pagesA) {
  const [hdr, ...lines] = pg.split('\n')
  const canvas = parseInt(hdr.replace(/\D/g, ''), 10)
  const contiguous = canvas === prevCanvas + 1
  if (!contiguous) { flush(true); head = null }
  else if (canvas === NACHTRAG_FROM) { flush(); head = null } // the supplement restarts the alphabet
  if (IS_TESSERACT) {
    // catchword / signature mark on the last line
    while (lines.length && /^\s*(?:[A-Z]{1,2}\s?\d?\s+)?\S{1,8}[-=«»]?\s*$/.test(lines[lines.length - 1]) && lines[lines.length - 1].trim().length < 12 && !FORMAT.test(lines[lines.length - 1]) && !/\d{4}/.test(lines[lines.length - 1])) lines.pop()
    if (lines.length) lines[lines.length - 1] = lines[lines.length - 1].replace(/\s+(?:[A-Z]{1,2}\s?\d\s+)?[A-ZÄÖÜ][a-zäöü]{0,6}[-=«»]\s*$/, '')
  }
  let sawEntry = contiguous && !!cur
  let first = true
  for (const line0 of lines) {
    const line = line0.replace(/\s+$/, '')
    let bare = line.trim()
    if (!bare || LETTER_HEADING.test(bare)) continue
    const indent = line.length - line.trimStart().length
    let tail = false
    if (!IS_TESSERACT && first) {
      // the model marks a page-opening tail with "…"; the tesseract layout catches unmarked ones
      const marked = /^(?:…|\.\.\.)/.test(bare)
      const layoutSays = layout.get(hdr.trim())?.opensMidEntry ?? false
      // neither signal is reliable on a capitalised line (both were seen on complete entries at the top of
      // a page): a tail needs a lowercase/digit start, or both the mark and the measured indentation
      const startsLower = /^(?:…|\.\.\.)?\s*[a-zäöü0-9]/.test(bare)
      // the model sometimes lowercases the first word of a complete entry ("… livre (le) à la mode");
      // tesseract's capital on the same letter wins
      const plain = bare.replace(/^(?:…|\.\.\.)\s*/, '')
      const inPrint = layout.get(hdr.trim())?.firstLine.charAt(0) ?? ''
      const lowercased = /^[a-zäöü]/.test(plain) && inPrint === plain.charAt(0).toUpperCase()
      if (lowercased) bare = plain.charAt(0).toUpperCase() + plain.slice(1)
      tail = !DITTO.test(bare) && !lowercased && (startsLower || (marked && layoutSays))
      if (marked !== layoutSays) tailDisagreements++
    }
    first = false
    bare = bare.replace(/^(?:…|\.\.\.)\s*/, '')
    if (!bare) continue
    const isDitto = !tail && DITTO.test(bare) && indent <= 2
    if (tail) {
      if (cur && sawEntry) append(bare)
      else leadInFragments++
    } else if (isDitto || indent === 0) {
      flush()
      cur = { text: bare, canvas, ditto: isDitto, edge: false }
      entryStarts.set(canvas, (entryStarts.get(canvas) ?? 0) + 1)
      sawEntry = true
    } else if (cur && sawEntry) {
      append(bare)
    } else {
      leadInFragments++ // tail of an entry that starts on a page outside the sample
    }
  }
  prevCanvas = canvas
}
flush(true)

// ── year cross-check against pass B (sequence alignment per page) ────────────
function lcsMatch(a: number[], b: number[]): boolean[] {
  const n = a.length, m = b.length
  const dp = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  const ok = new Array<boolean>(n).fill(false)
  let i = 0, j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) { ok[i] = true; i++; j++ } else if (dp[i + 1][j] >= dp[i][j + 1]) i++
    else j++
  }
  return ok
}
// a year counts as confirmed when either tesseract pass (different model, scale) read the same one
const pagesT = new Map(readFileSync(`${DIR}/ocr-a.txt`, 'utf8').split('\f').map((p) => { const [h, ...r] = p.split('\n'); return [h.trim(), r.join('\n')] as const }))
for (const [canvas, list] of yearsA) {
  const hdr = `@@ c${String(canvas).padStart(3, '0')}`
  const seen = [pagesB, pagesT].map((src) => lcsMatch(list.map((x) => x.year), [...(src.get(hdr) ?? '').matchAll(/\b(1[4-7]\d\d)\b/g)].map((m) => +m[1])))
  list.forEach((x, i) => { x.row.year_confirmed = seen.some((ok) => ok[i]) })
}
for (const r of rows) {
  r.noise_reasons = noise(r.raw, r.pub_year, r.year_confirmed)
  r.ocr_noisy = r.noise_reasons.some((x) => x !== 'no-format' && x !== 'year-unconfirmed') // those two are review hints, not damage
}

// hallucination guard: the words of an entry must show up in at least one independent tesseract
// reading of its page (or the next, for entries that run over)
const words = (t: string) => fold(t.replace(/ſ/g, 's').replace(/[-=«»]\n\s*/g, '')).split(' ').filter((w) => w.length >= 5 && !/^\d+$/.test(w))
const ocrWords = new Map<number, Set<string>>()
for (const src of [pagesB, pagesT]) for (const [hdr, text] of src) {
  const canvas = parseInt(hdr.replace(/\D/g, ''), 10)
  const set = ocrWords.get(canvas) ?? new Set<string>()
  for (const w of words(text)) set.add(w)
  ocrWords.set(canvas, set)
}
const unsupported = new Set<Row>()
for (const r of rows) {
  const w = words(r.raw)
  if (w.length < 3) continue
  const found = w.filter((x) => ocrWords.get(r.canvas)?.has(x) || ocrWords.get(r.canvas + 1)?.has(x)).length
  if (found / w.length < 0.4) unsupported.add(r)
}

// alphabet check: a head entry whose initial differs from both neighbouring head entries is misread or mis-split
const GROUP: Record<string, string> = { j: 'i', u: 'v', q: 'p', y: 'x', z: 'x' }
const initial = (r: Row) => { const c = (r.headword ?? '').charAt(0); return GROUP[c] ?? c }
const heads = rows.filter((r) => !DITTO.test(r.raw) && r.headword)
const outOfOrder = new Set<Row>()
for (let i = 1; i < heads.length - 1; i++) {
  const [a, b, c] = [initial(heads[i - 1]), initial(heads[i]), initial(heads[i + 1])]
  if (heads[i - 1].section === heads[i + 1].section && a === c && a !== b) outOfOrder.add(heads[i])
}
for (const r of rows) {
  r.review_reasons = [...(r.ocr_noisy ? r.noise_reasons.filter((x) => x !== 'no-format') : []), ...(r.year_confirmed === false ? ['year-unconfirmed'] : []), ...(outOfOrder.has(r) ? ['out-of-alphabet'] : []), ...(unsupported.has(r) ? ['not-seen-by-tesseract'] : [])]
  r.review_reasons = r.kind === 'blanket' && CHECKED_AGAINST_SCAN[r.canvas] ? [] : [...new Set(r.review_reasons)]
}

const FULL = pagesA.length >= 300
const suffix = `${FULL ? '' : 'sample-'}${today}`
mkdirSync(OUT, { recursive: true })
const file = `${OUT}/stage0-${suffix}.json`
writeFileSync(file, JSON.stringify(rows.map((r, i) => ({ seq: i + 1, ...r })), null, 1))

const n = rows.length
const cnt = (f: (r: Row) => boolean) => rows.filter(f).length
const pct = (x: number, d = n) => `${x} (${((100 * x) / d).toFixed(0)}%)`
const pagesN = pagesA.length
const entries = rows.filter((r) => r.kind !== 'xref')
const tally = (xs: string[]) => Object.entries(xs.reduce<Record<string, number>>((a, k) => { a[k] = (a[k] ?? 0) + 1; return a }, {})).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · ')
const line = (r: Row, i: number) => `${i + 1}. c${r.canvas} [${r.kind}/${r.language}${r.review_reasons.length ? `/${r.review_reasons.join(',')}` : ''}] ${r.author_display ? `{${r.author_display}} ` : ''}${r.title_natural} | ${r.imprint ?? '—'} | ${r.format ?? '—'}${r.note ? ` | note: ${r.note}` : ''}${r.see ? ` | see: ${r.see}` : ''}`
const md = [
  `# Habsburg Catalogus 1774 — stage-0 ${FULL ? 'FULL' : 'SAMPLE'} — ${today}`,
  `input ${INPUT} · pages ${pagesN} · parsed rows ${n} (${(n / pagesN).toFixed(1)}/page) · lead-in fragments dropped ${leadInFragments} · page-tail disagreements ${tailDisagreements}`,
  `kind: ${tally(rows.map((r) => r.kind))}`,
  `section: ${tally(rows.map((r) => r.section))}`,
  `language (non-xref): ${tally(entries.map((r) => r.language))}`,
  `ditto entries: ${cnt((r) => DITTO.test(r.raw))} · author-headed: ${cnt((r) => !!r.author_display)} · author hint in title: ${cnt((r) => !!r.author_hint)}`,
  `with year: ${pct(cnt((r) => r.pub_year !== null && r.kind !== 'xref'), entries.length)} · with place: ${pct(cnt((r) => !!r.pub_place), entries.length)} · with format: ${pct(cnt((r) => !!r.format), entries.length)}`,
  `year confirmed by a tesseract pass: ${pct(cnt((r) => r.year_confirmed === true), cnt((r) => r.pub_year !== null))}`,
  `ocr_noisy (heuristic): ${pct(cnt((r) => r.ocr_noisy))} · reasons: ${tally(rows.flatMap((r) => r.noise_reasons))}`,
  `rows to review: ${pct(cnt((r) => r.review_reasons.length > 0))} · ${tally(rows.flatMap((r) => r.review_reasons))}`,
  `sample-edge rows: ${cnt((r) => r.sample_edge)}`,
  '',
  ...(FULL ? ['## rows flagged for review (first 150)', ...rows.map((r, i) => ({ r, i })).filter((x) => x.r.review_reasons.length).slice(0, 150).map((x) => line(x.r, x.i))] : ['## rows', ...rows.map(line)]),
].join('\n')
writeFileSync(`${OUT}/summary-${suffix}.md`, md)
console.log(md.split('\n').slice(0, 13).join('\n'))
console.log('\nwrote', file)
