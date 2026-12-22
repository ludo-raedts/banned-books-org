/**
 * READ-ONLY (BEGIN READ ONLY): which author names and titles of the 1877 Index import look like OCR misreadings?
 * Four signals, all offline except one read of our own records:
 *   aligned  — the same entry in the 1938 Index (a separate OCR) spells the surname / a title word differently
 *   unknown  — surname or given name that no other witness knows (1938 Index, 1774 Catalogus, rest of our DB)
 *   order    — 1877 headword that breaks the alphabetical order of its neighbours
 *   word     — title word no witness knows, but one OCR confusion away from a word they do know
 * A candidate is only a lead: the 1877 page scan decides. Nothing is written to the database.
 *
 *   npx tsx --env-file=.env.local scripts/_audit_index_1877_ocr_names.ts
 *   → data/index-1877/ocr-candidates.json
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { canonicaliseAuthorName } from '../src/lib/imports/canonicalise-author-name'
import { slugify } from '../src/lib/imports/slugify'

const SOURCE_ID = 13482
const OUT = 'data/index-1877/ocr-candidates.json'

/** Latin spelling folded so that only real letter differences remain. */
const fold = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/j/g, 'i').replace(/v/g, 'u').replace(/y/g, 'i')
    .replace(/[^a-z]/g, '')
const words = (s: string) => s.split(/[^A-Za-zÀ-ÿ]+/).filter(Boolean)
/** The 1938 OCR reads c as e all the time; that difference says nothing about the 1877 text. */
const noise38 = (mine: string, theirs: string) =>
  mine.length === theirs.length && [...mine].every((ch, i) => ch === theirs[i] || (ch === 'c' && theirs[i] === 'e') || (ch === 't' && theirs[i] === 'b'))

// Letter pairs the scan's OCR mixes up; a substitution inside a group costs half.
const CONFUSE = ['bgh', 'ceo', 'lit', 'nur', 'fs', 'hn', 'ft', 'cr', 'pr', 'ao']
function dist(a: string, b: string, max = 3): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev2: number[] = []
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      const x = a[i - 1], y = b[j - 1]
      const sub = x === y ? 0 : CONFUSE.some((g) => g.includes(x) && g.includes(y)) ? 0.5 : 1
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + sub)
      // rn ↔ m
      if (i > 1 && y === 'm' && a.slice(i - 2, i) === 'rn') v = Math.min(v, prev2[j - 1] + 0.5)
      if (j > 1 && x === 'm' && b.slice(j - 2, j) === 'rn') v = Math.min(v, prev[j - 2] + 0.5)
      cur[j] = v
    }
    prev2 = prev
    prev = cur
  }
  return prev[b.length]
}

/** Closest word of a witness vocabulary; ties go to the most frequent. */
function makeNearest(vocab: Map<string, number>) {
  const byLen = new Map<number, string[]>()
  for (const w of vocab.keys()) byLen.set(w.length, [...(byLen.get(w.length) ?? []), w])
  return (w: string, max: number) => {
    let best: { w: string; d: number; n: number } | null = null
    for (let l = w.length - 1; l <= w.length + 1; l++) {
      for (const c of byLen.get(l) ?? []) {
        const d = dist(w, c, 2)
        if (d === 0 || d > max) continue
        const n = vocab.get(c)!
        if (!best || d < best.d || (d === best.d && n > best.n)) best = { w: c, d, n }
      }
    }
    return best
  }
}
const bump = (m: Map<string, number>, k: string) => k && m.set(k, (m.get(k) ?? 0) + 1)

