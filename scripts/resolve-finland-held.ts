#!/usr/bin/env tsx
/**
 * Resolve a reviewed subset of the Finland 1944–46 held rows
 * (data/finland-1944-46-needs-review-2026-12-11.json). Human verdicts per
 * source_row_n — NOT a blanket resolve; every other held row stays held.
 *
 *   merge  → add the FI ban to an existing book (idempotent via commitNewBanForBook)
 *   create → new book + ban (commitParsedRow); optional title/author/english overrides
 *   drop   → misparsed / unattributable row, never imported
 *
 * Usage: npx tsx --env-file=.env.local scripts/resolve-finland-held.ts [--apply]
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { commitParsedRow, commitNewBanForBook } from '../src/lib/imports/review-commit'
import { slugify } from '../src/lib/imports/slugify'

type Row = {
  source_row_n: number; title: string; authors: string[]; author_raw: string
  libraries_count: number; country_code: string; scope_slug: string; reason_slug: string
  source_name: string; source_url: string
}
type Verdict =
  | { do: 'merge'; book_id: number; note: string }
  | { do: 'create'; title?: string; authors?: string[]; en?: string }
  | { do: 'drop'; note: string }

const V: Record<number, Verdict> = {
  // translated/other editions of works we already hold
  381: { do: 'merge', book_id: 557, note: 'Min kamp = Mein Kampf (Swedish ed.)' },
  383: { do: 'merge', book_id: 557, note: 'Taisteluni = Mein Kampf' },
  1206: { do: 'merge', book_id: 64, note: 'Länsirintamalta ei mitään uutta = All Quiet on the Western Front' },
  265: { do: 'merge', book_id: 19885, note: 'De röda marsalkarna = Die roten Marschälle (Swedish ed.)' },
  267: { do: 'merge', book_id: 19885, note: 'Punaiset marsalkat = Die roten Marschälle' },
  67: { do: 'merge', book_id: 14414, note: 'Diktaattoreita = Les dictateurs' },
  229: { do: 'merge', book_id: 16470, note: 'Kansainvälinen juutalainen = The International Jew' },
  1231: { do: 'merge', book_id: 16468, note: 'Der Mythus des 20. Jahrhunderts' },
  1353: { do: 'merge', book_id: 581, note: 'Siionin viisaitten pöytäkirjat = Protocols of the Elders of Zion' },
  // distinct works by authors we already hold
  377: { do: 'create' }, 378: { do: 'create' }, 379: { do: 'create' }, 382: { do: 'create' },
  123: { do: 'create' }, 133: { do: 'create' }, 219: { do: 'create' }, 244: { do: 'create' },
  245: { do: 'create' }, 248: { do: 'create' }, 620: { do: 'create' }, 621: { do: 'create' },
  943: { do: 'create' }, 958: { do: 'create' }, 1232: { do: 'create' }, 1669: { do: 'create' },
  400: { do: 'create', title: 'Das ist Nationalsozialismus' },
  1207: { do: 'create', en: 'The Road Back' },
  1677: { do: 'create', title: 'Englands Bündnisse' },
  // authors recovered from the title column
  128: { do: 'create', title: 'Paneurooppa', authors: ['Richard Coudenhove-Kalergi'] },
  129: { do: 'create', title: 'Stalin & kumpp.', authors: ['Richard Coudenhove-Kalergi'] },
  202: { do: 'create', title: 'Die Verschwörung gegen die Welt', authors: ['Essad Bey'] },
  204: { do: 'create', title: 'Nikolai II', authors: ['Essad Bey'] },
  206: { do: 'create', title: 'Stalinin sisäinen sota', authors: ['Essad Bey'] },
  804: { do: 'create', title: 'Kuisma ja Helinä', authors: ['Larin-Kyösti'] },
  1466: { do: 'create', title: 'Maamme kirja', authors: ['Zacharias Topelius'] },
  1475: { do: 'create', title: 'Mitt liv', authors: ['Leon Trotsky'], en: 'My Life' },
  // misparsed / namesake-risk
  266: { do: 'drop', note: 'Itä-Karjala under Gul: author column shifted' },
  870: { do: 'drop', note: 'OCR junk title' },
  1358: { do: 'drop', note: 'Andrew Smith: Soviet-worker memoir, not the YA author already in DB' },
  1642: { do: 'drop', note: 'Wheatley attribution unverifiable' },
}

const APPLY = process.argv.includes('--apply')
const BAN_YEAR = 1944
const desc = (r: Row) =>
  'Withdrawn from Finnish public libraries between 1944 and 1946, on the orders of the Allied Control ' +
  'Commission and at the initiative of the Ministry of Justice, as literature hostile to the Soviet Union. ' +
  `Ekholm records the title as withdrawn in ${r.libraries_count} of 403 communities. ` +
  'Libraries received no official list, so the selection varied between communities. ' +
  'The ban year (1944) marks the start of the 1944–46 campaign; no per-title year is recorded.'
const RATIONALE =
  'Withdrawn from Finnish public libraries in 1944–46 on the orders of the Allied Control Commission ' +
  'and at the initiative of the Ministry of Justice, as documented title by title in Kai Ekholm, ' +
  '"Kielletyt kirjat 1944–1946" (University of Jyväskylä).'

async function main() {
  const held = JSON.parse(readFileSync(resolve(__dirname, '../data/finland-1944-46-needs-review-2026-12-11.json'), 'utf8')).rows as Row[]
  const byN = new Map(held.map((r) => [r.source_row_n, r]))
  const pg = newPgClient(); await pg.connect()
  const c = { merged: 0, reused: 0, created: 0, dropped: 0, missing: 0 }
  try {
    for (const [ns, v] of Object.entries(V)) {
      const n = Number(ns); const r = byN.get(n)
      if (!r) { c.missing++; console.log(`#${n} NOT IN HELD FILE`); continue }
      if (v.do === 'drop') { c.dropped++; console.log(`#${n} DROP — ${v.note}`); continue }
      if (v.do === 'merge') {
        const b = await pg.query('select title from books where id=$1', [v.book_id])
        console.log(`#${n} MERGE→book_${v.book_id} "${b.rows[0]?.title}" — ${v.note}`)
        if (!APPLY) { c.merged++; continue }
        const res = await commitNewBanForBook({
          book_id: v.book_id, country_code: r.country_code, scope_slug: r.scope_slug, action_type: 'banned',
          ban_status: 'historical', year: BAN_YEAR, reason_slug: r.reason_slug, description_ban: desc(r),
          source_url: r.source_url, source_name: r.source_name, source_type: 'academic',
        }, pg)
        res.created ? c.merged++ : c.reused++
        continue
      }
      const title = v.title ?? r.title; const authors = v.authors ?? r.authors
      console.log(`#${n} CREATE "${title}" — ${authors.join('/')}${v.en ? ` [en: ${v.en}]` : ''}`)
      // re-run safety / slug collisions: reuse the same book if the slug exists with the same author
      const slug = slugify(title)
      const ex = await pg.query<{ id: number; names: string[] }>(
        `select b.id, array_agg(lower(a.display_name)) names from books b
           join book_authors ba on ba.book_id=b.id join authors a on a.id=ba.author_id
          where b.slug=$1 group by b.id`, [slug])
      let slugOverride: string | null = null
      if (ex.rows.length) {
        const same = authors.some((a) => ex.rows[0].names.includes(a.toLowerCase()))
        if (same) {
          console.log(`   = exists as book_${ex.rows[0].id} → ban only`)
          if (APPLY) { await commitNewBanForBook({ book_id: ex.rows[0].id, country_code: r.country_code, scope_slug: r.scope_slug, action_type: 'banned', ban_status: 'historical', year: BAN_YEAR, reason_slug: r.reason_slug, description_ban: desc(r), source_url: r.source_url, source_name: r.source_name, source_type: 'academic' }, pg) }
          c.reused++; continue
        }
        slugOverride = `${slug}-${slugify(authors[0].split(' ').pop() ?? 'x')}`
      }
      if (!APPLY) { c.created++; continue }
      await commitParsedRow({
        title, title_english_meaningful: v.en ?? null, slug_override: slugOverride, authors, original_language: null,
        year: BAN_YEAR, first_published_year: null, country_code: r.country_code, scope_slug: r.scope_slug,
        action_type: 'banned', ban_status: 'historical', reason_slug: r.reason_slug, description_ban: desc(r),
        inclusion_rationale: RATIONALE, source_url: r.source_url, source_name: r.source_name, source_type: 'academic',
      }, pg)
      c.created++
    }
    console.log(`\n${APPLY ? 'APPLIED' : 'DRY-RUN'}: merged ${c.merged} (+${c.reused} already present), created ${c.created}, dropped ${c.dropped}, missing ${c.missing}. Still held: ${held.length - Object.keys(V).length}`)
  } finally { await pg.end() }
}
main().catch((e) => { console.error(e); process.exit(1) })
