#!/usr/bin/env tsx
// _fix_isabel_peron_author_2026_12_21.ts — one-off, by hand, cited.
//
// Author 9441 was imported from the Córdoba catalogue (APM "Biblioteca de
// Libros Prohibidos", source 2169) as "Perón, María E. M. de" — María Estela
// Martínez de Perón, known as Isabel Perón, president of Argentina 1974–76.
// Enrichment matched the row to EVA Perón instead: display name "Eva Perón",
// 1919–1952, Evita's photograph, Eva's Open Library author id (OL278512A).
//
// That it is Isabel is settled by the row's own books: two of the five are
// her speeches of 1 May 1975 and 17 October 1975 (#14129, #14130). Eva Perón
// died in 1952.
//
// Sources (checked 2026-12-21):
//   · Wikidata Q191014: born 1931-02-04, birth name "María Estela Martínez
//     Cartas", no date of death.
//   · en.wikipedia.org/wiki/Isabel_Perón (pageid 209191): president 1974–1976,
//     third wife of Juan Perón, his vice president 1973–74; portrait
//     commons File:Isabel_Martinez_de_Peron.jpg.
//   · openlibrary.org/authors/OL278512A = "Eva Perón", 1919–1952.
//
// What changes:
//   · 9441: display name, slug `peron-maria-e-m-de` → `isabel-peron` (old slug
//     kept as alias → 308), dates, native name, country, portrait, Wikidata id,
//     manual bio; Eva's Open Library id removed.
//   · 9439 "Perón, Eva D." (the real Eva Perón row, author of #14108 La razón
//     de mi vida) receives that Open Library id. Nothing else on it changes.
//
// No books, bans or links change. Dry-run by default; --apply to write.

import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const APPLY = isApply()
const BACKUP = 'data/fix-isabel-peron-author-backup-2026-12-21.json'

const ISABEL = 9441
const EVA = 9439
const OLD_SLUG = 'peron-maria-e-m-de'
const NEW_SLUG = 'isabel-peron'
const EVA_OL = 'OL278512A'
const EXPECTED_BOOKS = [14127, 14128, 14129, 14130, 14131]

const BIO =
  'Isabel Perón (born María Estela Martínez Cartas, 4 February 1931) is an Argentine politician who was president of Argentina from 1974 to 1976. ' +
  'The third wife of Juan Perón, she was his vice president from 1973 and succeeded him when he died in July 1974. ' +
  'The military coup of 24 March 1976 removed her from office. ' +
  'Her published speeches and messages are listed in the Córdoba catalogue of books banned under the dictatorship that followed.'

const NEW = {
  display_name: 'Isabel Perón',
  slug: NEW_SLUG,
  birth_year: 1931,
  death_year: null as number | null,
  birth_month: 2,
  birth_day: 4,
  birth_country: 'Argentina',
  name_native: 'María Estela Martínez de Perón',
  photo_url: 'https://upload.wikimedia.org/wikipedia/commons/3/34/Isabel_Martinez_de_Peron.jpg',
  wikidata_id: 'Q191014',
  openlibrary_author_id: null as string | null,
  bio: BIO,
  bio_source_type: 'manual',
  bio_source_url: 'https://en.wikipedia.org/wiki/Isabel_Per%C3%B3n',
}

const COLS =
  'id, slug, display_name, birth_year, death_year, birth_month, birth_day, birth_country, name_native, photo_url, photo_v2_checked_at, wikidata_id, openlibrary_author_id, bio, bio_source_type, bio_source_url'