// --- witness: the 1938 Index ------------------------------------------------
const MONTHS = ['ian', 'feb', 'mart', 'apr', 'ma', 'iun', 'iul', 'aug', 'sept', 'oct', 'nou', 'dec']
function dates(s: string): string[] {
  const out: string[] = []
  const month = (m: string) => {
    const f = fold(m.replace(/^[JT](?=u|a)/, 'I').replace(/^l(?=an|un|ul)/, 'I'))
    return MONTHS.findIndex((x) => f.startsWith(x)) + 1
  }
  for (const m of s.matchAll(/(\d{1,2})[.,]?\s+([A-Za-z]{3,7})[.,]?\s+(1[5-9]\d\d)/g)) {
    const mm = month(m[2])
    if (mm) out.push(`${m[1]}.${mm}.${m[3]}`)
  }
  return out
}
type W = { surname: string; words: string[]; dates: string[]; text: string }
function parse1938() {
  const text = readFileSync('data/index-1938/index-1938-djvu.txt', 'utf8').replace(/-\s*\n\s*/g, '')
  const entries: W[] = []
  const surnames = new Map<string, number>()
  const given = new Map<string, number>()
  let surname = ''
  for (const para of text.split(/\n\s*\n/)) {
    const p = para.replace(/\s+/g, ' ').trim()
    if (p.length < 6) continue
    const head = /^[\['"*]*([A-ZÀ-Þ][A-Za-zÀ-ÿ'’-]+(?: [a-z]{1,3})?),\s+((?:[A-ZÀ-Þ][A-Za-zÀ-ÿ'’-]*\.?[ ,-]*){0,5})/.exec(p)
    if (head) {
      surname = head[1]
      for (const w of words(head[1])) bump(surnames, fold(w))
      for (const w of words(head[2])) bump(given, fold(w))
    } else if (!/^[—–-]/.test(p)) surname = ''
    entries.push({ surname, words: words(p).map(fold), dates: dates(p), text: p })
  }
  return { entries, surnames, given, all: words(text).map(fold) }
}

async function main() {
  const pg = newPgClient()
  await pg.connect()
  await pg.query('begin read only')
  const books = (await pg.query(
    `with b as (select distinct bn.book_id id from ban_source_links l join bans bn on bn.id=l.ban_id where l.source_id=$1)
     select k.id::int, k.slug, k.title, k.is_blanket_works blanket,
            array(select distinct ba.author_id::int from book_authors ba where ba.book_id=k.id) authors
       from books k join b on b.id=k.id order by k.id`, [SOURCE_ID])).rows as
    { id: number; slug: string; title: string; blanket: boolean; authors: number[] }[]
  const authors = (await pg.query(
    `with b as (select distinct bn.book_id id from ban_source_links l join bans bn on bn.id=l.ban_id where l.source_id=$1)
     select a.id::int, a.slug, a.display_name,
            exists(select 1 from book_authors ba join b on b.id=ba.book_id where ba.author_id=a.id) imported,
            not exists(select 1 from book_authors ba where ba.author_id=a.id and ba.book_id not in (select id from b)) only_import
       from authors a`, [SOURCE_ID])).rows as { id: number; slug: string; display_name: string; imported: boolean; only_import: boolean }[]
  const otherTitles = (await pg.query(
    `select title from books k where not exists (select 1 from ban_source_links l join bans b on b.id=l.ban_id where l.source_id=$1 and b.book_id=k.id)
      and original_language in ('la','fr','it','de','es','nl','pt')`, [SOURCE_ID])).rows as { title: string }[]
  await pg.query('rollback')
  await pg.end()

  const w38 = parse1938()
  const djvu = readFileSync('data/index-1877/index-1877-djvu.txt', 'utf8').replace(/-\s*\n\s*/g, '')
  const count77 = new Map<string, number>()
  for (const w of words(djvu)) bump(count77, fold(w))
  const at: { author_display: string | null; printed_author: string | null; title: string | null; raw: string }[] =
    JSON.parse(readFileSync('data/at-catalogus-1774/stage0-2026-12-22.json', 'utf8'))

  // Witness vocabularies (never the 1877 import itself).
  const vocab = new Map<string, number>()
  const names = new Map<string, number>(w38.surnames)
  const given = new Map<string, number>(w38.given)
  for (const w of w38.all) bump(vocab, w)
  for (const e of at) {
    for (const w of words(e.raw)) bump(vocab, fold(w))
    for (const w of words(e.author_display ?? e.printed_author ?? '')) { bump(names, fold(w)); bump(given, fold(w)) }
  }
  for (const t of otherTitles) for (const w of words(t.title)) bump(vocab, fold(w))
  for (const a of authors.filter((a) => !a.only_import)) for (const w of words(a.display_name)) { bump(names, fold(w)); bump(given, fold(w)) }
  const nearName = makeNearest(names)
  const nearGiven = makeNearest(given)
  const nearWord = makeNearest(vocab)

  // 1938 entries by decree date and by word.
  const byDate = new Map<string, W[]>()
  const byWord = new Map<string, W[]>()
  for (const e of w38.entries) {
    for (const d of e.dates) byDate.set(d, [...(byDate.get(d) ?? []), e])
    for (const w of new Set(e.words)) if (w.length >= 6) byWord.set(w, [...(byWord.get(w) ?? []), e])
  }

  // 1877 entries (blank-line separated), with the line number of the first line.
  const lines = readFileSync('data/index-1877/index-1877-djvu.txt', 'utf8').split('\n')
  type E = { line: number; text: string; words: Set<string>; dates: string[] }
  const e77: E[] = []
  for (let i = 0, start = -1, buf: string[] = []; i <= lines.length; i++) {
    const l = (lines[i] ?? '').trim()
    if (l) { if (start < 0) start = i; buf.push(l); continue }
    if (!buf.length) continue
    const text = buf.join('\n').replace(/-\s*\n\s*/g, '').replace(/\n/g, ' ')
    e77.push({ line: start + 1, text, words: new Set(words(text).map(fold)), dates: dates(text) })
    start = -1
    buf = []
  }
  const by77 = new Map<string, E[]>()
  for (const e of e77) for (const w of e.words) by77.set(w, [...(by77.get(w) ?? []), e])

  /** Best 1877 entry for a list of words (the djvu line where a record comes from). */
  const locate = (ws: string[]): E | null => {
    const keys = [...new Set(ws.filter((w) => w.length >= 4))].sort((a, b) => (count77.get(a) ?? 0) - (count77.get(b) ?? 0))
    const pool = new Set(keys.slice(0, 5).flatMap((k) => by77.get(k) ?? []))
    let best: E | null = null, score = 0
    for (const e of pool) {
      const s = keys.filter((k) => e.words.has(k)).length / keys.length + 0.001 * (e.words.has(ws[0]) ? 1 : 0)
      if (s > score) { score = s; best = e }
    }
    return score >= 0.5 ? best : null
  }

  type C = { kind: 'author' | 'title'; id: number; current: string; signal: string; found: string; suggest: string; score: number; line: number | null; books: number[] }
  const out: C[] = []
  const authorById = new Map(authors.map((a) => [a.id, a]))

  // --- titles + aligned author check, one pass over the books -----------------
  const authorLine = new Map<number, number>()
  for (const b of books) {
    const tw = words(b.title).map(fold)
    const e = b.blanket ? null : locate(tw)
    for (const id of b.authors) if (e && !authorLine.has(id)) authorLine.set(id, e.line)
    if (b.blanket) continue

    // the same entry in the 1938 Index
    const long = [...new Set(tw.filter((w) => w.length >= 4))]
    if (!long.length) continue
    const overlap = (x: W) => long.filter((w) => x.words.some((y) => y === w || (w.length >= 6 && dist(w, y, 1) <= 1))).length / long.length
    const dated = [...new Set((e?.dates ?? []).flatMap((d) => byDate.get(d) ?? []))]
    let pool = dated.map((x) => ({ x, s: overlap(x) })).filter((m) => m.s >= 0.5)
    if (!pool.length) {
      const rare = long.filter((w) => w.length >= 6).sort((a, b) => (byWord.get(a)?.length ?? 0) - (byWord.get(b)?.length ?? 0)).slice(0, 4)
      pool = [...new Set(rare.flatMap((w) => byWord.get(w) ?? []))].map((x) => ({ x, s: overlap(x) })).filter((m) => m.s >= 0.75 && long.length >= 3)
    }
    const m = pool.sort((a, b) => b.s - a.s)[0]?.x

    const seen = new Set<string>()
    for (const raw of words(b.title)) {
      const w = fold(raw)
      if (w.length < 4 || seen.has(w)) continue
      seen.add(w)
      const known = vocab.get(w) ?? 0
      if (m && !m.words.includes(w)) {
        const alt = m.words.filter((y) => y.length >= 4 && !tw.includes(y)).map((y) => ({ y, d: dist(w, y, 2) })).sort((a, b) => a.d - b.d)[0]
        // Differ by more than an inflection ending, and the 1877 spelling is the rarer one.
        const altN = alt ? (vocab.get(alt.y) ?? 0) : 0
        if (alt && alt.d <= (w.length >= 6 ? 2 : 1) && w.slice(0, -2) !== alt.y.slice(0, -2) && !noise38(w, alt.y) && (known === 0 || (altN >= 2 && known <= altN)))
          out.push({ kind: 'title', id: b.id, current: b.title, signal: 'aligned', found: raw, suggest: alt.y, score: 80 - alt.d * 10 - Math.min(known, 20) + Math.min(altN, 10), line: e?.line ?? null, books: [b.id] })
      }
      if (known === 0 && (count77.get(w) ?? 0) <= 2 && w.length >= 5) {
        const near = nearWord(w, w.length >= 8 ? 1.5 : 1)
        if (near && near.n >= 3 && w.slice(0, -2) !== near.w.slice(0, -2) && !noise38(w, near.w))
          out.push({ kind: 'title', id: b.id, current: b.title, signal: 'word', found: raw, suggest: near.w, score: 40 - near.d * 10 + Math.min(near.n, 20), line: e?.line ?? null, books: [b.id] })
      }
    }

    if (m?.surname) for (const id of b.authors) {
      const a = authorById.get(id)!
      if (a.display_name === 'Anonymous') continue
      const mine = words(a.display_name).map(fold)
      const theirs = words(m.surname).map(fold).filter((s) => s.length >= 3)
      if (!theirs.length || theirs.some((t) => mine.some((x) => x === t || noise38(x, t)))) continue
      const d = Math.min(...theirs.flatMap((t) => mine.map((x) => dist(x, t, 3))))
      if (d <= 2.5) out.push({ kind: 'author', id, current: a.display_name, signal: 'aligned', found: a.display_name, suggest: m.surname, score: 100 - d * 10, line: e?.line ?? null, books: [b.id] })
    }
  }

  // --- authors no other witness knows -----------------------------------------
  const PARTICLES = new Set(['de', 'di', 'da', 'del', 'della', 'von', 'uan', 'der', 'le', 'la', 'du', 'des', 'seu', 'siue', 'et'])
  const imported = authors.filter((a) => a.imported && a.only_import && a.display_name !== 'Anonymous')
  const booksOf = new Map<number, number[]>()
  for (const b of books) for (const id of b.authors) booksOf.set(id, [...(booksOf.get(id) ?? []), b.id])
  for (const a of imported) {
    const parts = words(a.display_name).filter((p) => p.length >= 3 && !PARTICLES.has(fold(p)))
    parts.forEach((p, i) => {
      const w = fold(p)
      const last = i === parts.length - 1
      const set = last ? names : given
      if (set.has(w) || (!last && names.has(w))) return
      const near = (last ? nearName : nearGiven)(w, w.length >= 6 ? 1.5 : 1)
      if (near && noise38(w, near.w)) return
      const known = (vocab.get(w) ?? 0) > 0
      out.push({ kind: 'author', id: a.id, current: a.display_name, signal: 'unknown', found: p, suggest: near?.w ?? '', score: (near ? 60 - near.d * 20 : 5) + (last ? 10 : 0) - (known ? 15 : 0), line: authorLine.get(a.id) ?? null, books: booksOf.get(a.id) ?? [] })
    })
  }

  // --- headwords out of alphabetical order ------------------------------------
  const heads = e77
    .filter((e) => e.line > 2300)
    .map((e) => ({ e, m: /^[^A-Za-zÀ-ÿ—]*([A-ZÀ-Þ][A-Za-zÀ-ÿ'’]{2,})/.exec(e.text) }))
    .filter((x) => x.m)
    .map((x) => ({ e: x.e, raw: x.m![1], k: fold(x.m![1]) }))
  const surnameIndex = new Map<string, typeof imported>()
  for (const a of imported) {
    const s = fold(words(a.display_name).at(-1) ?? '')
    surnameIndex.set(s, [...(surnameIndex.get(s) ?? []), a])
  }
  const median = (xs: string[]) => [...xs].sort()[Math.floor(xs.length / 2)]
  for (let i = 5; i < heads.length - 5; i++) {
    const h = heads[i]
    const lo = median(heads.slice(i - 5, i).map((x) => x.k))
    const hi = median(heads.slice(i + 1, i + 6).map((x) => x.k))
    if (lo > hi || (h.k.slice(0, 4) >= lo.slice(0, 4) && h.k.slice(0, 4) <= hi.slice(0, 4))) continue
    for (const a of surnameIndex.get(h.k) ?? []) {
      out.push({ kind: 'author', id: a.id, current: a.display_name, signal: 'order', found: h.raw, suggest: `between ${lo} and ${hi}`, score: 30, line: h.e.line, books: booksOf.get(a.id) ?? [] })
    }
  }

  // --- one row per record, strongest signal first -----------------------------
  const merged = new Map<string, C & { signals: string[]; total: number }>()
  for (const c of out.sort((a, b) => b.score - a.score)) {
    const key = `${c.kind}|${c.id}`
    const m = merged.get(key)
    if (!m) { merged.set(key, { ...c, signals: [`${c.signal}: ${c.found} → ${c.suggest}`], total: c.score }); continue }
    const s = `${c.signal}: ${c.found} → ${c.suggest}`
    if (!m.signals.includes(s)) {
      if (!m.signals.some((x) => x.startsWith(c.signal + ':'))) m.total += 15
      m.signals.push(s)
    }
    m.line ??= c.line
  }
  // Position of the printed word in the djvu text (n-th whitespace token = n-th word of the djvu XML).
  const before: number[] = [0]
  for (const l of lines) before.push(before.at(-1)! + l.split(/\s+/).filter(Boolean).length)
  const tokensFrom = (from: number, n: number) =>
    lines.slice(from, from + n).flatMap((l, i) => l.split(/\s+/).filter(Boolean).map((t, k) => ({ t, line: from + i + 1, tok: before[from + i] + k })))
  const ranked = [...merged.values()].sort((a, b) => b.total - a.total).map((c) => {
    const printed = c.kind === 'author' ? fold(words(c.current).at(-1) ?? '') : fold(c.found)
    // A given-name-only lead points at that given name; anything else at the surname.
    const given = c.kind === 'author' && c.signals.every((x) => x.startsWith('unknown'))
      ? fold(c.signals[0].replace(/^unknown: /, '').split(' →')[0]) : ''
    const target = given || printed
    let best: { t: string; line: number; tok: number; d: number } | null = null
    if (c.line) {
      // Author headwords can sit well above a "—" sub-entry, so look back further for them.
      const back = c.kind === 'author' ? 40 : 1
      for (const x of tokensFrom(Math.max(0, c.line - back), back + 16)) {
        const d = dist(fold(x.t), target, 3) + Math.abs(x.line - c.line) / 1000
        if (!best || d < best.d) best = { ...x, d }
      }
    }
    // Authors with only an "All works" record have no title to find them by: use the headword itself.
    if (c.kind === 'author' && (!best || best.d >= 1.5)) {
      for (const h of heads) {
        const d = dist(h.k, target, 2)
        if (d < (best?.d ?? 2.5)) best = { t: h.raw, line: h.e.line, tok: before[h.e.line - 1], d }
      }
    }
    return { ...c, ocr: best && best.d < 3.5 ? best.t : null, ocrLine: best && best.d < 3.5 ? best.line : c.line, tok: best && best.d < 3.5 ? best.tok : null }
  })
  writeFileSync(OUT, JSON.stringify(ranked, null, 1))

  const headBySurname = new Map<string, (typeof heads)[number]>()
  for (const h of heads) if (!headBySurname.has(h.k)) headBySurname.set(h.k, h)
  // The parsed rows know exactly which entry each author came from ("—" rows belong to the head above).
  const rows: { line: number; raw: string; llm: { author: string | null } | null }[] =
    JSON.parse(readFileSync('data/index-1877/stage1-2026-11-10.json', 'utf8'))
  const LATIN: Record<string, string> = { io: 'Ioannes', ioan: 'Ioannes', ioann: 'Ioannes', ioh: 'Iohannes', joan: 'Joannes', petr: 'Petrus', franc: 'Franciscus', guil: 'Guilelmus', guilielm: 'Guilielmus', hieron: 'Hieronymus', hier: 'Hieronymus', iac: 'Iacobus', iaco: 'Iacobus', iacob: 'Iacobus', ios: 'Iosephus', ioseph: 'Iosephus', henr: 'Henricus', nic: 'Nicolaus', nicol: 'Nicolaus', ant: 'Antonius', andr: 'Andreas', bern: 'Bernardus', bernard: 'Bernardus', christoph: 'Christophorus', conrad: 'Conradus', dan: 'Daniel', frid: 'Fridericus', fried: 'Fridericus', georg: 'Georgius', greg: 'Gregorius', laur: 'Laurentius', ludov: 'Ludovicus', mich: 'Michael', paul: 'Paulus', phil: 'Philippus', sebast: 'Sebastianus', steph: 'Stephanus', thom: 'Thomas', vinc: 'Vincentius', bened: 'Benedictus', bapt: 'Baptista', carol: 'Carolus', gabr: 'Gabriel', iul: 'Iulius', mart: 'Martinus', rob: 'Robertus', valent: 'Valentinus', wolfg: 'Wolfgangus', gio: 'Giovanni', giac: 'Giacomo', gius: 'Giuseppe', alex: 'Alexander', alph: 'Alphonsus', aug: 'Augustinus', casp: 'Casparus', ernest: 'Ernestus', gottfr: 'Gottfridus', ignat: 'Ignatius', leonh: 'Leonhardus', melch: 'Melchior', sigism: 'Sigismundus', theod: 'Theodorus', ulr: 'Ulricus', ulric: 'Ulricus', zach: 'Zacharias', barth: 'Bartholomaeus' }
  const bySlug = new Map<string, number>()
  let headRow = rows[0]
  for (const r of rows) {
    if (!/^[—–]/.test(r.raw)) headRow = r
    const names = [r.llm?.author, headRow.llm?.author].filter(Boolean) as string[]
    for (const n of names) {
      for (const v of [n, n.replace(/\b([A-Za-z]+)\.(?=\s)/g, (m, w: string) => LATIN[w.toLowerCase()] ?? m)]) {
        const sl = slugify(canonicaliseAuthorName(v))
        if (sl && !bySlug.has(sl)) bySlug.set(sl, headRow.line)
      }
    }
  }
  const unconfirmed = imported.map((a) => {
    const k = fold(words(a.display_name).at(-1) ?? '')
    let h = headBySurname.get(k)
    let d = 0
    if (!h) for (const x of heads) { const dd = dist(x.k, k, 2); if (dd <= 2 && (!h || dd < d)) { h = x; d = dd } }
    const row = bySlug.get(a.slug)
    if (row) {
      // first word of the head entry (skip stray punctuation the OCR puts in front)
      const first = tokensFrom(row - 1, 2).find((x) => /[A-Za-zÀ-ÿ]{2}/.test(x.t))
      if (first) return { id: a.id, current: a.display_name, confirmed: w38.surnames.has(k), ocr: first.t, line: row, tok: first.tok, exact: true }
    }
    return { id: a.id, current: a.display_name, confirmed: w38.surnames.has(k), ocr: h?.raw ?? null, line: h?.e.line ?? null, tok: h ? before[h.e.line - 1] : null, exact: false }
  })
  writeFileSync(OUT.replace('candidates', 'surnames'), JSON.stringify(unconfirmed, null, 1))
  console.log(`surnames: ${unconfirmed.length}, confirmed by 1938: ${unconfirmed.filter((u) => u.confirmed).length}, without headword position: ${unconfirmed.filter((u) => u.tok === null).length}, located from the parsed row: ${unconfirmed.filter((u) => u.exact).length}`)

  const tally = (kind: string) => ranked.filter((r) => r.kind === kind)
  console.log(`books ${books.length} · import-only authors ${imported.length} · 1938 entries ${w38.entries.length}`)
  for (const kind of ['author', 'title']) {
    const rs = tally(kind)
    console.log(`${kind}: ${rs.length} candidates`, Object.fromEntries(['aligned', 'unknown', 'order', 'word'].map((s) => [s, rs.filter((r) => r.signals.some((x) => x.startsWith(s))).length])))
  }
  console.log('known:', ranked.filter((r) => /Fabri|Arsdekin|Fabric/i.test(r.current)).slice(0, 8).map((r) => `${r.current} [${r.total}] ${r.signals[0]}`))
  console.log(`→ ${OUT}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
