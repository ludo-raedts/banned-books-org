#!/usr/bin/env tsx
/** Heinrich Mann FR row → 1943 (Liste Otto 3rd ed., text read on Wikisource: "MANN Heinrich. — Toutes ses œuvres."); short bios for Klaus and Erika Mann. */
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply()
const D = 'The 3rd edition of the Liste Otto ("Ouvrages littéraires non désirables en France", 10 May 1943), compiled by the Syndicat des éditeurs at the direction of the German Propaganda-Abteilung, bans "all his works" in occupied France.'
const BIO: Record<string, string> = {
  'klaus-mann': 'Klaus Mann (18 November 1906 – 21 May 1949) was a German writer, the son of Thomas Mann and brother of Erika Mann. He left Germany in 1933 and wrote in exile, best known for his novel Mephisto (1936). His writings were among those named as "all writings" on the Reich list of harmful and undesirable writing as of 31 December 1938.',
  'erika-mann': 'Erika Mann (9 November 1905 – 27 August 1969) was a German actress, writer and lecturer, the daughter of Thomas Mann and sister of Klaus Mann. She founded the anti-Nazi cabaret Die Pfeffermühle in 1933 and left Germany the same year. Her writings were among those named as "all writings" on the Reich list of harmful and undesirable writing as of 31 December 1938.',
}
async function main() {
  console.log(APPLY ? 'APPLY' : 'DRY-RUN')
  const pg = newPgClient(); await pg.connect()
  try {
    console.log((await pg.query(`select id,year_started,confidence from bans where id=28923`)).rows, (await pg.query(`select slug,bio is null nb from authors where slug=any($1)`, [Object.keys(BIO)])).rows)
    if (!APPLY) return
    await pg.query('BEGIN')
    try {
      await pg.query(`update bans set year_started=1943, confidence='verified', description=$1 where id=28923 and book_id=15907`, [D])
      const sid = (await pg.query(`insert into ban_sources (source_name,source_url,source_type,verification_status,accessed_at) values ($1,$2,'government','unverified',now()) on conflict (source_url) do update set accessed_at=now() returning id`, ['Liste Otto, 3e édition (10 May 1943) — Liste des ouvrages interdits (Kl-Z)', 'https://fr.wikisource.org/wiki/Ouvrages_littéraires_non_désirables_en_France/Liste_Kl-Z'])).rows[0].id
      await pg.query(`insert into ban_source_links (ban_id,source_id) values (28923,$1) on conflict do nothing`, [sid])
      await pg.query(`update books set description_ban=$1, description_ban_status='human_curated' where id=15907`, [D])
      for (const [s, b] of Object.entries(BIO)) await pg.query(`update authors set bio=$1, updated_at=now() where slug=$2`, [b, s])
      await pg.query('COMMIT')
    } catch (e) { await pg.query('ROLLBACK'); throw e }
    try { await pg.query('select refresh_all_materialized_views()') } catch {}
    await bustPaths(['/authors/klaus-mann', '/authors/erika-mann', '/authors/heinrich-mann', '/books/toutes-ses-oeuvres-heinrich-mann'])
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
