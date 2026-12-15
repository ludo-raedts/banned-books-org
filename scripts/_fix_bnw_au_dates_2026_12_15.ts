import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'
const SRC = [
  { name: 'The Argus (Melbourne), 28 Jan 1933: Censorship of books. A farce that should be ended', url: 'https://trove.nla.gov.au/search?keyword=%22Censorship%20of%20books%22%20%22farce%20that%20should%20be%20ended%22', type: 'news' },
  { name: 'Evening Post / NZ press, 8 Jan 1948: Australia lifts ban on over 100 famous books (Papers Past)', url: 'https://paperspast.natlib.govt.nz/newspapers/NA19480108.2.63', type: 'news' },
]
const DESC = 'Australia prohibited the import of Brave New World as obscene under the Customs Act 1901 (s. 52(c)), by decision of the Minister for Customs. The book had circulated freely for about a year when the ban made news in January 1933 (The Argus, 28 Jan 1933; National Archives file D596, 1933/1671, memorandum of 18 January 1933); some sources date the prohibition to 1932. It was still prohibited in a 1937 file (A425, 1937/9526) and was released around 1937 after an Appeal Censor was appointed: a 1948 press report lists it among books whose ban had been lifted about ten years earlier. The exact release date is not confirmed.'
async function main() {
  const pg = newPgClient(); await pg.connect()
  try {
    const r = (await pg.query(`select id,year_started,year_ended from bans where book_id=12 and country_code='AU'`)).rows
    if (r.length !== 1) throw new Error('rows ' + r.length)
    console.log(r[0], '→ 1933–1937')
    if (!isApply()) return
    await pg.query('BEGIN')
    await pg.query(`update bans set year_started=1933, year_ended=1937, ban_status='historical', description=$2 where id=$1`, [r[0].id, DESC])
    for (const s of SRC) {
      const sid = (await pg.query(`insert into ban_sources (source_name,source_url,source_type,verification_status,accessed_at) values ($1,$2,$3,'unverified',now()) on conflict (source_url) do update set accessed_at=now() returning id`, [s.name, s.url, s.type])).rows[0].id
      await pg.query(`insert into ban_source_links (ban_id,source_id) values ($1,$2) on conflict do nothing`, [r[0].id, sid])
    }
    await pg.query('COMMIT')
    await pg.query('select refresh_all_materialized_views()')
    await bustPaths(['/books/brave-new-world'])
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
