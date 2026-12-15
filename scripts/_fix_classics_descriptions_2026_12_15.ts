#!/usr/bin/env tsx
/** 2026-12-15: align description_ban (the "why it was banned" paragraph) with the verified facts and the new history texts.
 *  Removes claims our verification contradicted (Lebanon/Malaysia Diary "banned", Confederate-wide Uncle Tom ban, Austria/Tehran
 *  memoir for Lolita, Portugal Kapital, Soviet 1941 Darkness at Noon ...). Marks them human_curated so pipelines leave them alone.
 *    pnpm tsx --env-file=.env.local scripts/_fix_classics_descriptions_2026_12_15.ts [--apply] */
import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const D: Record<number, string> = {
8: `Orwell's satire of the Russian Revolution and Stalinism was kept from readers by communist states (in Czechoslovakia after 1948, in the Soviet Union until 1988), and it has been objected to elsewhere for other reasons: for its talking pigs in the Gulf, where the United Arab Emirates barred it from private schools in 2002, and for its "political theories" in some US schools.`,
12: `Australia prohibited it as obscene in the early 1930s, and our records also show a ban in Ireland in 1932; objections centred on sexual content, drug use and anti-religious ideas. It has been repeatedly challenged in US schools for similar reasons.`,
27: `Challenged in US schools for sexual passages in the unabridged edition. In Lebanon a private school dropped textbook excerpts in 2009 under pressure from Hezbollah supporters; no state ban has been found.`,
47: `Its antislavery arguments made owning it dangerous in parts of the slaveholding South: in 1857 a free Black minister in Maryland was sentenced to ten years for possessing a copy. It has since been challenged in US schools for racial stereotypes and language.`,
51: `Judged obscene because of its subject, a middle-aged man's sexual relationship with a twelve-year-old girl. Customs seized the Olympia Press edition in Britain from 1955, and France banned it from December 1956 until July 1959; Argentina, Australia, Belgium, Burma, New Zealand and South Africa also acted against it, mostly through customs or municipal powers.`,
52: `Prosecuted as obscene for its sexual frankness and language. In the United States the Little Review editors were convicted in 1921 for publishing episodes, and customs kept the book out until Judge Woolsey ruled in 1933 that it was not obscene. Britain barred it until 1936, and it was also prohibited in Canada (1923–49) and Australia.`,
63: `Burned in the Nazi book burnings of 1933 and censored, seized or prosecuted under many anti-communist regimes for its advocacy of socialist revolution and its critique of capitalism.`,
85: `Suppressed in the Soviet Union from 1973 for its exposure of the labour-camp system: the manuscript archive was seized, foreign editions were ordered seized in 1974, and people who circulated copies were prosecuted.`,
88: `Not published in the Soviet Union until 1988, because its portrayal of party purges, forced confession and ideological betrayal was read as a direct critique of Stalinist totalitarianism; no formal ban order has been found.`,
560: `Restricted under anti-communist regimes, because Marxist economic theory was treated as subversive: in Francoist Spain cheap abridged editions were seized in 1968, and in South Korea a publisher was jailed in 1987 for printing a translation.`,
}
const APPLY = isApply()
async function main() {
  const pg = newPgClient(); await pg.connect()
  try {
    const ids = Object.keys(D).map(Number)
    const rows = (await pg.query(`select id,slug,description_ban,description_ban_status from books where id=any($1)`, [ids])).rows
    if (rows.length !== ids.length) throw new Error('rows ' + rows.length)
    for (const r of rows) console.log(`${r.id} ${r.slug} [${r.description_ban_status}] ${(r.description_ban ?? '').length} → ${D[r.id].length}`)
    if (!APPLY) return
    await fs.writeFile('data/classics-descriptions-backup-2026-12-15.json', JSON.stringify(rows, null, 1))
    await pg.query('BEGIN')
    try { for (const r of rows) await pg.query(`update books set description_ban=$2, description_ban_status='human_curated' where id=$1`, [r.id, D[r.id]]); await pg.query('COMMIT') }
    catch (e) { await pg.query('ROLLBACK'); throw e }
    await bustPaths(rows.map(r => `/books/${r.slug}`))
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
