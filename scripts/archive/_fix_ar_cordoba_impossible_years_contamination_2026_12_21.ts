#!/usr/bin/env tsx
// _fix_ar_cordoba_impossible_years_contamination_2026_12_21.ts — one-off, by hand, cited.
//
// Follow-up to _fix_ar_cordoba_ban_before_publication_2026_12_21.ts. The Córdoba
// catalogue (ban_sources #2169) lists author + title only; every ban is 1976–1983.
// Six books still carry a first_published_year (or identifiers) taken from a
// later edition or from a DIFFERENT book. Each was checked against catalogues
// (Open Library edition records by ISBN and work id; Library of Congress SRU).
//
// 13861 Enciclopedia Barsa — isbn 9788570264541 / OL18328849W = "Nova enciclopédia
//   Barsa", Rio de Janeiro: Encyclopaedia Britannica do Brasil, c1999, in
//   Portuguese (LoC record: "Rev. ed. of Enciclopédia Barsa. 1965"; Open Library
//   edition for the same ISBN). The Argentine work is "Enciclopedia Barsa de
//   consulta fácil", Buenos Aires/Chicago: Encyclopaedia Britannica; the earliest
//   of 11 LoC records is [1957] (Hinojosa Flores, ed.), then [1959], [1960],
//   1962-[64], [1965] … c1975. Year 1999 → 1957 (LoC date is cataloguer-bracketed).
//   ISBN and work id cleared. (An earlier note said [1959]; 1957 is earlier.)
// 13926 Sociología de la explotación — isbn 9789586651295 / OL17782689W = "De la
//   sociología del poder a la sociología de la explotación: pensar América Latina
//   en el siglo XXI", CLACSO, 2009 (Open Library). Year 1969 already correct
//   (Siglo XXI, LoC); the description and cover come from Google Books
//   ODi9AAAAIAAJ (old monograph, "mathematical model … Latin America") and fit the
//   1969 book, so they are kept. ISBN + work id cleared.
// 14032 Escritos económicos (Marx) — isbn 9788432317347 / OL35066239W = "Escritos
//   económicos 2", Lenin, Siglo XXI de España, 2015 (Open Library). The
//   description says it is the 1844 Manuscripts (llm_grounded_single from a Play
//   Books page of another book); cover is that Lenin volume's. No pre-1984 Marx
//   edition of this title found (LoC 0 hits). Year, ISBN, work id, cover and
//   description removed.
// 14034 El materialismo histórico (Marx/Engels) — isbn 9788420671512 / OL34755019W
//   = "Escritos sobre materialismo histórico", Alianza, 2012, selected by César
//   Rendueles (Open Library); the manual description is the blurb of that volume.
//   LoC lists a different anthology "El materialismo histórico; exposición e
//   interpretaciones" (Lorenzi/Ilaria, compilers, Marx, Kelles-Krauz …) — date
//   not retrievable, identity with the banned book unproven, so no year set.
//   Year, ISBN, work id, cover and description removed.
// 14091 Oriente, Diccionario Enciclopédico — isbn 9788483530870 / OL34881905W =
//   "Diccionario enciclopédico del Oriente Cristiano" (Farrugia SJ), Monte
//   Carmelo, 2007 (Open Library); LoC has no matching Spanish title. Year, ISBN,
//   work id, cover removed.
// 14131 Discursos y mensajes — the ban names "María E. M. de Perón" (Isabel Perón,
//   María Estela Martínez de Perón), not Eva. OL18890921W = "Mensajes y discursos",
//   Eva Perón, Fundación pro Universidad de la Producción y del Trabajo, 1999
//   (Open Library; LoC c1999) — a different book by a different Perón. Open
//   Library also lists Isabel Perón's "Discursos y mensajes de la presidente de
//   la nación" (1974, OL38869560W), probably the banned title, but that is not
//   confirmed by a catalogue record, so no year is set. Year and work id removed.
//   (The author row 'peron-maria-e-m-de' displays "Eva Perón": flagged, not changed.)
//
// Not changed (no contamination of identifiers, edition year unresolved):
//   14018 Nuestra América y otros escritos (2006, Buenos Aires: El Andariego —
//     same title; no earlier edition of this title found in LoC/Open Library)
//   14035 Escritos sobre literatura (1998, Colihue; no earlier edition found)
//
// Staying NULL is safe against the harvesters: enrich-ol-harvest only selects
// books with an openlibrary_work_id or isbn13 (both cleared); enrich-gb-harvest
// selects such orphans but never writes first_published_year (review-only
// proposals). Cleared books get isbn_status='not_found' (stops enrich-isbn),
// cover_status='rejected_placeholder' where a wrong cover was removed, and
// description_source_type='manual' where a wrong description was removed.
// Residual risk: gb-harvest's title search could recover the same wrong ISBN
// (see report for a proposed code guard).
//
// Usage:
//   pnpm tsx --env-file=.env.local scripts/_fix_ar_cordoba_impossible_years_contamination_2026_12_21.ts            # dry-run
//   pnpm tsx --env-file=.env.local scripts/_fix_ar_cordoba_impossible_years_contamination_2026_12_21.ts --apply

