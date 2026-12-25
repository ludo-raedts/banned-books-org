/**
 * READ-ONLY detector for blurbs that describe a DIFFERENT book (description_book,
 * and the cheap subset for description_ban). Complements _audit_shared_enrichment
 * (identical text on several books) and _audit_ol_contamination (title/author
 * guard on OpenLibrary rows): this one only reads the text itself, so it also
 * catches a unique, fluent blurb that is simply about something else.
 *
 * Signals (deterministic, no LLM, no network):
 *   author   "by X" / "X's 1980 collection" / "novelist X" where X is not one of
 *            the book's authors
 *   year     "<year> novel|collection|…" / "published in <year>" that is >= 5 years
 *            from first_published_year
 *   subject  first sentence "<Other Title> is a novel…" sharing no word with any
 *            title variant of this book
 *   form     blurb calls the book a novel/poetry while genres say otherwise
 *
 * Writes nothing to the DB. Output: data/wrong-blurb-candidates.json
 *
 * Usage: npx tsx --env-file=.env.local scripts/_audit_wrong_book_blurbs.ts
 */

import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'

type Book = {
  id: number
  slug: string
  title: string
  titles: string[]
  year: number | null
  genres: string[] | null
  description_book: string | null
  description_ban: string | null
  description_source_type: string | null
  ai_drafted: boolean | null
  authors: string[]
}

type Signal = { kind: 'author' | 'year' | 'subject' | 'form'; weight: number; detail: string }

const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/ł/g, 'l')
    .replace(/[’'`ʼʿʾ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const tokens = (s: string) => norm(s).split(' ').filter((t) => t.length >= 3)

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = cur
  }
  return prev[b.length]
}
/** Loose match so transliteration variants (Dostoevsky/Dostoyevsky) do not flag. */
const similar = (a: string, b: string) =>
  a === b || (a.length >= 5 && b.length >= 5 && (a.startsWith(b) || b.startsWith(a) || editDistance(a, b) <= 2))
const overlaps = (name: string, pool: string[]) => tokens(name).some((t) => pool.some((p) => similar(t, p)))

const WORK =
  '(?:novel|novella|(?:short[- ]story |poetry |essay )?collection|memoir|autobiography|biography|book|poem|play|treatise|work|story|study|manifesto|pamphlet|anthology|debut)'
const ADJ = "(?:(?!by\\b|and\\b|of\\b|in\\b|the\\b|to\\b)[\\p{L}-]+,? ){0,4}?"
const CAP = "\\p{Lu}[\\p{L}’'-]*\\p{Ll}[\\p{L}’'-]*"
const INITIAL = '(?:\\p{Lu}\\.\\s?)'
const PART = '(?:van|von|de|del|der|den|da|di|du|la|le|al|bin|ibn|el)'
const NAME = `(?:${INITIAL}|${CAP} )(?:(?:${INITIAL}|${CAP} |${PART} )){0,3}${CAP}`

const NAME_PATTERNS: { re: RegExp; label: string; inBan: boolean }[] = [
  { re: new RegExp(`\\b${WORK} (?:written )?by (?:the )?(?:[\\p{Ll}-]+ ){0,4}(${NAME})`, 'gu'), label: 'work by', inBan: true },
  { re: new RegExp(`(?<![\\p{L}])(${NAME})[’']s? (?:(?:1[5-9]|20)\\d\\d )?${ADJ}${WORK}\\b`, 'gu'), label: "X's work", inBan: true },
  { re: new RegExp(`\\b(?:[Nn]ovelist|[Aa]uthor|[Pp]oet|[Ww]riter|[Mm]emoirist|[Pp]laywright) (${NAME})`, 'gu'), label: 'author X', inBan: false },
  { re: new RegExp(`\\b[Ww]ritten by (${NAME})`, 'gu'), label: 'written by', inBan: true },
]

