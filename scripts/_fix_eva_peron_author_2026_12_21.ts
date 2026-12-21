#!/usr/bin/env tsx
// _fix_eva_peron_author_2026_12_21.ts — one-off, by hand, cited.
//
// Follow-up to _fix_isabel_peron_author_2026_12_21.ts. Author 9439 is the real
// Eva Perón row (author of #14108 La razón de mi vida, 1951), but still shows
// the Córdoba catalogue form "Perón, Eva D." with no dates and no bio.
//
// Sources (checked 2026-12-21):
//   · Wikidata Q40933: born 1919-05-07, died 1952-07-26, birth name "María Eva
//     Duarte".
//   · en.wikipedia.org/wiki/Eva_Perón (pageid 51584): actress; married Juan
//     Perón in 1945; First Lady of Argentina June 1946 – July 1952; born in Los
//     Toldos; the Eva Perón Foundation.
//   · The photograph already on the row (commons File:Evita_color.jpg, "Eva
//     Perón (1919-1952)", public domain) is hers and stays; it is only stamped
//     as checked.
//
// What changes (1 author row): display name, slug `peron-eva-d` → `eva-peron`
// (old slug kept as alias → 308), dates, native name, country, Wikidata id,
// manual bio. No books or bans change. Dry-run by default; --apply to write.

import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const APPLY = isApply()
const BACKUP = 'data/fix-eva-peron-author-backup-2026-12-21.json'

const EVA = 9439
const OLD_SLUG = 'peron-eva-d'
const NEW_SLUG = 'eva-peron'
const EXPECTED_BOOKS = [14108]

const BIO =
  'Eva Perón (born María Eva Duarte, 7 May 1919 – 26 July 1952), known as Evita, was an Argentine actress and political figure. ' +
  'Born in Los Toldos, she married Juan Perón in 1945 and was First Lady of Argentina from 1946 until her death. ' +
  'Through the Eva Perón Foundation she became a central figure of Peronism. ' +
  'Her autobiography, La razón de mi vida (1951), is listed in the Córdoba catalogue of books banned under the military dictatorship of 1976–1983.'

const NEW = {
  display_name: 'Eva Perón',
  slug: NEW_SLUG,
  birth_year: 1919,
  death_year: 1952,
  birth_month: 5,
  birth_day: 7,
  birth_country: 'Argentina',
  name_native: 'María Eva Duarte de Perón',
  wikidata_id: 'Q40933',
  bio: BIO,
  bio_source_type: 'manual',
  bio_source_url: 'https://en.wikipedia.org/wiki/Eva_Per%C3%B3n',
}

const COLS =
  'id, slug, display_name, birth_year, death_year, birth_month, birth_day, birth_country, name_native, photo_url, photo_v2_checked_at, wikidata_id, openlibrary_author_id, bio, bio_source_type, bio_source_url'

async function main() {
  const pg = newPgClient()
  await pg.connect()
  try {
    const before = (await pg.query(`select ${COLS} from authors where id=$1`, [EVA])).rows
    const eva = before[0]

    const fail = (m: string) => {
      throw new Error(`guard: ${m}`)
    }
    if (!eva) fail('author row missing')
    if (eva.slug !== OLD_SLUG || eva.display_name !== 'Perón, Eva D.') fail(`9439 is "${eva.display_name}" / ${eva.slug}`)
    if (eva.birth_year !== null || eva.death_year !== null || eva.bio !== null) fail('9439 already has dates or a bio')
    if (eva.openlibrary_author_id !== 'OL278512A') fail('9439 OL id is not OL278512A')
    if (eva.photo_url !== 'https://upload.wikimedia.org/wikipedia/commons/4/44/Evita_color.jpg') fail('9439 photo changed')
    const books = (await pg.query(`select book_id from book_authors where author_id=$1 order by book_id`, [EVA])).rows.map((r) => Number(r.book_id))
    if (JSON.stringify(books) !== JSON.stringify(EXPECTED_BOOKS)) fail(`9439 books are ${books}`)
    const taken = (
      await pg.query(
        `select 'author' k, slug from authors where slug=$1 union all select 'alias', slug from author_slug_aliases where slug = any($2)`,
        [NEW_SLUG, [NEW_SLUG, OLD_SLUG]],
      )
    ).rows
    if (taken.length) fail(`slug in use: ${JSON.stringify(taken)}`)

    console.log('BEFORE')
    console.log(' ', JSON.stringify(eva))
    console.log(`\nPLAN: update author ${EVA} (1 row), insert 1 alias ${OLD_SLUG} → ${EVA}`)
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
           birth_country=$8, name_native=$9, photo_v2_checked_at=now(), wikidata_id=$10,
           bio=$11, bio_source_type=$12, bio_source_url=$13, updated_at=now()
         where id=$1 and slug=$14`,
        [
          EVA, NEW.display_name, NEW.slug, NEW.birth_year, NEW.death_year, NEW.birth_month, NEW.birth_day,
          NEW.birth_country, NEW.name_native, NEW.wikidata_id, NEW.bio, NEW.bio_source_type, NEW.bio_source_url, OLD_SLUG,
        ],
        `author ${EVA} → Eva Perón`,
      )
      await one(`insert into author_slug_aliases(slug, author_id, source) values($1,$2,'rename')`, [OLD_SLUG, EVA], `alias ${OLD_SLUG}`)
      await pg.query('COMMIT')
    } catch (e) {
      await pg.query('ROLLBACK')
      throw e
    }

    console.log('\nAFTER')
    console.log(' ', JSON.stringify((await pg.query(`select ${COLS} from authors where id=$1`, [EVA])).rows[0]))
    console.log('  alias:', JSON.stringify((await pg.query(`select slug, author_id, source from author_slug_aliases where author_id=$1`, [EVA])).rows))
    console.log('  books:', JSON.stringify((await pg.query(`select book_id from book_authors where author_id=$1 order by 1`, [EVA])).rows.map((r) => Number(r.book_id))))

    await bustPaths([`/authors/${NEW_SLUG}`, `/authors/${OLD_SLUG}`, '/books/la-razon-de-mi-vida'])
  } finally {
    await pg.end()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
