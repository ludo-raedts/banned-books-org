/**
 * READ-ONLY (BEGIN READ ONLY): how many Habsburg 1774 stage-0 entries point at a book we already hold?
 * Tier (a) = exact title slug (title / title_native) AND author surname agrees.
 * Also lists slug hits without an author to check, and entries whose named author is in our catalogue
 * (the ceiling for a manual tier (b)). Nothing is written to the database.
 *
 *   npx tsx --env-file=.env.local scripts/_audit_habsburg_catalogus_match.ts [--date=2026-12-22] [--input=<stage0 json>]
 */
import { readFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { slugify } from '../src/lib/imports/slugify'
import { flagValue } from './lib/cli'

const DATE = flagValue('date') ?? '2026-12-22'
const rows: { seq: number; kind: string; title: string; title_natural: string; author_display: string | null; author_hint: string | null; raw: string }[] =
  JSON.parse(readFileSync(flagValue('input') ?? `data/at-catalogus-1774/stage0-${DATE}.json`, 'utf8'))

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

/** Title variants: as parsed, cut at the first subtitle marker, and without a leading article. */
function variants(t: string): string[] {
  const out = new Set<string>()
  for (const v of [t, t.split(/[,.;:(]| ou | oder | or | sive | ovvero | par | von | by | aus dem /i)[0]]) {
    for (const w of [v, v.replace(/^(le|la|les|l['’]\s?|der|die|das|the|il)\s+/i, '')]) {
      const s = slugify(w.replace(/[’']/g, "'").replace(/&/g, ' et '))
      if (s && s.length >= 4) out.add(s)
    }
  }
  return [...out]
}

async function main() {
  const entries = rows.filter((r) => r.kind === 'book')
  const bySlug = new Map<string, number[]>()
  for (const r of entries) for (const v of variants(r.title_natural)) bySlug.set(v, [...(bySlug.get(v) ?? []), r.seq])

  const pg = newPgClient()
  await pg.connect()
  try {
    await pg.query('BEGIN READ ONLY')
    const { rows: books } = await pg.query<{ id: number; slug: string; title: string; title_native: string | null; year: number | null; authors: string[] | null }>(
      `select b.id, b.slug, b.title, b.title_native, b.first_published_year as year,
              array_remove(array_agg(a.display_name), null) as authors
         from books b
         left join book_authors ba on ba.book_id = b.id
         left join authors a on a.id = ba.author_id
        where b.first_published_year is null or b.first_published_year <= 1774
        group by b.id`,
    )
    const index = new Map<string, typeof books>()
    for (const b of books) {
      for (const t of [b.title, b.title_native]) {
        if (!t) continue
        for (const k of new Set([slugify(t), slugify(t.replace(/^(le|la|les|l['’]\s?|der|die|das|the|il)\s+/i, ''))])) {
          if (k.length >= 4) index.set(k, [...(index.get(k) ?? []), b])
        }
      }
    }
    console.log(`books with pub year <= 1774 or unknown: ${books.length}`)

    const { rows: oldAuthors } = await pg.query<{ display_name: string }>(
      `select distinct a.display_name from authors a join book_authors ba on ba.author_id = a.id
         join books b on b.id = ba.book_id where b.first_published_year <= 1774`,
    )
    const surnames = new Set(oldAuthors.map((a) => fold(a.display_name).split(' ').pop()!).filter((s) => s.length >= 4))

    const tierA = new Map<number, string>()
    const titleOnly = new Map<number, string>()
    for (const r of entries) {
      const hay = ` ${fold(`${r.author_display ?? ''} ${r.author_hint ?? ''} ${r.raw}`)} `
      for (const v of variants(r.title_natural)) {
        for (const b of index.get(v) ?? []) {
          const agree = (b.authors ?? []).some((a) => {
            const s = fold(a).split(' ').pop()!
            return s.length >= 4 && hay.includes(` ${s}`)
          })
          const line = `${r.seq}. ${r.title_natural.slice(0, 70)} → ${b.slug} (${(b.authors ?? []).join(', ') || 'no author'}, ${b.year ?? '?'})`
          if (agree) tierA.set(r.seq, line)
          else titleOnly.set(r.seq, line)
        }
      }
    }
    for (const k of tierA.keys()) titleOnly.delete(k)

    // tier (b) ceiling: a catalogued author's surname anywhere in the printed entry (hand-check each: a name
    // can be the subject, not the author). Lists that author's pre-1775 books next to the entry.
    const NOT_NAMES = new Set(['welt', 'band', 'theil', 'jesus', 'paris', 'london', 'saint', 'love', 'wien', 'roman', 'christ', 'franc', 'pierre', 'jean', 'john', 'georg', 'maria', 'francis', 'martin', 'david', 'thomas', 'paul', 'peter', 'joseph', 'anonymous', 'france', 'jacob', 'karl', 'hrsg'])
    const authorKnown: string[] = []
    for (const r of entries) {
      const hit = fold(r.raw).split(' ').find((w) => surnames.has(w) && !NOT_NAMES.has(w))
      if (!hit || tierA.has(r.seq)) continue
      const held = books.filter((bk) => (bk.authors ?? []).some((x) => fold(x).split(' ').pop() === hit)).map((bk) => bk.slug)
      authorKnown.push(`${r.seq}. ${r.title_natural.slice(0, 60)} — ${hit}: ${held.slice(0, 12).join(', ')}${held.length > 12 ? ` … (${held.length})` : ''}`)
    }
    // fuzzy candidates (trigram overlap on the first 40 folded characters) for spelling variants; hand-check every line
    const tri = (t: string) => { const x = `  ${fold(t.replace(/&/g, ' et ')).slice(0, 40)} `; const g = new Set<string>(); for (let i = 0; i < x.length - 2; i++) g.add(x.slice(i, i + 3)); return g }
    const bookTri = books.flatMap((bk) => [bk.title, bk.title_native].filter((t): t is string => !!t && t.length >= 8).map((t) => ({ bk, g: tri(t) })))
    const fuzzy: string[] = []
    for (const r of entries) {
      if (tierA.has(r.seq) || r.title_natural.length < 8) continue
      const g = tri(r.title_natural)
      let best: { score: number; line: string } | null = null
      for (const { bk, g: h } of bookTri) {
        let n = 0
        for (const x of g) if (h.has(x)) n++
        const score = n / (g.size + h.size - n)
        if (score >= 0.5 && score > (best?.score ?? 0)) best = { score, line: `${r.seq}. ${r.title_natural.slice(0, 60)} ~ ${bk.slug} (${(bk.authors ?? []).join(', ')}, ${bk.year ?? '?'}) ${score.toFixed(2)}` }
      }
      if (best) fuzzy.push(best.line)
    }
    await pg.query('ROLLBACK')

    console.log(`fuzzy title candidates: ${fuzzy.length}\n  ${fuzzy.join('\n  ')}`)
    console.log(`book entries: ${entries.length}`)
    console.log(`tier (a) title slug + author agrees: ${tierA.size}\n  ${[...tierA.values()].join('\n  ')}`)
    console.log(`title slug hit, author does not confirm: ${titleOnly.size}\n  ${[...titleOnly.values()].join('\n  ')}`)
    console.log(`catalogued author named in the entry (tier b candidates, hand-check): ${authorKnown.length}\n  ${authorKnown.join('\n  ')}`)
  } finally {
    await pg.end()
  }
}

void main()