// Words that show a capitalised run is not a person.
const NOT_PERSON = new Set(
  ('the this that these his her its their a an in on at of for and but with from as it he she they we ' +
    'new york times american british english french german russian chinese african south north west east ' +
    'united states soviet union nazi party government library school board district county state university press ' +
    'church catholic holy see index office ministry committee council court police world war revolution ' +
    'booker prize pulitzer nobel award national book year king queen bible quran koran torah god jesus christ ' +
    'harry potter young adult graphic latin roman indian irish italian spanish japanese arab muslim jewish christian ' +
    'victorian ancient modern first second series volume part january february march april may june july august ' +
    'september october november december publishing house books company group inc set published originally later ' +
    'although when while after before during since based told written because however ' +
    'pen america bestselling international award winning acclaimed controversial classic').split(' '),
)

function looksLikePerson(name: string): boolean {
  const t = norm(name).split(' ')
  if (t.filter((x) => x.length >= 3).length === 0) return false
  return !t.some((x) => NOT_PERSON.has(x))
}

const YEAR_PATTERNS = [
  new RegExp(`\\b((?:1[5-9]|20)\\d\\d) (?!to\\b)${ADJ}(?:novel|novella|collection|memoir|autobiography|book|poem|play|treatise|anthology|debut)\\b`, 'giu'),
  new RegExp(`\\b(?:[Ff]irst |[Oo]riginally )?[Pp]ublished (?:in )?((?:1[5-9]|20)\\d\\d)\\b`, 'gu'),
]

const firstSentence = (s: string) => s.trim().slice(0, 250)

function analyse(b: Book, text: string, field: 'description_book' | 'description_ban', knownAuthors: Set<string>): Signal[] {
  const out: Signal[] = []
  const authorPool = b.authors.flatMap(tokens)
  const titlePool = b.titles.flatMap(tokens)
  const plain = text.replace(/[*_]/g, '')

  const seen = new Set<string>()
  for (const p of NAME_PATTERNS) {
    if (field === 'description_ban' && !p.inBan) continue
    p.re.lastIndex = 0
    for (const m of plain.matchAll(p.re)) {
      const name = m[1].trim()
      if (seen.has(name) || !looksLikePerson(name)) continue
      const before = plain.slice(Math.max(0, m.index! - 25), m.index! + m[0].indexOf(name)).toLowerCase()
      if (/(translat|illustrat|edit|introduc|foreword|preface|adapt|publish|afterword|inspired|compil|photograph|art|narrat)\w* (?:\w+ )?by $/.test(before)) continue
      // Subject of the book (biography/criticism) or a real author of it.
      if (overlaps(name, authorPool) || overlaps(name, titlePool)) continue
      seen.add(name)
      const known = knownAuthors.has(norm(name))
      const noOwnAuthor = authorPool.length > 0 && !overlaps(plain, authorPool)
      out.push({
        kind: 'author',
        weight: 2 + (known ? 1 : 0) + (noOwnAuthor ? 1 : 0),
        detail: `${p.label}: "${name}"${known ? ' (bekende auteur in DB)' : ''}${noOwnAuthor ? ', eigen auteur ontbreekt' : ''}`,
      })
    }
  }

  if (b.year) {
    for (const re of YEAR_PATTERNS) {
      re.lastIndex = 0
      for (const m of plain.matchAll(re)) {
        const y = Number(m[1])
        const diff = Math.abs(y - b.year)
        if (diff >= 5) out.push({ kind: 'year', weight: diff >= 15 ? 2 : 1, detail: `"${m[0]}" vs ${b.year}` })
      }
    }
  }

  if (field === 'description_book') {
    const m = firstSentence(plain).match(
      new RegExp(`^["“']?((?:${CAP}|A|I)(?:[ :,-]+(?:${CAP}|of|the|and|a|in|to|on|for|de|la)){0,8})["”']?(?:,[^,]{0,60},)? (?:is|was) (?:a|an|the) ${ADJ}${WORK}\\b`, 'u'),
    )
    if (m) {
      const subj = m[1]
      const generic = /^(this|the book|the novel|the work|it)$/i.test(subj)
      if (!generic && tokens(subj).length && !overlaps(subj, titlePool) && !overlaps(subj, authorPool)) {
        out.push({ kind: 'subject', weight: 2, detail: `openingsonderwerp "${subj}"` })
      }
    }

    const g = (b.genres ?? []).join(' ').toLowerCase()
    const head = firstSentence(plain).toLowerCase()
    const calls = head.match(/\b(?:is|this) (?:a|an)? ?(?:[\w-]+ ){0,4}?(novel|poetry collection|collection of poems|collection of short stories|memoir)\b/)?.[1]
    if (calls && g) {
      const poetry = /poetry/.test(g)
      const nonfic = /non-?fiction|memoir|biography/.test(g) && !/(^| )(literary-fiction|fiction)( |$)/.test(g)
      if ((calls === 'novel' && (poetry || nonfic)) || (/poe/.test(calls) && !poetry) || (calls === 'memoir' && poetry)) {
        out.push({ kind: 'form', weight: 1, detail: `"${calls}" vs genres ${b.genres!.join(', ')}` })
      }
    }
  }
  return out
}

