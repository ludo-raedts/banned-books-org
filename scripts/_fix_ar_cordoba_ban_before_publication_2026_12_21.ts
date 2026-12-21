#!/usr/bin/env tsx
// _fix_ar_cordoba_ban_before_publication_2026_12_21.ts — one-off, by hand, cited.
//
// All 628 bans from the Córdoba catalogue (ban_sources #2169, Archivo Provincial
// de la Memoria, "Biblioteca de Libros Prohibidos", 2012) carry 1976–1983, the
// years of the dictatorship: the catalogue lists author and title only, no
// dates and no editions. For 54 of them (55 before ban 27602 was fixed) the
// book's first_published_year was later than 1976. Each was checked.
//
// ── 1. first_published_year was a reprint year (23 books) ───────────────────
// Enrichment had taken the year of the one Open Library edition it found.
// Corrected to the first publication of the work; source per row below.
//
// ── 2. Ban year_started 1976 → publication year (27 bans) ───────────────────
// Where the book (after step 1) first appeared in 1977–1983, the ban cannot
// date from 1976. year_started becomes the publication year, the earliest it
// can be, and the description says the catalogue gives no date. Same treatment
// as ban 27602 in _fix_kronhausen_open_points_2026_12_21.ts. 24 of these books
// already carried the right year (checked against Open Library, Wikipedia, the
// Library of Congress or the BnF); 3 get it in step 1 (Copi, Soriano, Reiser).
//
// ── Not resolved, left untouched (7 books) ──────────────────────────────────
// The stored year is the year of a later edition or of a different book, but
// the edition the catalogue means could not be identified, and a NULL year is
// refilled by the harvesters from the same Open Library work:
//   13861 Enciclopedia Barsa (1999: the Brazilian "Nova enciclopédia Barsa";
//         the Library of Congress holds a Buenos Aires edition of [1959])
//   14018 Nuestra América y otros escritos, Martí (2006 edition)
//   14032 Escritos económicos, Marx (2015: matched to a volume of Lenin)
//   14034 El materialismo histórico, Marx/Engels (2012: a different anthology)
//   14035 Escritos sobre literatura, Marx/Engels (1998 edition)
//   14091 Oriente, Diccionario Enciclopédico (2007: matched to a dictionary of
//         the Christian Orient)
//   14131 Discursos y mensajes, Eva Perón (1999 compilation)
//
// Usage:
//   pnpm tsx --env-file=.env.local scripts/_fix_ar_cordoba_ban_before_publication_2026_12_21.ts            # dry-run
//   pnpm tsx --env-file=.env.local scripts/_fix_ar_cordoba_ban_before_publication_2026_12_21.ts --apply

import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const APPLY = isApply()
const SOURCE_ID = 2169

