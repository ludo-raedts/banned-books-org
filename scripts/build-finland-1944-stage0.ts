/**
 * Finland 1944–46 — public-library withdrawals — Stap 0 builder (READ-ONLY).
 *
 * Source: Kai Ekholm, "Kielletyt kirjat 1944–1946: yleisten kirjastojen
 * kirjapoistot vuosina 1944–1946" (Univ. of Jyväskylä, JYX, open access).
 *   https://jyx.jyu.fi/handle/123456789/107681
 * Appendix LIITE 5 = "Poistetut nimekkeet aakkostettuna tekijän mukaan" —
 * 1,783 distinct titles withdrawn from Finnish public libraries on the orders
 * of the Allied Control Commission / Ministry of Justice, with the number of
 * communities (of 403) that withdrew each title.
 *
 * NEVER touches Supabase. Writes only local files under data/.
 *
 * Usage:  npx tsx scripts/build-finland-1944-stage0.ts
 * Needs:  data/source-research/finland-ekholm-kielletyt-kirjat-1944-46.pdf
 *   curl -sL -A "Mozilla/5.0" "https://jyx.jyu.fi/bitstream/handle/123456789/107681/Ekholm_Kai_screen.pdf?sequence=1" -o <that path>
 *
 * Output: data/finland-1944-46-<date>.json  + summary md.
 * Rows that are very likely NOT books (periodicals, regulations, yearbooks…)
 * are kept but carry `skip_reason` — the importer must skip them (books only).
 */
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const PDF = 'data/source-research/finland-ekholm-kielletyt-kirjat-1944-46.pdf'
const RAW = 'data/source-research/finland-ekholm-raw.txt'
const SOURCE_URL = 'https://jyx.jyu.fi/handle/123456789/107681'
const SOURCE_NAME =
  'Kai Ekholm, "Kielletyt kirjat 1944–1946: yleisten kirjastojen kirjapoistot vuosina 1944–1946" (University of Jyväskylä, JYX), Liite 5'
const today = new Date().toISOString().slice(0, 10)

const trim = (s: string) => s.replace(/\s+/g, ' ').trim()

if (!existsSync(PDF)) throw new Error(`missing ${PDF} — see header for the curl command`)
execFileSync('pdftotext', ['-layout', PDF, RAW])
const all = readFileSync(RAW, 'utf8').split('\n')
const start = all.findIndex(l => /^\s*LIITE\s?5\b/.test(l))
const end = all.findIndex((l, i) => i > start && /^\s*LIITE\s?6\b/.test(l))
if (start < 0 || end < 0) throw new Error('could not locate LIITE 5 / LIITE 6')
const lines = all.slice(start, end)

interface Raw { n: number; author: string; title: string; count: number }
const rows: Raw[] = []
const problems: string[] = []
let cur: { n: number; fields: string[] } | null = null

function flush() {
  if (!cur) return
  const f = cur.fields.map(trim).filter(Boolean)
  let last = f[f.length - 1]
  let rest = f.slice(0, -1)
  const glued = last.match(/^(.*\S)\s+(\d{1,3})$/) // count glued to the title by a single space
  if (!/^\d{1,3}$/.test(last) && glued) { rest = [...rest, glued[1]]; last = glued[2] }
  if (!/^\d{1,3}$/.test(last)) { problems.push(`#${cur.n}: no trailing count: ${f.join(' | ')}`); cur = null; return }
  const count = parseInt(last, 10)
  let author = '', title = ''
  if (rest.length >= 2) { author = rest[0]; title = rest.slice(1).join(' ') }
  else { title = rest[0] ?? '' }
  if (!title) { problems.push(`#${cur.n}: empty title`); cur = null; return }
  rows.push({ n: cur.n, author, title, count })
  cur = null
}

for (const line of lines.slice(1)) {
  if (!line.trim()) continue
  if (/^\s*\d{1,3}\s*$/.test(line)) continue // page numbers
  if (/^\s*(Jnro|Poistetut|Keskimäärin)/.test(line)) continue
  const m = line.match(/^\s*(\d{1,4})\s{1,}(\S.*)$/)
  if (m && (!cur || (parseInt(m[1], 10) > cur.n && parseInt(m[1], 10) <= cur.n + 4))) {
    flush()
    cur = { n: parseInt(m[1], 10), fields: m[2].split(/ {2,}/) }
  } else if (cur) {
    cur.fields.push(...line.trim().split(/ {2,}/)) // continuation of a wrapped title
  }
}
flush()

