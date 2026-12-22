/**
 * Habsburg "Catalogus librorum a Commissione Caes. Reg. Aulica prohibitorum" (Vienna, 1774)
 * → REGISTER layer (register_lists + register_entries). Lean entries only: no book/author rows,
 * no bans, no enrichment. The catalogue gives no date per title: ban_year stays NULL and the list
 * is never worded as "banned in 1774".
 *
 *   npx tsx --env-file=.env.local scripts/import-habsburg-catalogus-register.ts [--date=2026-12-22]           # dry-run
 *   npx tsx --env-file=.env.local scripts/import-habsburg-catalogus-register.ts [--date=2026-12-22] --apply
 *
 * Input: data/at-catalogus-1774/stage0-<date>.json (scripts/build-habsburg-catalogus-stage0.ts).
 * Cross-references are not imported. Rows with review_reasons (damaged text, year not confirmed by
 * the second transcription, out of alphabet) are HELD until checked against the scan; pass
 * --include-flagged to take them anyway. Idempotent: upsert on (list_id, source_key).
 * Dry-run runs in BEGIN READ ONLY.
 */
import { readFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { flagValue, isApply } from './lib/cli'

const DATE = flagValue('date') ?? '2026-12-22'
const APPLY = isApply()
const INCLUDE_FLAGGED = process.argv.includes('--include-flagged')

export const AT_LIST = {
  slug: 'at-1774',
  title: 'Catalogus librorum a Commissione Caes. Reg. Aulica prohibitorum',
  title_en: 'Catalogue of Books Prohibited by the Imperial-Royal Court Commission (Vienna, 1774)',
  issuer: 'Imperial-Royal Court Censorship Commission, Vienna (Commissio Caes. Reg. Aulica)',
  country_code: 'AT',
  year_start: 1774,
  year_end: 1774,
  framing: 'repression',
  source_name:
    'Wienbibliothek im Rathaus: Catalogus librorum a Commissione Caes. Reg. Aulica prohibitorum, editio nova (Vienna: Leopold Kaliwoda, 1774)',
  source_url: 'https://www.digital.wienbibliothek.at/content/titleinfo/1444087',
  licence_note:
    'Scan: Wienbibliothek im Rathaus, urn:nbn:at:AT-WBR-45513, Public Domain Mark 1.0. Transcription by banned-books.org.',
  intro_md: `In the eighteenth century, books in the Habsburg lands passed through a censorship commission at the court in Vienna, which kept a printed catalogue of what it had prohibited. This register transcribes the **new edition of 1774**, printed in Vienna by Leopold Kaliwoda. It runs from theology and philosophy to novels, satire and periodicals, in German, French, Latin, Italian and English.

**These titles stood on the catalogue as printed in 1774. It gives no date for individual prohibitions**: a title may have been banned years earlier. A year shown in an entry is the year the book was published, not the year it was banned. The list also does not show which prohibitions were lifted or changed before or after 1774.

The entries were **machine-transcribed** from the scan, so individual entries can contain reading errors, and spellings may have been modernised by mistake; every entry links to its page of the original. Where the catalogue files a title under an inverted keyword or repeats a heading with dashes, we show the title in reading order. Cross-references are left out, and entries whose transcription is still unverified are not yet listed. These titles are **not counted** in our banned-books totals.`,
} as const

const fold = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()

function letterOf(headword: string | null, title: string): string {
  const c = fold(headword ?? title).charAt(0).toUpperCase()
  return /[A-Z]/.test(c) ? c : '#'
}

type Stage = {
  seq: number; edition: string; kind: 'book' | 'periodical' | 'blanket' | 'xref'; headword: string | null
  printed_author: string | null; author_display: string | null; title_natural: string; imprint: string | null
  format: string | null; pub_year: number | null; note: string | null; see: string | null; canvas: number
  printed_page: number | null; source_url: string; raw: string; skip_reason: string | null; review_reasons: string[]
}

export function toRows(stage: Stage[], includeFlagged: boolean) {
  // key = scan page + position on that page, counted over ALL stage rows (cross-references and held rows
  // too): correcting a row's text or releasing a held row updates in place instead of adding a copy
  const onPage = new Map<number, number>()
  const keyed = stage.map((e) => {
    const pos = (onPage.get(e.canvas) ?? 0) + 1
    onPage.set(e.canvas, pos)
    return { e, key: `c${String(e.canvas).padStart(3, '0')}:${String(pos).padStart(2, '0')}` }
  })
  const eligible = keyed.filter(({ e }) => e.kind !== 'xref' && !e.skip_reason && (includeFlagged || e.review_reasons.length === 0))
  return eligible.map(({ e, key }) => {
    const imprint = [e.imprint, e.format ? `in ${e.format}` : null].filter(Boolean).join('. ') || null
    const note = [e.note, e.see ? `See: ${e.see}` : null].filter(Boolean).join('. ') || null
    return {
      source_key: key,
      edition: e.edition,
      kind: e.kind as 'book' | 'periodical' | 'blanket',
      letter: letterOf(e.headword, e.title_natural),
      // catalogue order within a letter: its own headword first, then position in the print
      sort_key: `${fold(e.headword ?? e.title_natural).slice(0, 80)} ${String(e.seq).padStart(5, '0')}`,
      printed_author: e.printed_author,
      author_display: e.author_display,
      title: e.title_natural,
      imprint,
      pub_year: e.pub_year,
      ban_year: null as number | null,
      note,
      source_url: e.source_url,
      printed_page: e.printed_page,
    }
  })
}

async function main() {
  const stage: Stage[] = JSON.parse(readFileSync(`data/at-catalogus-1774/stage0-${DATE}.json`, 'utf8'))
  const rows = toRows(stage, INCLUDE_FLAGGED)
  const xref = stage.filter((e) => e.kind === 'xref').length
  const held = stage.filter((e) => e.kind !== 'xref' && e.review_reasons.length > 0).length
  const byKind: Record<string, number> = {}
  for (const r of rows) byKind[r.kind] = (byKind[r.kind] ?? 0) + 1
  console.log(`stage rows ${stage.length}: cross-references ${xref}, flagged for review ${held}${INCLUDE_FLAGGED ? ' (included)' : ' (held)'}, to import ${rows.length}`, byKind)

  const bad = rows.filter((r) => !r.title || !/^[A-Z#]$/.test(r.letter) || (r.pub_year !== null && (r.pub_year < 1450 || r.pub_year > 1774)))
  if (bad.length) throw new Error(`${bad.length} rows fail validation, e.g. ${JSON.stringify(bad[0])}`)
  const letters = rows.reduce<Record<string, number>>((a, r) => { a[r.letter] = (a[r.letter] ?? 0) + 1; return a }, {})
  console.log('per letter', Object.fromEntries(Object.entries(letters).sort()))

  const pg = newPgClient()
  await pg.connect()
  try {
    await pg.query(APPLY ? 'BEGIN' : 'BEGIN READ ONLY')
    const before = await pg.query(
      `select (select count(*) from register_lists)::int lists, (select count(*) from register_entries)::int entries,
              (select count(*) from register_lists where slug=$1)::int has_list,
              (select count(*) from countries where code=$2)::int has_country`,
      [AT_LIST.slug, AT_LIST.country_code],
    )
    console.log('before', before.rows[0])
    if (before.rows[0].has_country !== 1) throw new Error(`country ${AT_LIST.country_code} missing`)
    const present = await pg.query<{ n: number }>(
      `select count(*)::int n from register_entries where list_id = (select id from register_lists where slug = $1) and source_key = any($2::text[])`,
      [AT_LIST.slug, rows.map((r) => r.source_key)],
    )
    console.log(`info: ${present.rows[0].n} of ${rows.length} entries already present (idempotent upsert)`)
    // a changed entry split shifts positions; such rows would linger, so report them
    const stale = await pg.query<{ n: number }>(
      `select count(*)::int n from register_entries where list_id = (select id from register_lists where slug = $1) and not (source_key = any($2::text[]))`,
      [AT_LIST.slug, rows.map((r) => r.source_key)],
    )
    console.log(`info: ${stale.rows[0].n} entries in the database are not in this input`)

    if (!APPLY) {
      await pg.query('ROLLBACK')
      console.log('dry-run: nothing written (pass --apply)')
      return
    }
    const L = AT_LIST
    const { rows: lr } = await pg.query(
      `insert into register_lists (slug, title, title_en, issuer, country_code, year_start, year_end, framing, intro_md, source_name, source_url, licence_note)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       on conflict (slug) do update set title=excluded.title, title_en=excluded.title_en, issuer=excluded.issuer,
         country_code=excluded.country_code, year_start=excluded.year_start, year_end=excluded.year_end,
         framing=excluded.framing, intro_md=excluded.intro_md, source_name=excluded.source_name,
         source_url=excluded.source_url, licence_note=excluded.licence_note, updated_at=now()
       returning id`,
      [L.slug, L.title, L.title_en, L.issuer, L.country_code, L.year_start, L.year_end, L.framing, L.intro_md, L.source_name, L.source_url, L.licence_note],
    )
    const listId = lr[0].id as number
    const cols = ['source_key', 'edition', 'kind', 'letter', 'sort_key', 'printed_author', 'author_display', 'title', 'imprint', 'pub_year', 'ban_year', 'note', 'source_url', 'printed_page'] as const
    for (let i = 0; i < rows.length; i += 500) {
      const chunk = rows.slice(i, i + 500)
      const params: unknown[] = []
      const values = chunk.map((r) => {
        const ph = [listId, ...cols.map((c) => r[c])].map((v) => {
          params.push(v)
          return `$${params.length}`
        })
        return `(${ph.join(',')})`
      })
      await pg.query(
        `insert into register_entries (list_id, ${cols.join(', ')}) values ${values.join(',')}
         on conflict (list_id, source_key) do update set ${cols.filter((c) => c !== 'source_key').map((c) => `${c}=excluded.${c}`).join(', ')}`,
        params,
      )
    }
    await pg.query(
      `update register_lists l set
         entry_count   = (select count(*) from register_entries e where e.list_id=l.id and e.kind in ('book','blanket')),
         book_count    = (select count(*) from register_entries e where e.list_id=l.id and e.kind='book'),
         matched_count = (select count(*) from register_entries e where e.list_id=l.id and e.matched_book_id is not null),
         updated_at = now()
       where l.id=$1`,
      [listId],
    )
    await pg.query('COMMIT')
    const after = await pg.query(
      `select l.slug, l.entry_count, l.book_count, l.matched_count, (select count(*) from register_entries e where e.list_id=l.id)::int total
       from register_lists l where l.id=$1`,
      [listId],
    )
    console.log('after', after.rows[0])
  } catch (e) {
    await pg.query('ROLLBACK').catch(() => {})
    throw e
  } finally {
    await pg.end()
  }
}

if (process.argv[1]?.endsWith('import-habsburg-catalogus-register.ts')) {
  main().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}
