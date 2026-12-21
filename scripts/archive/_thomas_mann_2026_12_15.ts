#!/usr/bin/env tsx
/** 2026-12-15: Thomas Mann — corrects 7 ban rows, adds two author-wide records (DE 1938, NO 1944), replaces the template tail of the bio.
 *  Research: data/thomas-mann-research-2026-12-15.md.   pnpm tsx --env-file=.env.local scripts/_thomas_mann_2026_12_15.ts [--apply] */
import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply()
type Src = { name: string; url: string; type: string }
const S: Record<string, Src> = {
  berlin: { name: 'Liste des schädlichen und unerwünschten Schrifttums, Stand 31 Dec 1938, p. 91 (Berlin.de "Verbannte Bücher" dataset)', url: 'https://www.berlin.de/verbannte-buecher/suche/', type: 'government' },
  otto: { name: 'Liste Otto, 3e édition (10 May 1943) — Liste des ouvrages interdits (Kl-Z)', url: 'https://fr.wikisource.org/wiki/Ouvrages_littéraires_non_désirables_en_France/Liste_Kl-Z', type: 'government' },
  no: { name: 'Nasjonal samling, "Beslaglagte bøker", Bilag til PM nr. 8 (1944)', url: 'https://urn.nb.no/URN:NBN:no-nb_digibok_2021032348574', type: 'government' },
  barbian: { name: 'Jan-Pieter Barbian, Literaturpolitik im "Dritten Reich" (1995)', url: 'https://archive.org/details/literaturpolitik0000barb', type: 'reference' },
  scholz: { name: 'Christiane Scholz, Literaturpolitik im Nationalsozialismus (MA thesis, JKU Linz, 2018), p. 32', url: 'https://epub.jku.at/obvulihs/download/pdf/2581852', type: 'reference' },
}
const PATCH: { id: number; patch: Record<string, unknown>; srcs: Src[] }[] = [
  { id: 4785, patch: { year_started: 1934, region: 'Bavaria', confidence: 'reported', description: 'The Bavarian Political Police banned The Magic Mountain and Royal Highness in 1934, along with some of Mann\'s speeches and essays; elsewhere in Germany his books stayed on sale. Two days after Mann was stripped of German citizenship on 2 December 1936, the Reich Chamber of Literature had all his writings in the Reich seized. The Reich list of harmful and undesirable writing as of 31 December 1938 lists "all writings" by Thomas Mann.' }, srcs: [S.barbian, S.scholz, S.berlin] },
  { id: 28924, patch: { year_started: 1943, confidence: 'verified', description: 'The 3rd edition of the Liste Otto ("Ouvrages littéraires non désirables en France", 10 May 1943), compiled by the Syndicat des éditeurs at the direction of the German Propaganda-Abteilung, bans "all his works" in occupied France.' }, srcs: [S.otto] },
  { id: 57981, patch: { confidence: 'verified' }, srcs: [S.no] },
  { id: 58382, patch: { confidence: 'verified' }, srcs: [S.no] },
  { id: 58384, patch: { confidence: 'verified' }, srcs: [S.no] },
  { id: 37827, patch: { confidence: 'verified' }, srcs: [S.berlin] },
  { id: 39092, patch: { confidence: 'verified' }, srcs: [S.berlin] },
]
const NEW = [
  { title: 'Sämtliche Schriften (Thomas Mann)', slug: 'saemtliche-schriften-thomas-mann', lang: 'de', cc: 'DE', year: 1938, desc: 'The Reich list of harmful and undesirable writing, as of 31 December 1938, names "Mann, Thomas: Sämtliche Schriften" (all writings). The works had already been seized Reich-wide in December 1936, after Mann was stripped of German citizenship.', src: S.berlin },
  { title: 'Alle bøker (Thomas Mann)', slug: 'alle-boker-thomas-mann', lang: 'no', cc: 'NO', year: 1944, desc: 'The 1944 confiscation list of the Nasjonal Samling regime in occupied Norway ("Beslaglagte bøker", Section I: all books by the following authors) names Thomas Mann.', src: S.no },
]
const BIO_TAIL = ' Mann was censored chiefly by Nazi Germany and its occupation regimes. In May 1933 two political texts, Von deutscher Republik and Deutsche Ansprache, were blacklisted and burned by Nazi students; his novels stayed on sale. In 1934 the Bavarian Political Police banned The Magic Mountain and Royal Highness, and two days after he lost his German citizenship on 2 December 1936 all his works were seized. The Reich list of harmful and undesirable writing as of 31 December 1938 names all his writings, the 1943 Liste Otto in occupied France names all his works, and a 1944 confiscation list in occupied Norway names all his books.'
async function main() {
  console.log(`\n── Thomas Mann ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  const pg = newPgClient(); await pg.connect()
  try {
    const ids = PATCH.map(p => p.id)
    const old = (await pg.query(`select * from bans where id=any($1)`, [ids])).rows
    if (old.length !== ids.length) throw new Error('ban rows missing')
    const bio: string = (await pg.query(`select bio from authors where id=4314`)).rows[0].bio
    const tail = bio.indexOf('Their work has been subject')
    console.log('bio tail idx', tail, '…' + bio.slice(-160))
    const base = tail >= 0 ? bio.slice(0, tail).trimEnd() : bio.trimEnd()
    for (const n of NEW) console.log('  new book', n.title, (await pg.query(`select id from books where slug=$1`, [n.slug])).rowCount, 'existing')
    if (!APPLY) return
    await fs.writeFile('data/thomas-mann-backup-2026-12-15.json', JSON.stringify({ bans: old, bio }, null, 1))
    await pg.query('BEGIN')
    try {
      for (const p of PATCH) {
        const k = Object.keys(p.patch)
        if (k.length) await pg.query(`update bans set ${k.map((c, i) => `${c}=$${i + 2}`).join(',')} where id=$1`, [p.id, ...k.map(c => p.patch[c])])
        for (const s of p.srcs) {
          const sid = (await pg.query(`insert into ban_sources (source_name,source_url,source_type,verification_status,accessed_at) values ($1,$2,$3,'unverified',now()) on conflict (source_url) do update set accessed_at=now() returning id`, [s.name, s.url, s.type])).rows[0].id
          await pg.query(`insert into ban_source_links (ban_id,source_id) values ($1,$2) on conflict do nothing`, [p.id, sid])
        }
      }
      for (const n of NEW) {
        const b = (await pg.query(`insert into books (title,slug,original_language,genres,is_blanket_works,description_ban,description_ban_status) values ($1,$2,$3,'{literary-fiction}',true,$4,'human_curated') returning id`, [n.title, n.slug, n.lang, n.desc])).rows[0].id
        await pg.query(`insert into book_authors (book_id,author_id,role) values ($1,4314,'author')`, [b])
        const ban = (await pg.query(`insert into bans (book_id,country_code,year_started,action_type,status,confidence,scope_id,description) values ($1,$2,$3,'banned','historical','verified',4,$4) returning id`, [b, n.cc, n.year, n.desc])).rows[0].id
        const sid = (await pg.query(`insert into ban_sources (source_name,source_url,source_type,verification_status,accessed_at) values ($1,$2,$3,'unverified',now()) on conflict (source_url) do update set accessed_at=now() returning id`, [n.src.name, n.src.url, n.src.type])).rows[0].id
        await pg.query(`insert into ban_source_links (ban_id,source_id) values ($1,$2)`, [ban, sid])
        console.log('  created', n.slug, b, 'ban', ban)
      }
      await pg.query(`update books set description_ban=$1, description_ban_status='human_curated' where id=15908`, [PATCH[1].patch.description])
      await pg.query(`update authors set bio=$1, updated_at=now() where id=4314`, [base + BIO_TAIL])
      await pg.query('COMMIT')
    } catch (e) { await pg.query('ROLLBACK'); throw e }
    try { await pg.query('select refresh_all_materialized_views()'); console.log('MVs refreshed') } catch (e) { console.log('MV skip', (e as Error).message) }
    await bustPaths(['/authors/thomas-mann', '/books/the-magic-mountain', '/books/toutes-ses-oeuvres-thomas-mann', ...NEW.map(n => `/books/${n.slug}`)])
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
