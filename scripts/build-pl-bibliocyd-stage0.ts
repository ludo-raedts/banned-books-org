/**
 * Stage-0 for Poland 1951: the official "Wykaz książek podlegających niezwłocznemu wycofaniu"
 * (Centralny Zarząd Bibliotek, 1 Oct 1951; 2,482 entries in three sections), as far as it is
 * documented in the Biblioteka Jagiellońska exhibition catalogue "Stalinowski bibliocyd" (2017,
 * ed. A. Dróżdż) — ~185 exhibited items, each cited with its entry number in the Wykaz.
 * The catalogue is a SELECTION; the full Wykaz is only in print (Nortom 2002) / the Kraków archive
 * (PWRN Kr. Kl. 894, pp. 187-274). So: no blanket claims, only items the catalogue shows.
 *
 *   npx tsx scripts/build-pl-bibliocyd-stage0.ts --pdf-text=<katalog.txt> [--out=data/poland-bibliocyd-1951-2026-12-17.json]
 *
 * Output seed = { built, source, rows, review } for scripts/_import_bbw_quickwins_2026_11_03.ts.
 * Review (never imported): whole-oeuvre entries ("Wszystkie utwory": the Wykaz bans an author's
 * complete works, the catalogue shows one chosen title), entries without a named author.
 */
import { readFileSync, writeFileSync } from 'node:fs'

const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=')
const src = arg('pdf-text')
if (!src) throw new Error('--pdf-text=<file> required')
const OUT = arg('out') ?? 'data/poland-bibliocyd-1951-2026-12-17.json'

const SOURCE_URL = 'https://jbc.bj.uj.edu.pl/Content/372888/PDF/Stalinowski_bibliocyd_katalog.pdf'
const SOURCE_NAME =
  'Biblioteka Jagiellońska, "Stalinowski bibliocyd" (exhibition catalogue, 2017) — Wykaz książek podlegających niezwłocznemu wycofaniu, Centralny Zarząd Bibliotek, 1 Oct 1951'
const SECTION: Record<string, string> = {
  '1': 'section 1 (books to be withdrawn immediately)',
  '2': 'section 2 (books classed as outdated, "zdezaktualizowane")',
  '3': 'section 3 (children\'s and youth books)',
}

const lines = readFileSync(src, 'utf8').split('\n')
// strip printed page numbers and "Gablota" headings
const clean = lines.map((l) => l.replace(/[­\f]/g, '').trimEnd()).filter((l) => !/^\s*\d{1,3}\s*$/.test(l) && !/^Gablota /.test(l))

interface Entry { section: string; num: string; head: string; fields: Record<string, string> }
const entries: Entry[] = []
let cur: Entry | null = null
let lastField: string | null = null
for (const l of clean) {
  const m = l.match(/^\[([123])\]\s*(\d+)\.\s*(.*)$/)
  if (m) {
    cur = { section: m[1], num: m[2], head: m[3], fields: {} }
    entries.push(cur)
    lastField = 'head'
    continue
  }
  if (!cur) continue
  const f = l.match(/^(Sygnatura BJ|Autor|Tytuł \[wybrany\]|Tytuł|Adres wydawn\.|Opis fizyczny|Wydanie|Opracowanie|Przedm\.|Tłumacz|Uwagi)\s*:\s*(.*)$/)
  if (f) { cur.fields[f[1]] = f[2]; lastField = f[1]; continue }
  if (!l.trim()) { lastField = null; continue }
  if (lastField === 'head') cur.head += ' ' + l.trim()
  else if (lastField && lastField !== 'Opis fizyczny') cur.fields[lastField] += ' ' + l.trim()
}

const cleanName = (s: string) =>
  s.replace(/\s*\([^)]*\d{3,4}[^)]*\)/g, '').replace(/,?\s*pseudonim:?\s.*$/i, '').replace(/\[[^\]]*\]\s*/g, '').replace(/\s+/g, ' ').trim()
const mainTitle = (s: string) => {
  const cut = s.split(/\s*\[(?:\.\.\.|…)\]/)[0].split(/\s+(?:Przekład|Wstęp|Opracowanie)\b/)[0]
  const first = cut.split(/\s*:\s+/)[0]
  return (first.length >= 3 ? first : cut).replace(/\s+/g, ' ').replace(/[\s.,;]+$/, '').trim()
}
const yearOf = (s?: string) => (s?.match(/(1[5-9]\d\d)/g) ?? []).slice(-1)[0]

const rows: any[] = []
const review: any[] = []
const seen = new Set<string>()
for (const e of entries) {
  const f = e.fields
  const base = { key: `pl-1951-${e.section}-${e.num}`, wykaz: `${e.section}/${e.num}`, head: e.head }
  const title = f['Tytuł'] ?? ''
  if (/Wszystkie utwory/i.test(e.head) || f['Tytuł [wybrany]']) {
    review.push({ ...base, why: 'whole-oeuvre entry: catalogue shows one chosen title; Wykaz bans the complete works', title: f['Tytuł [wybrany]'] ?? title, author: f['Autor'] })
    continue
  }
  if (!title || !f['Autor']) {
    review.push({ ...base, why: 'no named author or title in catalogue', title })
    continue
  }
  const author = cleanName(f['Autor'])
  const t = mainTitle(title)
  const dedup = `${author}|${t}`.toLowerCase()
  let key = base.key
  for (let i = 2; rows.some((r) => r.key === key); i++) key = `${base.key}-${i}`
  if (seen.has(dedup)) { review.push({ ...base, why: 'duplicate of an earlier entry (other copy/edition)', title: t, author }); continue }
  seen.add(dedup)
  const pub = yearOf(f['Adres wydawn.'])
  const allEd = /Wszystkie wydania/i.test(e.head)
  rows.push({
    key,
    country_code: 'PL',
    year: 1951,
    scope_slug: 'government',
    action_type: 'banned',
    ban_status: 'historical',
    reason_slug: 'other',
    title: t,
    title_native: t,
    title_english_meaningful: null,
    authors: [{ display_name: author, name_native: author }],
    author_check: author,
    first_published_year: pub ? Number(pub) : null,
    pages: ((f['Opis fizyczny'] ?? '').match(/(\d+),?\s*(?:\[\d+\]\s*)?s\./) ?? [])[1] ? Number(((f['Opis fizyczny'] ?? '').match(/(\d+),?\s*(?:\[\d+\]\s*)?s\./) ?? [])[1]) : null,
    description_ban:
      `Listed as no. ${e.num} in ${SECTION[e.section]} of the Wykaz książek podlegających niezwłocznemu wycofaniu, issued by the Centralny Zarząd Bibliotek (Ministry of Culture and Art) on 1 October 1951: libraries were ordered to withdraw it from circulation` +
      (allEd ? ' (all editions)' : '') + '. The list gives no reasons per title.',
    source_url: SOURCE_URL,
    source_name: SOURCE_NAME,
    source_type: 'reference',
    region: null,
    institution: 'Centralny Zarząd Bibliotek',
  })
}

writeFileSync(OUT, JSON.stringify({ built: new Date().toISOString(), source: SOURCE_NAME, rows, review }, null, 2))
const by = (k: string) => rows.filter((r) => r.key.startsWith(`pl-1951-${k}-`)).length
console.log(`entries parsed: ${entries.length}`)
console.log(`rows: ${rows.length} (section1 ${by('1')}, section2 ${by('2')}, section3 ${by('3')}); review: ${review.length}`)
console.log(`→ ${OUT}`)
