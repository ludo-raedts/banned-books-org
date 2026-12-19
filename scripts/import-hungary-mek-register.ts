/**
 * Hungary 1945–46 "A fasiszta, szovjetellenes és antidemokratikus sajtótermékek jegyzéke"
 * → REGISTER layer (register_lists + register_entries). Lean entries only: no book/author
 * rows, no enrichment. Same doctrine as sbz-1946 (denazification list, never summed into
 * the banned-books totals). Tier-(a) bans on books we already carry are a separate step.
 *
 *   npx tsx --env-file=.env.local scripts/import-hungary-mek-register.ts [--date=2026-12-19]           # dry-run
 *   npx tsx --env-file=.env.local scripts/import-hungary-mek-register.ts [--date=2026-12-19] --apply
 *
 * Input: data/hu-mek/stage0-<date>.json (scripts/build-hungary-mek-stage0.ts).
 * Scope: Lists I (2nd corrected ed., 1946), II (1945), III (1946), IV (1946). Lists I and IV were
 * re-OCR'd with tesseract (scripts/ocr-hungary-mek.py) because the MEK text layer is letter-spaced.
 * Rows flagged ocr_noisy or skip_reason (pamphlets/leaflets) are not imported. Idempotent: upsert on (list_id, source_key).
 * Dry-run runs in BEGIN READ ONLY.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { flagValue, isApply } from './lib/cli'
import { slugify } from '../src/lib/imports/slugify'

const DATE = flagValue('date') ?? '2026-12-19'
const APPLY = isApply()
const EDITIONS = new Set(['I', 'II', 'III', 'IV'])

export const HU_LIST = {
  slug: 'hu-1945',
  title:
    'A fasiszta, szovjetellenes és antidemokratikus sajtótermékek jegyzéke (I.–IV. jegyzék, 1945–1946)',
  title_en: 'List of Fascist, Anti-Soviet and Anti-Democratic Printed Matter (Hungary, Lists I–IV, 1945–1946)',
  issuer: 'Magyar Miniszterelnökség Sajtóosztálya (Press Department of the Hungarian Prime Minister’s Office)',
  country_code: 'HU',
  year_start: 1945,
  year_end: 1946,
  framing: 'denazification',
  source_name:
    'Hungarian Electronic Library (MEK, OSZK): lists I–IV, “A fasiszta, szovjetellenes és antidemokratikus sajtótermékek jegyzéke”',
  source_url: 'https://www.mek.oszk.hu/16200/16256/',
  licence_note:
    'Official publications of 1945–46; the MEK catalogue records them as “nem jogvédett” (not protected by copyright). Entries link to the page of the scan.',
  intro_md: `Under article 16 of the Moscow armistice of January 1945, Hungary had to withdraw and destroy fascist and anti-Soviet printed matter. Government decree 530/1945 (M. E.) of 26 February 1945 ordered printers, publishers, booksellers, lending and school libraries and private owners to hand in every such publication within 15 days; the paper was to be pulped. A committee attached to the Prime Minister's Press Department compiled the lists: four numbered lists appeared in 1945–46, with a first edition of list I printed in Szeged and a corrected second edition in 1946.

The target was **Nazi, fascist and arrow-cross literature**: biographies and speeches of fascist politicians, party publications, books praising the German war effort, and antisemitic and racial tracts. It also covered **anti-Soviet** and anti-communist works, and a good deal of ordinary political, legal and economic literature of the Horthy era. Many entries are pamphlets, statutes or commentaries rather than books in the narrow sense, and some are translations of German, Italian or French works.

This is **denazification**, not the kind of censorship most of this site documents, and it is shown separately: these titles are not counted in our banned-books totals. This register holds **lists I to IV** (list I in its corrected second edition of 1946). Lists I and IV were machine-read (OCR) from the scans because the published text layer is unusable, so individual entries can contain reading errors; every entry links to its page of the scan. Leaflets and entries whose scan text is too damaged to read are left out; periodicals are listed but not counted.`,
} as const

const fold = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()

function letterOf(headword: string | null, title: string): string {
  const c = fold(headword ?? title).charAt(0).toUpperCase()
  return /[A-Z]/.test(c) ? c : '#'
}

type Stage = {
  edition: string; kind: 'book' | 'periodical'; headword: string | null; printed_author: string | null
  author_display: string | null; title: string; imprint: string | null; pub_year: number | null
  ban_year: number; note: string | null; pdf_page: number; source_file: string; raw: string
  ocr_noisy: boolean; skip_reason: string | null
}

async function main() {
  const stage: Stage[] = JSON.parse(readFileSync(`data/hu-mek/stage0-${DATE}.json`, 'utf8'))
  const eligible = stage.filter((e) => EDITIONS.has(e.edition) && !e.ocr_noisy && !e.skip_reason)
  const seen = new Map<string, number>()
  const rows = eligible.map((e) => {
    const base = `${e.edition}:${createHash('sha1').update(e.raw).digest('hex').slice(0, 12)}`
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    return {
      source_key: n === 1 ? base : `${base}#${n}`,
      edition: e.edition,
      kind: e.kind,
      letter: letterOf(e.headword, e.title),
      sort_key: `${fold(e.headword ?? e.title)} ${fold(e.title)}`.slice(0, 300),
      printed_author: e.printed_author,
      author_display: e.author_display,
      title: e.title,
      imprint: e.imprint,
      pub_year: e.pub_year,
      ban_year: e.ban_year,
      note: e.note,
      source_url: `https://www.mek.oszk.hu/16200/${e.source_file.replace('.pdf', '')}/${e.source_file}#page=${e.pdf_page}`,
      printed_page: null as number | null,
    }
  })
  const byKind: Record<string, number> = {}
  for (const r of rows) byKind[`${r.edition}/${r.kind}`] = (byKind[`${r.edition}/${r.kind}`] ?? 0) + 1
  console.log(`stage rows ${stage.length}, eligible (I–IV, clean, no leaflets) ${rows.length}`, byKind)

  const pg = newPgClient()
  await pg.connect()
  try {
    await pg.query(APPLY ? 'BEGIN' : 'BEGIN READ ONLY')
    const before = await pg.query(
      `select (select count(*) from register_lists)::int lists, (select count(*) from register_entries)::int entries,
              (select count(*) from register_lists where slug=$1)::int has_list`,
      [HU_LIST.slug],
    )
    console.log('before', before.rows[0])

    // info only: exact title-slug overlap with books already in the catalogue (tier a is a separate step)
    const present = await pg.query<{ n: number }>(
      `select count(*)::int n from register_entries where list_id = (select id from register_lists where slug = $1) and source_key = any($2::text[])`,
      [HU_LIST.slug, rows.map((r) => r.source_key)],
    )
    console.log(`info: ${present.rows[0].n} of ${rows.length} entries already present (idempotent upsert)`)
    const slugs = [...new Set(rows.filter((r) => r.kind === 'book').map((r) => slugify(r.title)).filter(Boolean))]
    const hit = await pg.query<{ slug: string }>('select slug from books where slug = any($1::text[])', [slugs])
    console.log(`info: ${hit.rowCount} entry title-slugs already exist as books (not linked by this script)`, hit.rows.slice(0, 15).map((r) => r.slug))

    if (!APPLY) {
      await pg.query('ROLLBACK')
      console.log('dry-run: nothing written (pass --apply)')
      return
    }
    const L = HU_LIST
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

if (process.argv[1]?.endsWith('import-hungary-mek-register.ts')) {
  main().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}