const YEAR_FIXES: Array<{ id: number; slug: string; from: number; to: number }> = [
  { id: 13961, slug: "problemas-y-metodos-de-la-historia-economica", from: 1977, to: 1963 }, // Polish original "Problemy i metody historii gospodarczej", 1963 (pl.wikipedia Witold Kula; Spanish translation 1973)
  { id: 14200, slug: "la-internacional-comunista-y-el-problema-colonial", from: 1977, to: 1970 }, // German original "Die Kolonialfrage in der Kommunistischen Internationale", Europäische Verlagsanstalt, 1970 (DNB)
  { id: 13948, slug: "capitalismo-y-desarrollo-en-america-latina", from: 1978, to: 1967 }, // "Capitalism and Underdevelopment in Latin America", Monthly Review Press, 1967 (Library of Congress)
  { id: 13812, slug: "la-vida-es-un-tango", from: 1981, to: 1979 }, // first published in French, "La Vie est un tango", Paris: Hallier, 1979 (BnF); Spanish text Anagrama 1981
  { id: 13820, slug: "actas-tupamaras", from: 1982, to: 1971 }, // "Actas tupamaras", Buenos Aires: Schapire, 1971 (Library of Congress); 1982 is the Madrid reissue
  { id: 14229, slug: "cuarteles-de-invierno", from: 1982, to: 1980 }, // es.wikipedia Osvaldo Soriano: published 1980, best foreign novel in Italy 1981; 1982 is the Bruguera edition
  { id: 14167, slug: "phantasmes", from: 1983, to: 1980 }, // "Phantasmes", Paris: Éditions du Square, 1980 (BnF); 1983 is a reissue
  { id: 14047, slug: "las-hienas", from: 1986, to: 1975 }, // "Las hienas", Buenos Aires: Sudamericana, c1975 (Library of Congress)
  { id: 13894, slug: "humanismo-socialista", from: 1988, to: 1965 }, // "Socialist Humanism: An International Symposium", Doubleday, 1965 (Library of Congress)
  { id: 14030, slug: "introduccion-a-la-critica-de-la-economia-politica", from: 1989, to: 1903 }, // Marx's 1857 Introduction, first published by Karl Kautsky in 1903 (en.wikipedia Grundrisse)
  { id: 13942, slug: "guia-de-pecadores", from: 1990, to: 1972 }, // es.wikipedia Eduardo Gudiño Kieffer: novel, 1972; 1990 is a Mexican reissue
  { id: 14155, slug: "gramsci-y-el-bloque-historico", from: 1991, to: 1972 }, // "Gramsci et le bloc historique", Paris: PUF, 1972 (BnF, which also holds a record dated 1971)
  { id: 14072, slug: "mi-amigo-el-pespir", from: 1992, to: 1966 }, // "Mi amigo el pespir", Buenos Aires: Editorial Cartago, 1966 (Library of Congress)
  { id: 13730, slug: "la-epoca-de-las-revoluciones-europeas-1780-1848", from: 1994, to: 1969 }, // "Das Zeitalter der europäischen Revolution 1780-1848", Fischer Weltgeschichte 26, 1969 (DNB)
  { id: 13917, slug: "violin-y-otras-cuestiones", from: 1994, to: 1956 }, // "Violín y otras cuestiones", Buenos Aires: Gleizer, 1956 (Open Library; es.wikipedia Juan Gelman)
  { id: 13711, slug: "los-romanos", from: 1997, to: 1949 }, // "The Romans", Penguin Books, 1949 (Library of Congress)
  { id: 13813, slug: "la-introduccion-a-la-logica", from: 1998, to: 1953 }, // "Introduction to Logic", New York: Macmillan, 1953 (Library of Congress)
  { id: 14235, slug: "tecnicas-sexuales-modernas", from: 1998, to: 1959 }, // "Modern Sex Techniques", New York: Archer House, 1959 (Library of Congress)
  { id: 14116, slug: "filosofia-peronista", from: 2005, to: 1954 }, // "Filosofía peronista", Buenos Aires: Editorial Mundo Peronista, 1954 (Library of Congress)
  { id: 13936, slug: "viajando-con-los-rolling-stones", from: 2006, to: 1974 }, // "S.T.P.: A Journey Through America with the Rolling Stones", Saturday Review Press, 1974 (Library of Congress)
  { id: 13926, slug: "sociologia-de-la-explotacion", from: 2009, to: 1969 }, // "Sociología de la explotación", México: Siglo Veintiuno, 1969 (Library of Congress)
  { id: 14186, slug: "el-nacimiento-los-ninos-y-el-amor", from: 2010, to: 1973 }, // French original "La Naissance, les enfants et l'amour", Éditions La Presse, 1973 (BnF)
  { id: 14038, slug: "la-ideologia-alemana", from: 2016, to: 1932 }, // "Die deutsche Ideologie", written 1845-46, first published in full in 1932 (en.wikipedia The German Ideology)
]