async function load(): Promise<{ books: Book[]; knownAuthors: Set<string> }> {
  const pg = newPgClient()
  await pg.connect()
  try {
    await pg.query('BEGIN READ ONLY')
    const books: Book[] = []
    let last = 0
    for (;;) {
      const { rows } = await pg.query(
        `select b.id::int as id, b.slug, b.title,
                array_remove(array[b.title, b.title_native, b.title_transliterated, b.title_english_meaningful, replace(b.slug, '-', ' ')], null) as titles,
                b.first_published_year as year, b.genres, b.description_book, b.description_ban,
                b.description_source_type, b.ai_drafted,
                array(select x from book_authors ba join authors a on a.id = ba.author_id,
                      unnest(array[a.display_name, a.name_native, a.name_transliterated, a.name_english, replace(a.slug, '-', ' ')]) x
                      where ba.book_id = b.id and x is not null) as authors
           from books b
          where b.id > $1 and (b.description_book is not null or b.description_ban is not null)
          order by b.id limit 2000`,
        [last],
      )
      if (!rows.length) break
      books.push(...(rows as Book[]))
      last = rows[rows.length - 1].id
    }
    const { rows: names } = await pg.query(`select display_name from authors`)
    await pg.query('ROLLBACK')
    return { books, knownAuthors: new Set(names.map((r) => norm(r.display_name)).filter((n) => n.includes(' '))) }
  } finally {
    await pg.end()
  }
}

async function main() {
  const { books, knownAuthors } = await load()
  const candidates: unknown[] = []
  const tally: Record<string, number> = {}
  for (const field of ['description_book', 'description_ban'] as const) {
    for (const b of books) {
      const text = b[field]
      if (!text) continue
      tally[`${field} scanned`] = (tally[`${field} scanned`] ?? 0) + 1
      const signals = analyse(b, text, field, knownAuthors)
      const score = signals.reduce((s, x) => s + x.weight, 0)
      // A lone weak year/form hit is too noisy to report.
      if (score < 2) continue
      const tier = score >= 4 ? 'strong' : 'weak'
      tally[`${field} ${tier}`] = (tally[`${field} ${tier}`] ?? 0) + 1
      for (const k of new Set(signals.map((s) => s.kind))) tally[`${field} signal:${k}`] = (tally[`${field} signal:${k}`] ?? 0) + 1
      candidates.push({
        field, tier, score, id: b.id, slug: b.slug, title: b.title, year: b.year,
        authors: [...new Set(b.authors)].slice(0, 2), source: b.description_source_type, ai: b.ai_drafted,
        signals: signals.map((s) => `${s.kind}: ${s.detail}`), text,
      })
    }
  }
  ;(candidates as { score: number; id: number }[]).sort((a, b) => b.score - a.score || a.id - b.id)
  writeFileSync('data/wrong-blurb-candidates.json', JSON.stringify(candidates, null, 1))
  console.log(tally, `\n${candidates.length} candidates -> data/wrong-blurb-candidates.json`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