// ── normalisation ───────────────────────────────────────────────
const COLLECTIVE = /\b(seura|yhdistys|liitto|kustannus|esikunta|komitea|ministeriö|ministeriön|valtioneuvosto|suojeluskunt|AKS|toim\.|julk\.|kirjasto|oy|ry)\b/i
function flip(name: string): string {
  const i = name.indexOf(',')
  if (i === -1) return trim(name)
  const last = trim(name.slice(0, i)), first = trim(name.slice(i + 1))
  return [first, last].filter(Boolean).join(' ')
}
function parseAuthors(raw: string) {
  // A person author is printed "Surname, First". No comma and not an organisation
  // => the "author" column actually holds the first line of a wrapped title.
  let a = trim(raw).replace(/\((?:toim|julk|käänt)\.?\)/gi, '').replace(/\s+&\s+al\.?$/i, '')
  if (!a) return { authors: [] as string[], collective: false, partial: false }
  const collective = COLLECTIVE.test(a)
  const partial = /,\s*$/.test(a) || /[?]/.test(a) // surname only / OCR uncertainty
  if (collective) return { authors: [], collective: true, partial: false, org: a }
  const authors = a.split(/\s*&\s*/).map(x => flip(x.replace(/,\s*$/, ''))).filter(Boolean)
  return { authors, collective: false, partial }
}

// Books-only gate: periodicals, regulations, yearbooks, serial runs.
function skipReason(title: string, hasAuthor: boolean): string | null {
  const t = title.toLowerCase()
  if (/\b(lehti|tidning|zeitung|aikakauskirja|vuosikirja|almanakka|kalenteri|tidskrift|årsbok|julkaisusarja)\b/.test(t)) return 'periodical/yearbook'
  if (/\b(ohjesääntö|lakikirja|taloushallinto|säännöt|toimintaohjeet|esikuntapalvelus)\b/.test(t)) return 'regulation/manual'
  if (!hasAuthor && /\b(1[89]\d\d|20\d\d)\s?[-–]\s?(1[89]\d\d|20\d\d|\d{2})\b/.test(title)) return 'multi-year serial (no author)'
  return null
}

const NAMED_SERIAL = /^(AKS:n tie|Suomen heimo|Suomen sotilas|Sotilaspojan taskukirja|Svenska skyddskåristen|Toukomies)/i

const ORG_LIKE = /^[A-ZÅÄÖ]{2,6}\b/
const out = rows.map(r0 => {
  const r = { ...r0 }
  if (r.author && !r.author.includes(',') && !COLLECTIVE.test(r.author) && !ORG_LIKE.test(r.author) && !/\s&\s/.test(r.author)) {
    r.title = trim(`${r.author} ${r.title}`)
    r.author = ''
  }
  const a = parseAuthors(r.author)
  const skip = skipReason(r.title, !!trim(r.author)) ?? (NAMED_SERIAL.test(r.title) ? 'periodical/yearbook' : null)
  return {
    source_row_n: r.n,
    title: trim(r.title),
    authors: a.authors,
    author_raw: r.author,
    author_collective: a.collective,
    author_org: (a as { org?: string }).org ?? null,
    author_partial: a.partial,
    libraries_count: r.count, // communities (of 403) that withdrew it
    country_code: 'FI' as const,
    scope_slug: 'public_library',
    action_type: 'removed',
    reason_slug: 'political',
    year_started: 1944,
    year_ended: 1946,
    publication_year: null,
    year_unverified: true,
    actor: 'Allied Control Commission / Finnish Ministry of Justice',
    source_name: SOURCE_NAME,
    source_url: SOURCE_URL,
    title_english_meaningful: null,
    skip_reason: skip,
  }
})

const file = `data/finland-1944-46-${today}.json`
writeFileSync(file, JSON.stringify({ source: SOURCE_NAME, url: SOURCE_URL, built: today, total: out.length, rows: out }, null, 1))
const skipped = out.filter(r => r.skip_reason)
const md = [
  `# Finland 1944–46 stage-0 — ${today}`,
  `rows parsed: ${out.length} (source says 1,783) · importable: ${out.length - skipped.length} · skipped (not books): ${skipped.length}`,
  `parse problems: ${problems.length}`, ...problems.slice(0, 30).map(p => `- ${p}`),
  '', '## skipped sample', ...skipped.slice(0, 40).map(r => `- #${r.source_row_n} ${r.title} [${r.skip_reason}]`),
  '', '## sample importable', ...out.filter(r => !r.skip_reason).slice(0, 15).map(r => `- #${r.source_row_n} ${r.authors.join(' & ') || r.author_org || '—'}: ${r.title} (${r.libraries_count})`),
].join('\n')
writeFileSync(`data/source-research/finland-1944-46-stage0-summary-${today}.md`, md)
console.log(md.slice(0, 3500))
console.log('\nwrote', file)
