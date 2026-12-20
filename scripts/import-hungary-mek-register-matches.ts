/**
 * Hungary MEK register (hu-1945) — tier (a): register entries that are books we ALREADY carry get a
 * real HU ban (shared commit-lib) and register_entries.matched_book_id. No new books/authors.
 * Modelled on import-sbz-register-matches.ts.
 *
 *   npx tsx --env-file=.env.local scripts/import-hungary-mek-register-matches.ts          # dry-run → data/hu-mek/matches-plan.md
 *   npx tsx --env-file=.env.local scripts/import-hungary-mek-register-matches.ts --apply
 *
 * Match = slug of the printed title (or of the text after the first colon / the whole raw line without
 * the author) equals books.slug AND a surname of one of the book's authors occurs in the printed entry
 * (folded; Hungarian name order is not trusted). Anonymous entries never match.
 * Ban: HU, government, banned, historical, reason political, year = first list year (1945/1946).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { slugify } from '../src/lib/imports/slugify'
import { commitNewBanForBook } from '../src/lib/imports/review-commit'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const APPLY = isApply()
const SLUG = 'hu-1945'
const SOURCE_URL = 'https://www.mek.oszk.hu/16200/16256/'
const SOURCE_NAME = 'A fasiszta, szovjetellenes és antidemokratikus sajtótermékek jegyzéke, I–IV (Hungarian Prime Minister\'s Office, 1945–1946; MEK/OSZK)'
const fold = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim()

function titleCandidates(e: any): string[] {
  const out = new Set<string>()
  if (e.title) out.add(e.title)
  const raw: string = e.raw ?? ''
  const i = raw.indexOf(':')
  if (i > 0) out.add(raw.slice(i + 1).split(/\.\s+(?:Bp|Budapest|Bpest|Pécs|Szeged|Kolozsvár)/)[0])
  return [...out].map((t) => slugify(t.replace(/[.,;]+$/, ''))).filter((s) => s.length >= 6)
}
const fold2 = (s: string) => fold(s.replace(/ä/gi, 'ae').replace(/ö/gi, 'oe').replace(/ü/gi, 'ue'))
/** Surname only: last token of "First Last", first token of "Last, First"; must occur as a whole word in the printed entry. */
function authorHit(authors: string[], raw: string): boolean {
  const printed = [' ' + fold(raw) + ' ', ' ' + fold2(raw) + ' ']
  return authors.some((a) => {
    const toks = fold(a).split(' ').filter(Boolean)
    const sur = a.includes(',') ? fold(a.split(',')[0]).split(' ').pop() : toks[toks.length - 1]
    const sur2 = a.includes(',') ? fold2(a.split(',')[0]).split(' ').pop() : fold2(a).split(' ').pop()
    return [sur, sur2].some((s) => s && s.length >= 4 && printed.some((f) => f.includes(' ' + s + ' ')))
  })
}

async function main() {
  const stage = JSON.parse(readFileSync('data/hu-mek/stage0-2026-12-19.json', 'utf8')) as any[]
  const entries = stage.filter((e) => e.kind === 'book' && !e.ocr_noisy && !e.skip_reason)
  const slugs = [...new Set(entries.flatMap(titleCandidates))]
  const pg = newPgClient()
  await pg.connect()
  const { rows: books } = await pg.query(
    `select b.id, b.slug, b.title, coalesce(array_agg(a.display_name) filter (where a.id is not null), '{}') authors,
            coalesce((select string_agg(x.country_code||x.year_started, ',') from bans x where x.book_id=b.id), '') bans
       from books b left join book_authors ba on ba.book_id=b.id left join authors a on a.id=ba.author_id
      where b.slug = any($1) group by b.id`,
    [slugs],
  )
  const bySlug = new Map(books.map((b: any) => [b.slug, b]))
  type Plan = { book: any; years: Set<number>; keys: Array<{ edition: string; raw: string }>; raws: string[] }
  const plan = new Map<number, Plan>()
  const rejected: string[] = []
  for (const e of entries) {
    for (const s of titleCandidates(e)) {
      const b = bySlug.get(s)
      if (!b) continue
      if (!authorHit(b.authors, e.raw)) {
        rejected.push(`- "${e.raw.slice(0, 110)}" ≠ #${b.id} "${b.title}" by ${b.authors.join('; ')}`)
        continue
      }
      const p = plan.get(b.id) ?? { book: b, years: new Set(), keys: [], raws: [] }
      p.years.add(e.ban_year)
      p.keys.push({ edition: e.edition, raw: e.raw })
      p.raws.push(`${e.edition} p${e.pdf_page}: ${e.raw.slice(0, 140)}`)
      plan.set(b.id, p)
      break
    }
  }
  const { rows: pre } = await pg.query(`select count(*)::int n, count(distinct book_id)::int books from bans where country_code='HU'`)
  const md = [
    `# Hungary MEK tier (a) plan`,
    '',
    `Books to get a HU ban: ${plan.size}. HU bans before: ${pre[0].n} on ${pre[0].books} books.`,
    '',
    ...[...plan.values()].map((p) => `- #${p.book.id} "${p.book.title}" — ${p.book.authors.join('; ')} [${p.book.bans}] → HU ${Math.min(...p.years)}\n  ${p.raws.join('\n  ')}`),
    '',
    `## Rejected (title slug matches, author does not) — ${rejected.length}`,
    '',
    ...rejected,
  ]
  writeFileSync('data/hu-mek/matches-plan.md', md.join('\n') + '\n')
  console.log(`plan: ${plan.size} books, rejected ${rejected.length} → data/hu-mek/matches-plan.md`, 'before', pre[0])
  if (!APPLY) {
    await pg.end()
    console.log('dry-run: nothing written (pass --apply)')
    return
  }
  let created = 0
  for (const p of plan.values()) {
    const year = Math.min(...p.years)
    const r = await commitNewBanForBook(
      {
        book_id: p.book.id,
        country_code: 'HU',
        scope_slug: 'government',
        action_type: 'banned',
        ban_status: 'historical',
        year,
        reason_slug: 'political',
        description_ban: `Listed in the Hungarian Prime Minister's Office lists of fascist, anti-Soviet and anti-democratic printed matter (${year}), whose titles were to be withdrawn from circulation, libraries and bookshops. A denazification-era removal list.`,
        source_url: SOURCE_URL,
        source_name: SOURCE_NAME,
        source_type: 'government',
      },
      pg,
    )
    if (r.created) created++
    for (const k of p.keys) {
      const prefix = `${k.edition}:${createHash('sha1').update(k.raw).digest('hex').slice(0, 12)}`
      await pg.query(
        `update register_entries set matched_book_id = $1
          where list_id = (select id from register_lists where slug = $2) and (source_key = $3 or source_key like $3 || '#%')`,
        [p.book.id, SLUG, prefix],
      )
    }
  }
  await pg.query(
    `update register_lists l set matched_count = (select count(*) from register_entries e where e.list_id=l.id and e.matched_book_id is not null), updated_at=now() where l.slug=$1`,
    [SLUG],
  )
  const { rows: post } = await pg.query(`select count(*)::int n, count(distinct book_id)::int books from bans where country_code='HU'`)
  console.log(`created ${created} bans; after`, post[0])
  await pg.end()
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