import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const APPLY = isApply()

type Fix = {
  id: number
  slug: string
  expect: { year: number; isbn13: string | null; ol: string | null; cover: string | null; hasDesc: boolean }
  set: { year: number | null; clearIsbn: boolean; clearOl: boolean; clearCover: boolean; clearDesc: boolean }
}

const FIXES: Fix[] = [
  { id: 13861, slug: 'enciclopedia-barsa', expect: { year: 1999, isbn13: '9788570264541', ol: 'OL18328849W', cover: null, hasDesc: false }, set: { year: 1957, clearIsbn: true, clearOl: true, clearCover: false, clearDesc: false } },
  { id: 13926, slug: 'sociologia-de-la-explotacion', expect: { year: 1969, isbn13: '9789586651295', ol: 'OL17782689W', cover: 'keep', hasDesc: true }, set: { year: 1969, clearIsbn: true, clearOl: true, clearCover: false, clearDesc: false } },
  { id: 14032, slug: 'escritos-economicos', expect: { year: 2015, isbn13: '9788432317347', ol: 'OL35066239W', cover: 'https://covers.openlibrary.org/b/id/14040384-L.jpg', hasDesc: true }, set: { year: null, clearIsbn: true, clearOl: true, clearCover: true, clearDesc: true } },
  { id: 14034, slug: 'el-materialismo-historico', expect: { year: 2012, isbn13: '9788420671512', ol: 'OL34755019W', cover: 'https://covers.openlibrary.org/b/id/13479891-L.jpg', hasDesc: true }, set: { year: null, clearIsbn: true, clearOl: true, clearCover: true, clearDesc: true } },
  { id: 14091, slug: 'oriente-diccionario-enciclopedico', expect: { year: 2007, isbn13: '9788483530870', ol: 'OL34881905W', cover: 'https://covers.openlibrary.org/b/id/13679633-L.jpg', hasDesc: false }, set: { year: null, clearIsbn: true, clearOl: true, clearCover: true, clearDesc: false } },
  { id: 14131, slug: 'discursos-y-mensajes', expect: { year: 1999, isbn13: null, ol: 'OL18890921W', cover: null, hasDesc: false }, set: { year: null, clearIsbn: false, clearOl: true, clearCover: false, clearDesc: false } },
]

function must(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`guard failed: ${msg}`)
}

const COLS = 'id, slug, first_published_year, isbn13, openlibrary_work_id, cover_url, cover_status, cover_checked_at, isbn_status, isbn_checked_at, description_book, description_source_type, description_source_url'

async function applyAll(pg: any) {
  const now = new Date().toISOString()
  for (const f of FIXES) {
    const s = f.set
    const sets: string[] = ['first_published_year=$2']
    const vals: unknown[] = [f.id, s.year]
    const add = (frag: string, ...v: unknown[]) => { for (const x of v) vals.push(x); sets.push(frag.replace(/\$\+(\d)/g, (_m, i) => `$${vals.length - v.length + Number(i)}`)) }
    if (s.clearIsbn) { sets.push(`isbn13=null`); add(`isbn_status='not_found', isbn_checked_at=$+1`, now) }
    if (s.clearOl) sets.push(`openlibrary_work_id=null`)
    if (s.clearCover) { sets.push(`cover_url=null`); add(`cover_status='rejected_placeholder', cover_checked_at=$+1`, now) }
    if (s.clearDesc) sets.push(`description_book=null, description_source_type='manual', description_source_url=null`)
    const r = await pg.query(`update books set ${sets.join(', ')} where id=$1 and first_published_year=${f.expect.year}`, vals)
    if (r.rowCount !== 1) throw new Error(`book ${f.id}: expected 1 row, got ${r.rowCount}`)
  }
}