const BAN_FIXES: Array<{ banId: number; bookId: number; year: number }> = [
  { banId: 27342, bookId: 13697, year: 1977 }, // La novia judía
  { banId: 27419, bookId: 13774, year: 1977 }, // La dame tango
  { banId: 27452, bookId: 13807, year: 1977 }, // Siempre en la trinchera
  { banId: 27459, bookId: 13814, year: 1977 }, // España, el destape
  { banId: 27460, bookId: 13815, year: 1977 }, // Alguien que anda por ahí
  { banId: 27472, bookId: 13827, year: 1977 }, // Aventuras de un neurasténico
  { banId: 27567, bookId: 13922, year: 1977 }, // Les maitres penseurs (Los maestros pensadores)
  { banId: 27694, bookId: 14049, year: 1977 }, // Perros de la noche
  { banId: 27702, bookId: 14057, year: 1977 }, // Elementos de crítica homosexual
  { banId: 27863, bookId: 14218, year: 1977 }, // Cómo el hombre llegó a pensar
  { banId: 27901, bookId: 14256, year: 1977 }, // La tía Julia y el escribidor
  { banId: 27406, bookId: 13761, year: 1978 }, // Mujeres
  { banId: 27417, bookId: 13772, year: 1978 }, // Yo fui una de ellas
  { banId: 27601, bookId: 13956, year: 1978 }, // Scruples
  { banId: 27875, bookId: 14230, year: 1978 }, // No habrá más penas ni olvido
  { banId: 27514, bookId: 13869, year: 1979 }, // Persona
  { banId: 27888, bookId: 14243, year: 1979 }, // Tradición, revuelta y conciencia de clase
  { banId: 27354, bookId: 13709, year: 1980 }, // La princesa
  { banId: 27461, bookId: 13816, year: 1980 }, // Queremos tanto a Glenda
  { banId: 27600, bookId: 13955, year: 1980 }, // Princesa Daisy
  { banId: 27791, bookId: 14146, year: 1980 }, // El triángulo de las verduras
  { banId: 27457, bookId: 13812, year: 1979 }, // La vida es un tango
  { banId: 27669, bookId: 14024, year: 1981 }, // La vida entera
  { banId: 27807, bookId: 14162, year: 1982 }, // Sangre de amor correspondido
  { banId: 27874, bookId: 14229, year: 1980 }, // Cuarteles de invierno
  { banId: 27331, bookId: 13686, year: 1983 }, // El partido comunista
  { banId: 27812, bookId: 14167, year: 1980 }, // Phantasmes
]

const note = (y: number) =>
  y === 1983
    ? ' The catalogue gives no date for the ban; the book was first published in 1983, the last year of the dictatorship, so the ban dates from that year.'
    : ` The catalogue gives no date for the ban; the book was first published in ${y}, so it falls between ${y} and the end of the dictatorship in 1983.`

function must(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`guard failed: ${msg}`)
}

