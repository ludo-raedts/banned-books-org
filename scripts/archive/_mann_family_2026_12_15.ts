#!/usr/bin/env tsx
/** 2026-12-15: author-wide "Sämtliche Schriften" records (DE 1938) for Heinrich, Klaus and Erika Mann, from the raw Berlin list (ids 3714, 1764, 3374; p. 91-92 of the 31 Dec 1938 list).
 *  Creates authors Klaus and Erika Mann (minimal). pnpm tsx --env-file=.env.local scripts/_mann_family_2026_12_15.ts [--apply] */
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply()
const SRC = { name: 'Liste des schädlichen und unerwünschten Schrifttums, Stand 31 Dec 1938 (Berlin.de "Verbannte Bücher" dataset)', url: 'https://www.berlin.de/verbannte-buecher/suche/', type: 'government' }
const P = [
  { first: 'Heinrich', slug: 'heinrich-mann', raw: 3714, by: null, dy: null },
  { first: 'Klaus', slug: 'klaus-mann', raw: 1764, by: 1906, dy: 1949 },
  { first: 'Erika', slug: 'erika-mann', raw: 3374, by: 1905, dy: 1969 },
]
async function main() {
  console.log(`\n── Mann family ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  const pg = newPgClient(); await pg.connect()
  try {
    for (const p of P) console.log(p.slug, 'author exists:', (await pg.query(`select 1 from authors where slug=$1`, [p.slug])).rowCount, '| book exists:', (await pg.query(`select 1 from books where slug=$1`, [`saemtliche-schriften-${p.first.toLowerCase()}-mann`])).rowCount)
    if (!APPLY) return
    await pg.query('BEGIN')
    try {
      const sid = (await pg.query(`insert into ban_sources (source_name,source_url,source_type,verification_status,accessed_at) values ($1,$2,$3,'unverified',now()) on conflict (source_url) do update set accessed_at=now() returning id`, [SRC.name, SRC.url, SRC.type])).rows[0].id
      for (const p of P) {
        let a = (await pg.query(`select id from authors where slug=$1`, [p.slug])).rows[0]?.id
        if (!a) a = (await pg.query(`insert into authors (slug,display_name,birth_year,death_year,birth_country) values ($1,$2,$3,$4,'Germany') returning id`, [p.slug, `${p.first} Mann`, p.by, p.dy])).rows[0].id
        const desc = `The Reich list of harmful and undesirable writing, as of 31 December 1938, names "Mann, ${p.first}: Sämtliche Schriften" (all writings).`
        const b = (await pg.query(`insert into books (title,slug,original_language,genres,is_blanket_works,description_ban,description_ban_status) values ($1,$2,'de','{literary-fiction}',true,$3,'human_curated') returning id`, [`Sämtliche Schriften (${p.first} Mann)`, `saemtliche-schriften-${p.first.toLowerCase()}-mann`, desc])).rows[0].id
        await pg.query(`insert into book_authors (book_id,author_id,role) values ($1,$2,'author')`, [b, a])
        const ban = (await pg.query(`insert into bans (book_id,country_code,year_started,action_type,status,confidence,scope_id,description) values ($1,'DE',1938,'banned','historical','verified',4,$2) returning id`, [b, desc])).rows[0].id
        await pg.query(`insert into ban_source_links (ban_id,source_id) values ($1,$2)`, [ban, sid])
        console.log('  created', p.slug, 'author', a, 'book', b, 'ban', ban)
      }
      await pg.query('COMMIT')
    } catch (e) { await pg.query('ROLLBACK'); throw e }
    try { await pg.query('select refresh_all_materialized_views()'); console.log('MVs refreshed') } catch (e) { console.log('MV skip', (e as Error).message) }
    await bustPaths(P.flatMap(p => [`/authors/${p.slug}`, `/books/saemtliche-schriften-${p.first.toLowerCase()}-mann`]))
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
