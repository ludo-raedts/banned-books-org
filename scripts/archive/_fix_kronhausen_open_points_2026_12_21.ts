#!/usr/bin/env tsx
// _fix_kronhausen_open_points_2026_12_21.ts — one-off, by hand, cited.
//
// The open points left by _fix_walter_kronhausen_authors_2026_12_21.ts.
//
// ── 1. Ban 27602 (AR) on #11963 The Complete Book of Erotic Art ─────────────
// year_started 1976 is the first year of the dictatorship, the value every one
// of the 628 bans from the Córdoba catalogue carries (the catalogue gives no
// dates). This book did not exist in 1976: Bell Publishing Company issued it in
// 1978 (Wikipedia bibliography; Open Library OL3419970W; the Library of
// Congress record of the 1987 reissue reads "c1968-1970" for the two volumes it
// compiles, which appeared under other titles). The ban therefore falls between
// 1978 and 1983: year_started 1976 → 1978, and the description says so.
//
// ── 2. Book 38886 Mein Geheimes Leben: Walter, Der Englische Casanova ───────
// first_published_year NULL → 1968, original_language NULL → 'en'.
// Deutsche Nationalbibliothek: "Mein geheimes Leben / Walter. [Übertr. von
// Rudolf Wilhelm.] Hrsg. u. komm. von Phyllis Kronhausen ; Eberhard
// Kronhausen", [München]: Rütten u. Loening, 1968 — the first German edition
// (later: Stephenson 1977, Scherz 1980, Heyne 1981 with the subtitle
// "d. engl. Casanova"). A translation from English.
//
// ── Checked, no change ──────────────────────────────────────────────────────
//   · #39548 Sex Histories of American College Men stays 1960: Library of
//     Congress "New York, Ballantine Books, 1960" (LCCN 60-13962). Wikipedia's
//     1959 is not supported by any catalogue record.
//   · #7250 Erotic Fantasies stays 1970: Library of Congress "New York, Grove
//     Press [1970, c1969]" (LCCN 76-84895) — copyright 1969, published 1970.
//   · #39579 Sexual Response in Women stays 1965 (London: J. Calder, 1965).
//     Whether it is the British edition of The Sexually Responsive Woman
//     (Grove Press, 1964) could not be confirmed from an open catalogue.
//
// Usage:
//   pnpm tsx --env-file=.env.local scripts/_fix_kronhausen_open_points_2026_12_21.ts            # dry-run
//   pnpm tsx --env-file=.env.local scripts/_fix_kronhausen_open_points_2026_12_21.ts --apply

import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const APPLY = isApply()
const AR_BAN = 27602
const AR_BOOK = 11963
const GERMAN = 38886

const AR_NOTE =
  ' The catalogue gives no date for the ban; the book was first published in 1978, so it falls between 1978 and the end of the dictatorship in 1983.'

function must(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`guard failed: ${msg}`)
}

async function main() {
  console.log(APPLY ? 'APPLY' : 'DRY-RUN')
  const pg = newPgClient()
  await pg.connect()
  try {
    const one = async (sql: string, p: unknown[]) => (await pg.query(sql, p)).rows[0]

    const ban = await one(`select * from bans where id=$1`, [AR_BAN])
    const arBook = await one(`select id, slug, first_published_year from books where id=$1`, [AR_BOOK])
    const german = await one(`select id, slug, title, first_published_year, original_language from books where id=$1`, [GERMAN])
    must(ban && Number(ban.book_id) === AR_BOOK && ban.country_code === 'AR' && ban.year_started === 1976 && ban.year_ended === 1983, 'ban 27602 drifted')
    must(!String(ban.description).includes('gives no date'), 'ban note already present')
    must(arBook?.slug === 'the-complete-book-of-erotic-art' && arBook.first_published_year === 1978, 'book 11963 drifted')
    must(german?.slug === 'mein-geheimes-leben-walter-der-englische-casanova' && german.first_published_year === null && german.original_language === null, 'book 38886 drifted')

    console.log(`\n1. ban #${AR_BAN} (AR, book #${AR_BOOK}): year_started 1976 → 1978, description note added (+${AR_NOTE.length} chars)`)
    console.log(`2. book #${GERMAN} "${german.title}": first_published_year null → 1968, original_language null → en`)
    console.log(`\nRows: 1 ban updated, 1 book updated`)

    if (!APPLY) {
      console.log('\nRe-run with --apply to persist.')
      return
    }

    const backupPath = 'data/fix-kronhausen-open-points-backup-2026-12-21.json'
    await fs.writeFile(backupPath, `${JSON.stringify({ ban, germanBook: await one(`select * from books where id=$1`, [GERMAN]) }, null, 1)}\n`)
    console.log(`\nBackup → ${backupPath}`)

    await pg.query('BEGIN')
    try {
      const n = async (sql: string, p: unknown[], label: string) => {
        const r = await pg.query(sql, p)
        if (r.rowCount !== 1) throw new Error(`${label}: expected 1 row, got ${r.rowCount}`)
      }
      await n(`update bans set year_started=1978, description=description||$2 where id=$1 and year_started=1976`, [AR_BAN, AR_NOTE], 'ban 27602')
      await n(`update books set first_published_year=1968, original_language='en' where id=$1 and first_published_year is null and original_language is null`, [GERMAN], 'book 38886')
      await pg.query('COMMIT')
    } catch (e) {
      await pg.query('ROLLBACK')
      throw e
    }

    console.log('\nAFTER')
    console.log('  ban:', JSON.stringify(await one(`select id, book_id, country_code, year_started, year_ended, right(description, 90) d from bans where id=$1`, [AR_BAN])))
    console.log('  book:', JSON.stringify(await one(`select id, first_published_year, original_language from books where id=$1`, [GERMAN])))

    try {
      await pg.query('select refresh_all_materialized_views()')
      console.log('\nMVs refreshed')
    } catch (e) {
      console.log('\nMV refresh skipped:', (e as Error).message)
    }
    await bustPaths([`/books/${arBook.slug}`, `/books/${german.slug}`, '/authors/eberhard-kronhausen', '/authors/phyllis-kronhausen'])
  } finally {
    await pg.end()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
