#!/usr/bin/env tsx
/** 2026-12-14: six verified Mein Kampf (book 557) bans from data/mein-kampf-verification-2026-12-14.md
 *  (only claims whose source page was opened). commitNewBanForBook writes active/historical only; action/confidence patched after.
 *    pnpm tsx --env-file=.env.local scripts/_add_mein_kampf_bans_2026_12_14.ts [--apply] */
import { newPgClient } from '../src/lib/wikipedia/importer'
import { commitNewBanForBook } from '../src/lib/imports/review-commit'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply(); const BOOK = 557
type Src = { name: string; url: string; type: string }
const ITEMS: { cc: string; year: number; yearEnded: number | null; action: 'banned' | 'restricted'; status: 'active' | 'historical'; reason: string; conf: string; desc: string; srcs: Src[] }[] = [
  { cc: 'BR', year: 1971, yearEnded: null, action: 'banned', status: 'historical', reason: 'racial', conf: 'reported',
    desc: 'In July 1971 Brazilian Justice Minister Alfredo Buzaid banned the publication, circulation, distribution and sale of Mein Kampf as inciting hatred against the Jewish people, and copies were seized from bookshops and the publisher. The order cited a Brazilian law of October 1956 on genocide and incitement. The order\'s number and any later lifting were not found.',
    srcs: [{ name: 'JTA: Brazil bans Mein Kampf as inciter of hatred (23 Jul 1971)', url: 'https://www.jta.org/archive/brazil-bans-mein-kampf-as-inciter-of-hatred', type: 'news' }] },
  { cc: 'DE', year: 2018, yearEnded: null, action: 'restricted', status: 'active', reason: 'racial', conf: 'verified',
    desc: 'On 5 February 2018 the Federal Review Board for Media Harmful to Minors (BPjM, now BzKJ) placed an unabridged, unaltered 1943-edition reprint of Mein Kampf published by Verlag Der Schelm on List B of the index (decision G 1/18; announced in the Bundesanzeiger on 26 February 2018), following the Forchheim district court judgment of 27 October 2016 (§130 StGB, incitement to hatred). The decision covers this one reprint, not the book in general (the annotated critical edition is not affected). The current index status was not re-checked.',
    srcs: [{ name: 'BPjM decision G 1/18 of 5 Feb 2018 (obtained via FragDenStaat)', url: 'https://fragdenstaat.de/en/request/indizierung-zur-adolf-hitler-mein-kampf/', type: 'government' }] },
  { cc: 'LT', year: 1934, yearEnded: null, action: 'banned', status: 'historical', reason: 'political', conf: 'reported',
    desc: 'On 5 March 1934 the acting director of the Lithuanian State Security Department, Augustinas Povilaitis, decided to prohibit Hitler\'s Mein Kampf from distribution in Lithuania (Lithuanian Central State Archives, f. 402, ap. 11, b. 355, l. 171). A contemporary JTA report of 22 March 1934 says the government had banned its sale the day before. The end of the prohibition was not established.',
    srcs: [{ name: 'Riaubienė, Censorship of foreign publications in Lithuania of the interwar period, Knygotyra 75 (2020), footnote 58', url: 'https://www.zurnalai.vu.lt/knygotyra/article/download/22294/21507/40152', type: 'academic' },
           { name: 'JTA: Lithuanian government banned the sale of Mein Kampf (22 Mar 1934)', url: 'https://jta.org/archive/the-lithuanian-government-yesterday-banned-the-sale-of', type: 'news' }] },
  { cc: 'HU', year: 1996, yearEnded: null, action: 'restricted', status: 'historical', reason: 'racial', conf: 'reported',
    desc: 'After the first Hungarian translation appeared in 1996 (publisher Áron Monus), Budapest prosecutors suspended its sale in late November 1996, about three weeks after a complaint by the Jewish community, citing the law against incitement to racial hatred. Hungarian courts then dealt with the publisher\'s free-speech challenge; the final outcome and the date the restriction ended were not established in the sources checked.',
    srcs: [{ name: 'JTA: Hungarian Jewish protests lead to ban of Mein Kampf (17 Dec 1996)', url: 'https://www.jta.org/archive/hungarian-jewish-protests-lead-to-ban-of-mein-kampf-2', type: 'news' }] },
  { cc: 'RO', year: 1993, yearEnded: 1993, action: 'restricted', status: 'historical', reason: 'racial', conf: 'reported',
    desc: 'In April 1993 distribution of the first Romanian-language edition was stopped by the Sibiu branch of the Prosecutor-General\'s office under the Penal Code provision against incitement. On appeal Prosecutor General Manea Dragulin ruled that publication did not infringe the law and lifted the stop; after a request from the President to review, he maintained that position in November 1993.',
    srcs: [{ name: 'RFE/RL, 21 Mar 2001: report on the 1993 Romanian edition of Mein Kampf', url: 'https://www.rferl.org/a/1342526.html', type: 'news' }] },
  { cc: 'FR', year: 1934, yearEnded: null, action: 'banned', status: 'historical', reason: 'other', conf: 'reported',
    desc: 'On 18 June 1934 the Commercial Court of the Seine ruled in favour of Hitler\'s publisher Franz Eher Verlag against the Paris publisher Fernand Sorlot over an unauthorised French translation (Mon Combat): the stock was to be destroyed and further publication was barred under penalty. This was a copyright ruling, not a content ban.',
    srcs: [{ name: 'LEDDV: 1934, Hitler contre son propre livre (5 Jun 2021)', url: 'https://www.leddv.fr/?p=2172', type: 'news' },
           { name: 'Legipresse: Retour sur le jugement Mein Kampf du Tribunal de commerce de la Seine du 18 juin 1934', url: 'https://www.legipresse.com/011-50968-retour-sur-le-jugement-mein-kampf-du-tribunal-du-commerce-de-la-seine-du-18-juin-1934.html', type: 'legal' }] },
]
async function main() {
  console.log(`\n── add Mein Kampf bans ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  const pg = newPgClient(); await pg.connect()
  try {
    const count = async () => (await pg.query(`select count(*)::int n from bans where book_id=$1`, [BOOK])).rows[0].n
    console.log('before:', await count())
    for (const it of ITEMS) {
      const ex = (await pg.query(`select id from bans where book_id=$1 and country_code=$2 and year_started=$3 and scope_id=4`, [BOOK, it.cc, it.year])).rows[0]
      console.log(`  ${ex ? 'EXISTS #' + ex.id : 'ADD'} ${it.cc} ${it.year}${it.yearEnded ? '–' + it.yearEnded : ''} ${it.action}/${it.status}`)
      if (!APPLY || ex) continue
      const r = await commitNewBanForBook({ book_id: BOOK, country_code: it.cc, scope_slug: 'government', action_type: 'banned', ban_status: it.status,
        year: it.year, reason_slug: it.reason, description_ban: it.desc, source_url: it.srcs[0].url, source_name: it.srcs[0].name, source_type: it.srcs[0].type }, pg)
      for (const s of it.srcs.slice(1)) {
        const sid = (await pg.query(`insert into ban_sources (source_name,source_url,source_type,verification_status,accessed_at) values ($1,$2,$3,'unverified',now()) on conflict (source_url) do update set accessed_at=now() returning id`, [s.name, s.url, s.type])).rows[0].id
        await pg.query(`insert into ban_source_links (ban_id,source_id) values ($1,$2) on conflict do nothing`, [r.ban_id, sid])
      }
      await pg.query(`update bans set action_type=$2, year_ended=$3, confidence=$4 where id=$1`, [r.ban_id, it.action, it.yearEnded, it.conf])
      console.log(`     → ban #${r.ban_id}`)
    }
    console.log('after:', await count())
    if (APPLY) { try { await pg.query('select refresh_all_materialized_views()'); console.log('MVs refreshed') } catch (e) { console.log('MV skip', (e as Error).message) }; await bustPaths(['/books/mein-kampf']) }
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
