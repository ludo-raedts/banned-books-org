// One author-level "all works" entry: Karel van het Reve on a KGB blacklist, from
// the same unsourced sentence in Michajlova 2009 as Gerard Reve's entry.
// Dry-run by default (rolls back); --apply writes.
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const TEXT = 'According to the translation scholar Irina Michajlova (2009), Karel van het Reve was on a KGB blacklist in the Soviet Union because he was critical of the country and had been declared an anti-communist. The article cites no source for this and names no title or year.'
const BIO = 'Karel van het Reve (1921–1999) was a Dutch Slavist, essayist and critic of the Soviet regime, and the elder brother of the writer Gerard Reve. He taught Slavic literature at Leiden and co-founded the Alexander Herzen Foundation, which published the work of Soviet dissidents.'
const SOURCE = ['Irina Michajlova, Uit de geschiedenis van de Russische vertalingen van de Nederlandse literatuur (Internationale Neerlandistiek, 2009), p. 11', 'https://www.dbnl.org/tekst/_nee005200901_01/_nee005200901_01_0019.php', 'academic']

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = async () => (await q(`select (select count(*)::int from bans) bans, (select count(*)::int from books) books, (select count(*)::int from authors) authors, (select count(*)::int from books where is_blanket_works) blanket`))[0]
  await q('begin')
  try {
    console.log('before', await tally())
    if ((await q(`select 1 from authors where slug = 'karel-van-het-reve'`)).length) throw new Error('author already present')
    const [author] = await q(`insert into authors (slug, display_name, birth_year, death_year, birth_country, original_language, bio)
      values ('karel-van-het-reve', 'Karel van het Reve', 1921, 1999, 'Netherlands', 'nl', $1) returning id`, [BIO])
    const [book] = await q(`insert into books (slug, title, original_language, is_blanket_works, description_ban, description_ban_status)
      values ('all-works-karel-van-het-reve', 'All works (Karel van het Reve)', 'nl', true, $1, 'human_curated') returning id`, [TEXT])
    await q(`insert into book_authors (book_id, author_id, role) values ($1,$2,'author')`, [book.id, author.id])
    const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, description, confidence)
      select $1,'SU',id,'restricted','historical',$2,'reported' from scopes where slug = 'government' returning id`, [book.id, TEXT])
    const [name, url, type] = SOURCE
    const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
      on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
    await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, s.id])
    const r = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = 'political' returning reason_id`, [ban.id])
    if (r.length !== 1) throw new Error('reason missing')
    console.log('after', await tally())
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await bustPaths(['/authors/karel-van-het-reve', '/countries/su'])
}
main().catch((e) => { console.error(e); process.exit(1) })