async function main() {
  console.log(APPLY ? 'APPLY' : 'DRY-RUN')
  const pg = newPgClient()
  await pg.connect()
  try {
    const all = async (sql: string, p: unknown[]) => (await pg.query(sql, p)).rows

    // ── guards ──
    const books = await all(`select id, slug, title, first_published_year from books where id = any($1)`, [YEAR_FIXES.map((y) => y.id)])
    const byId = new Map<number, any>(books.map((b: any) => [Number(b.id), b]))
    for (const y of YEAR_FIXES) {
      const b = byId.get(y.id)
      must(b && b.slug === y.slug && b.first_published_year === y.from, `book ${y.id} drifted (${b?.slug} ${b?.first_published_year})`)
      must(y.to < y.from, `book ${y.id}: correction must be earlier`)
    }
    const finalYear = new Map<number, number>(YEAR_FIXES.map((y) => [y.id, y.to]))
    const banRows = await all(
      `select b.*, k.slug, k.title, k.first_published_year,
              exists(select 1 from ban_source_links l where l.ban_id=b.id and l.source_id=$2) from_source,
              (select count(*) from bans o where o.book_id=b.book_id) bans_on_book
         from bans b join books k on k.id=b.book_id where b.id = any($1)`,
      [BAN_FIXES.map((f) => f.banId), SOURCE_ID],
    )
    const banById = new Map<number, any>(banRows.map((b: any) => [Number(b.id), b]))
    for (const f of BAN_FIXES) {
      const b = banById.get(f.banId)
      must(b && Number(b.book_id) === f.bookId && b.country_code === 'AR' && b.year_started === 1976 && b.year_ended === 1983 && b.from_source, `ban ${f.banId} drifted`)
      must(Number(b.bans_on_book) === 1, `book ${f.bookId} has other bans`)
      must(!String(b.description ?? '').includes('gives no date'), `ban ${f.banId} already annotated`)
      must(f.year >= 1977 && f.year <= 1983, `ban ${f.banId}: year out of range`)
      must((finalYear.get(f.bookId) ?? b.first_published_year) === f.year, `ban ${f.banId}: year ${f.year} is not the book's publication year`)
    }
    must(new Set(BAN_FIXES.map((f) => f.banId)).size === BAN_FIXES.length && new Set(YEAR_FIXES.map((y) => y.id)).size === YEAR_FIXES.length, 'duplicate ids')

    // ── plan ──
    console.log(`\n1. first_published_year (${YEAR_FIXES.length} books)`)
    for (const y of YEAR_FIXES) console.log(`   #${y.id} ${byId.get(y.id).title}: ${y.from} → ${y.to}`)
    console.log(`\n2. ban year_started 1976 → publication year, note added (${BAN_FIXES.length} bans)`)
    for (const f of BAN_FIXES) console.log(`   ban #${f.banId} ${banById.get(f.banId).title}: 1976 → ${f.year}`)
    console.log(`\nRows: ${YEAR_FIXES.length} books updated, ${BAN_FIXES.length} bans updated`)

    if (!APPLY) {
      console.log('\nRe-run with --apply to persist.')
      return
    }

    const backupPath = 'data/fix-ar-cordoba-ban-before-publication-backup-2026-12-21.json'
    await fs.writeFile(
      backupPath,
      `${JSON.stringify(
        {
          books: YEAR_FIXES.map((y) => ({ id: y.id, slug: y.slug, first_published_year: y.from })),
          bans: BAN_FIXES.map((f) => ({ id: f.banId, book_id: f.bookId, year_started: 1976, description: banById.get(f.banId).description })),
        },
        null,
        1,
      )}\n`,
    )
    console.log(`\nBackup → ${backupPath}`)

    await pg.query('BEGIN')
    try {
      for (const y of YEAR_FIXES) {
        const r = await pg.query(`update books set first_published_year=$2 where id=$1 and first_published_year=$3`, [y.id, y.to, y.from])
        if (r.rowCount !== 1) throw new Error(`book ${y.id}: expected 1 row, got ${r.rowCount}`)
      }
      for (const f of BAN_FIXES) {
        const r = await pg.query(`update bans set year_started=$2, description=coalesce(description,'')||$3 where id=$1 and year_started=1976`, [f.banId, f.year, note(f.year)])
        if (r.rowCount !== 1) throw new Error(`ban ${f.banId}: expected 1 row, got ${r.rowCount}`)
      }
      await pg.query('COMMIT')
    } catch (e) {
      await pg.query('ROLLBACK')
      throw e
    }

    // ── read back ──
    console.log('\nAFTER')
    const yb = await all(`select id, first_published_year from books where id = any($1)`, [YEAR_FIXES.map((y) => y.id)])
    console.log(`  books at target year: ${yb.filter((b: any) => b.first_published_year === finalYear.get(Number(b.id))).length}/${YEAR_FIXES.length}`)
    const bb = await all(`select id, year_started, description from bans where id = any($1)`, [BAN_FIXES.map((f) => f.banId)])
    const want = new Map(BAN_FIXES.map((f) => [f.banId, f.year]))
    console.log(`  bans at target year with note: ${bb.filter((b: any) => b.year_started === want.get(Number(b.id)) && String(b.description).includes('gives no date')).length}/${BAN_FIXES.length}`)
    const left = await all(
      `select count(*)::int n from bans b join ban_source_links l on l.ban_id=b.id join books k on k.id=b.book_id where l.source_id=$1 and k.first_published_year > b.year_started`,
      [SOURCE_ID],
    )
    console.log(`  Córdoba bans still dated before publication: ${left[0].n} (the unresolved rows)`)
    console.log(`  year_started spread: ${JSON.stringify(await all(`select b.year_started y, count(*)::int n from bans b join ban_source_links l on l.ban_id=b.id where l.source_id=$1 group by 1 order by 1`, [SOURCE_ID]))}`)

    try {
      await pg.query('select refresh_all_materialized_views()')
      console.log('\nMVs refreshed')
    } catch (e) {
      console.log('\nMV refresh skipped:', (e as Error).message)
    }
    const ids = [...new Set([...YEAR_FIXES.map((y) => y.id), ...BAN_FIXES.map((f) => f.bookId)])]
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
