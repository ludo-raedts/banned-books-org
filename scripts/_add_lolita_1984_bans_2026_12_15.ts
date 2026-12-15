#!/usr/bin/env tsx
/** 2026-12-15: new bans for Lolita (book 51) and 1984 (book 4) from data/lolita-ban-research-2026-12-15.md and
 *  data/1984-ban-research-2026-12-15.md. Only claims with an opened scholarly/news source, or two sources; partial evidence is
 *  imported as confidence 'reported' with the uncertainty said in the description. Left out on purpose: Algeria 1959 (seizures in
 *  bookshops, country code a judgement call), Czechoslovakia for 1984 (no start year: new bans need one), Spain 1952 (cuts, not a ban),
 *  China 2018 (search-term blocking, book on sale), Latvia 1983 (Wikipedia lead only).
 *  commitNewBanForBook writes active/historical only; action, status, year_ended, institution and confidence are patched after.
 *    pnpm tsx --env-file=.env.local scripts/_add_lolita_1984_bans_2026_12_15.ts [--apply] */
import { newPgClient } from '../src/lib/wikipedia/importer'
import { commitNewBanForBook } from '../src/lib/imports/review-commit'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const APPLY = isApply()
type Src = { name: string; url: string; type: string }
type Item = { book: number; cc: string; scope: string; year: number; yearEnded: number | null; action: 'banned' | 'restricted'; status: 'active' | 'historical' | 'unclear';
  institution?: string; actor?: string; reason: string; conf: string; desc: string; srcs: Src[] }
const LC: Src = { name: 'Loison-Charles, Nabokov et la censure, Miranda 15 (2017), from the Gallimard archives', url: 'https://journals.openedition.org/miranda/11223', type: 'academic' }
const CORNELL: Src = { name: 'Cornell University Library exhibit: Publishing Lolita', url: 'https://exhibits.library.cornell.edu/lolita/feature/publishing-lolita', type: 'museum' }
const ITEMS: Item[] = [
  { book: 51, cc: 'BE', scope: 'government', year: 1960, yearEnded: 1960, action: 'banned', status: 'historical', reason: 'sexual', conf: 'reported',
    desc: 'Belgian authorities banned Lolita on 15 February 1960 and lifted the ban by decree on 28 March 1960, after a supplementary inquiry (published in the Moniteur belge). The issuing ministry and legal basis are not named in the source; publisher Maurice Girodias wrote an open letter to the Interior Minister on 11 March 1960.',
    srcs: [LC, CORNELL] },
  { book: 51, cc: 'MM', scope: 'government', year: 1960, yearEnded: null, action: 'banned', status: 'historical', reason: 'other', conf: 'reported',
    desc: 'Burma is listed among the countries that banned Lolita, and in a letter of 11 March 1960 the publisher Girodias said the ban was still in force there. The authority, the start date and the end are not documented in the sources found.',
    srcs: [LC, CORNELL] },
  { book: 51, cc: 'SU', scope: 'government', year: 1959, yearEnded: 1989, action: 'banned', status: 'historical', reason: 'political', conf: 'reported',
    desc: 'Lolita was effectively banned in the Soviet Union, including Nabokov\'s own 1967 Russian translation, which circulated in samizdat; sources give mainly political reasons (Nabokov\'s émigré status), some say obscenity. The first official publication is dated 1989 (one source says 1986). No formal Glavlit order was found, and the start year is approximate.',
    srcs: [LC, { name: 'Vreme: The odyssey of Vladimir Nabokov, who loved butterflies', url: 'https://www.vreme.com/en/vreme/odiseja-vladimira-nabokova-koji-je-voleo-leptire-5/', type: 'news' }] },
  { book: 51, cc: 'US', scope: 'public_library', year: 1958, yearEnded: null, action: 'banned', status: 'historical', institution: 'Cincinnati Public Library', reason: 'sexual', conf: 'reported',
    desc: 'On 17 September 1958 the Cincinnati Public Library removed Lolita from its shelves. Only a short statement of the date was found; the end of the restriction is not documented.',
    srcs: [CORNELL] },
  { book: 4, cc: 'BY', scope: 'government', year: 2022, yearEnded: null, action: 'banned', status: 'unclear', reason: 'political', conf: 'reported',
    desc: 'In May 2022 Belarusian bookshops were ordered to withdraw all editions of 1984 from sale by 19 May; the publisher was detained on 16 May and about 200 copies were seized, according to the outlet Nasha Niva as relayed by Kyiv Post and Lit Hub. The issuing body and the order itself have not been seen, and another outlet reports officials denied a formal ban. Whether the restriction is still in force is not known.',
    srcs: [{ name: 'Kyiv Post: Orwell\'s sci-fi novel 1984 banned in Belarus (19 May 2022)', url: 'https://archive.kyivpost.com/ukraine-politics/orwells-sci-fi-novel-1984-banned-in-belarus.html', type: 'news' },
           { name: 'Literary Hub: Belarus has banned the sale of 1984 (20 May 2022)', url: 'https://lithub.com/belarus-has-banned-the-sale-of-1984/', type: 'news' }] },
]
async function main() {
  console.log(`\n── add Lolita + 1984 bans ── ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  const pg = newPgClient(); await pg.connect()
  try {
    const count = async (b: number) => (await pg.query(`select count(*)::int n from bans where book_id=$1`, [b])).rows[0].n
    console.log('before: Lolita', await count(51), '1984', await count(4))
    for (const it of ITEMS) {
      const sc = (await pg.query(`select id from scopes where slug=$1`, [it.scope])).rows[0]?.id
      const ex = (await pg.query(`select id from bans where book_id=$1 and country_code=$2 and year_started=$3 and scope_id=$4`, [it.book, it.cc, it.year, sc])).rows[0]
      console.log(`  ${ex ? 'EXISTS #' + ex.id : 'ADD'} book ${it.book} ${it.cc} ${it.year}${it.yearEnded ? '–' + it.yearEnded : ''} ${it.action}/${it.status}`)
      if (!APPLY || ex) continue
      const r = await commitNewBanForBook({ book_id: it.book, country_code: it.cc, scope_slug: it.scope, action_type: 'banned', ban_status: it.status === 'active' ? 'active' : 'historical',
        year: it.year, reason_slug: it.reason, description_ban: it.desc, source_url: it.srcs[0].url, source_name: it.srcs[0].name, source_type: it.srcs[0].type }, pg)
      for (const s of it.srcs.slice(1)) {
        const sid = (await pg.query(`insert into ban_sources (source_name,source_url,source_type,verification_status,accessed_at) values ($1,$2,$3,'unverified',now()) on conflict (source_url) do update set accessed_at=now() returning id`, [s.name, s.url, s.type])).rows[0].id
        await pg.query(`insert into ban_source_links (ban_id,source_id) values ($1,$2) on conflict do nothing`, [r.ban_id, sid])
      }
      await pg.query(`update bans set action_type=$2, status=$3, year_ended=$4, confidence=$5, institution=coalesce($6, institution), actor=coalesce($7, actor) where id=$1`,
        [r.ban_id, it.action, it.status, it.yearEnded, it.conf, it.institution ?? null, it.actor ?? null])
      console.log(`     → ban #${r.ban_id}`)
    }
    console.log('after: Lolita', await count(51), '1984', await count(4))
    if (APPLY) { try { await pg.query('select refresh_all_materialized_views()'); console.log('MVs refreshed') } catch (e) { console.log('MV skip', (e as Error).message) }; await bustPaths(['/books/lolita', '/books/1984']) }
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