async function main() {
  const pg = newPgClient()
  await pg.connect()
  try {
    const before = (await pg.query(`select ${COLS} from authors where id = any($1) order by id`, [[EVA, ISABEL]])).rows
    const eva = before.find((r) => Number(r.id) === EVA)
    const isa = before.find((r) => Number(r.id) === ISABEL)

    // Guards: exact state this script was written against.
    const fail = (m: string) => {
      throw new Error(`guard: ${m}`)
    }
    if (!eva || !isa) fail('author rows missing')
    if (isa.slug !== OLD_SLUG || isa.display_name !== 'Eva Perón') fail(`9441 is "${isa.display_name}" / ${isa.slug}`)
    if (isa.birth_year !== 1919 || isa.death_year !== 1952) fail('9441 dates changed')
    if (isa.openlibrary_author_id !== EVA_OL) fail('9441 OL id changed')
    if (isa.bio !== null) fail('9441 has a bio now')
    if (eva.display_name !== 'Perón, Eva D.' || eva.openlibrary_author_id !== null) fail('9439 changed')
    const books = (await pg.query(`select book_id from book_authors where author_id=$1 order by book_id`, [ISABEL])).rows.map((r) => Number(r.book_id))
    if (JSON.stringify(books) !== JSON.stringify(EXPECTED_BOOKS)) fail(`9441 books are ${books}`)
    const taken = (
      await pg.query(
        `select 'author' k, slug from authors where slug=$1 union all select 'alias', slug from author_slug_aliases where slug = any($2)`,
        [NEW_SLUG, [NEW_SLUG, OLD_SLUG]],
      )
    ).rows
    if (taken.length) fail(`slug in use: ${JSON.stringify(taken)}`)
    const olElsewhere = (await pg.query(`select id from authors where openlibrary_author_id=$1 and id<>$2`, [EVA_OL, ISABEL])).rows
    if (olElsewhere.length) fail(`OL id already on ${JSON.stringify(olElsewhere)}`)

    console.log('BEFORE')
    for (const r of before) console.log(' ', JSON.stringify(r))
    console.log(`\nPLAN: update author ${ISABEL} (1 row), insert 1 alias ${OLD_SLUG} → ${ISABEL}, set OL id on author ${EVA} (1 row)`)
    console.log('  new values:', JSON.stringify(NEW))

    if (!APPLY) {
      console.log('\nDry-run. Pass --apply to write.')
      return
    }

    await fs.writeFile(BACKUP, `${JSON.stringify({ taken_at: new Date().toISOString(), authors: before }, null, 2)}\n`)
    console.log(`\nbackup → ${BACKUP}`)

    await pg.query('BEGIN')
    try {
      const one = async (sql: string, params: unknown[], label: string) => {
        const r = await pg.query(sql, params)
        if (r.rowCount !== 1) throw new Error(`${label}: expected 1 row, got ${r.rowCount}`)
        console.log(`  ✓ ${label}`)
      }
      await one(
        `update authors set display_name=$2, slug=$3, birth_year=$4, death_year=$5, birth_month=$6, birth_day=$7,
           birth_country=$8, name_native=$9, photo_url=$10, photo_v2_checked_at=now(), wikidata_id=$11,
           openlibrary_author_id=$12, bio=$13, bio_source_type=$14, bio_source_url=$15, updated_at=now()
         where id=$1 and slug=$16`,
        [
          ISABEL, NEW.display_name, NEW.slug, NEW.birth_year, NEW.death_year, NEW.birth_month, NEW.birth_day,
          NEW.birth_country, NEW.name_native, NEW.photo_url, NEW.wikidata_id, NEW.openlibrary_author_id,
          NEW.bio, NEW.bio_source_type, NEW.bio_source_url, OLD_SLUG,
        ],
        `author ${ISABEL} → Isabel Perón`,
      )
      await one(`insert into author_slug_aliases(slug, author_id, source) values($1,$2,'rename')`, [OLD_SLUG, ISABEL], `alias ${OLD_SLUG}`)
      await one(
        `update authors set openlibrary_author_id=$2, updated_at=now() where id=$1 and openlibrary_author_id is null`,
        [EVA, EVA_OL],
        `author ${EVA} gets ${EVA_OL}`,
      )
      await pg.query('COMMIT')
    } catch (e) {
      await pg.query('ROLLBACK')
      throw e
    }

    console.log('\nAFTER')
    for (const r of (await pg.query(`select ${COLS} from authors where id = any($1) order by id`, [[EVA, ISABEL]])).rows) console.log(' ', JSON.stringify(r))
    console.log('  alias:', JSON.stringify((await pg.query(`select slug, author_id, source from author_slug_aliases where author_id=$1`, [ISABEL])).rows))
    console.log('  books:', JSON.stringify((await pg.query(`select book_id from book_authors where author_id=$1 order by 1`, [ISABEL])).rows.map((r) => Number(r.book_id))))

    const slugs = (await pg.query(`select slug from books where id = any($1)`, [EXPECTED_BOOKS])).rows.map((r) => `/books/${r.slug}`)
    await bustPaths([`/authors/${NEW_SLUG}`, `/authors/${OLD_SLUG}`, '/authors/peron-eva-d', ...slugs])
  } finally {
    await pg.end()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