async function main() {
  console.log(APPLY ? 'APPLY' : 'DRY-RUN')
  const pg = newPgClient()
  await pg.connect()
  try {
    const all = async (sql: string, p: unknown[]) => (await pg.query(sql, p)).rows
    const ids = FIXES.map((f) => f.id)
    const rows = await all(`select ${COLS} from books where id = any($1)`, [ids])
    const byId = new Map<number, any>(rows.map((b: any) => [Number(b.id), b]))
    for (const f of FIXES) {
      const b = byId.get(f.id)
      must(b && b.slug === f.slug, `book ${f.id} slug drifted`)
      must(b.first_published_year === f.expect.year, `book ${f.id} year drifted (${b.first_published_year})`)
      must(b.isbn13 === f.expect.isbn13 && b.openlibrary_work_id === f.expect.ol, `book ${f.id} identifiers drifted`)
      must(f.expect.cover === 'keep' || b.cover_url === f.expect.cover, `book ${f.id} cover drifted`)
      must(!!b.description_book === f.expect.hasDesc, `book ${f.id} description drifted`)
      const ban = await all(`select count(*)::int n, min(year_started) y from bans where book_id=$1 and country_code='AR'`, [f.id])
      must(ban[0].n === 1 && ban[0].y === 1976, `book ${f.id} ban drifted`)
    }

    console.log('\nPlan:')
    for (const f of FIXES) {
      const b = byId.get(f.id), s = f.set
      console.log(`  #${f.id} ${f.slug}: year ${b.first_published_year} → ${s.year ?? 'NULL'}${s.clearIsbn ? `, isbn ${b.isbn13} cleared` : ''}${s.clearOl ? `, ${b.openlibrary_work_id} cleared` : ''}${s.clearCover ? ', cover cleared' : ''}${s.clearDesc ? ', description cleared' : ''}`)
    }
    console.log(`\nRows: ${FIXES.length} books`)

    // Validate the UPDATEs (incl. check constraints) in a rolled-back transaction.
    await pg.query('BEGIN')
    try { await applyAll(pg) } finally { await pg.query('ROLLBACK') }
    console.log('(update statements validated in a rolled-back transaction)')

    if (!APPLY) {
      console.log('\nRe-run with --apply to persist.')
      return
    }

    const backupPath = 'data/fix-ar-cordoba-impossible-years-contamination-backup-2026-12-21.json'
    await fs.writeFile(backupPath, `${JSON.stringify(ids.map((id) => byId.get(id)), null, 1)}\n`)
    console.log(`\nBackup → ${backupPath}`)

    await pg.query('BEGIN')
    try {
      await applyAll(pg)
      await pg.query('COMMIT')
    } catch (e) {
      await pg.query('ROLLBACK')
      throw e
    }

    console.log('\nAFTER')
    for (const b of await all(`select ${COLS} from books where id = any($1) order by id`, [ids])) {
      console.log(`  #${b.id} year=${b.first_published_year} isbn=${b.isbn13} ol=${b.openlibrary_work_id} cover=${b.cover_url ? 'set' : 'null'}/${b.cover_status} isbn_status=${b.isbn_status} desc=${b.description_book ? 'set' : 'null'}/${b.description_source_type}`)
    }
    try {
      await pg.query('select refresh_all_materialized_views()')
      console.log('\nMVs refreshed')
    } catch (e) {
      console.log('\nMV refresh skipped:', (e as Error).message)
    }
    const slugs = await all(`select slug from books where id = any($1)`, [ids])
    const authors = await all(`select distinct a.slug from authors a join book_authors ba on ba.author_id=a.id where ba.book_id = any($1)`, [ids])
    await bustPaths([...slugs.map((s: any) => `/books/${s.slug}`), ...authors.map((a: any) => `/authors/${a.slug}`)])
  } finally {
    await pg.end()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
