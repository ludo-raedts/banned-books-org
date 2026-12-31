// Three author-level "all works" bans (is_blanket_works pseudo-books), see
// docs/drafts/multi-country-research/proposal-blanket-bans-marx-shakespeare.md.
// Dry-run by default (rolls back); --apply writes.
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const LISTE = ['Liste des schädlichen und unerwünschten Schrifttums, Stand vom 31. Dezember 1938 (scan, ULB Bonn)', 'https://digitale-sammlungen.ulb.uni-bonn.de/download/pdf/7601450', 'government']
const FOLGER = ['Folger Shakespeare Library, Shakespeare Unlimited episode 51: Worlds Elsewhere', 'https://www.folger.edu/podcasts/shakespeare-unlimited/shakespeare-unlimited-episode-51/', 'academic']

const WORKS = [
  { slug: 'saemtliche-schriften-karl-marx', title: 'Sämtliche Schriften (Karl Marx)', lang: 'de', author: 'karl-marx', cc: 'DE', from: 1938, to: 1945, src: LISTE,
    text: 'The Reich list of harmful and undesirable writing, as of 31 December 1938, names "Marx, Karl: Sämtliche Schriften von und über" (all writings by and about him).' },
  { slug: 'saemtliche-schriften-john-reed', title: 'Sämtliche Schriften (John Reed)', lang: 'de', author: 'john-reed', cc: 'DE', from: 1938, to: 1945, src: LISTE,
    text: 'The Reich list of harmful and undesirable writing, as of 31 December 1938, names "Reed, John: Sämtliche Schriften" (all writings).' },
  { slug: 'all-works-william-shakespeare', title: 'All works (William Shakespeare)', lang: 'en', author: 'william-shakespeare', cc: 'CN', from: 1966, to: 1976, src: FOLGER,
    text: 'During the Cultural Revolution all of Shakespeare’s works were banned in China along with other foreign writers: the plays could not be staged or taught, and translations were burned.' },
]

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = async () => (await q(`select (select count(*)::int from bans) bans, (select count(*)::int from books) books, (select count(*)::int from books where is_blanket_works) blanket`))[0]
  await q('begin')
  try {
    console.log('before', await tally())
    for (const w of WORKS) {
      const [author] = await q(`select id from authors where slug = $1`, [w.author])
      if (!author) throw new Error(`no author ${w.author}`)
      if ((await q(`select 1 from books b join book_authors a on a.book_id = b.id join bans n on n.book_id = b.id where a.author_id = $1 and b.is_blanket_works and n.country_code = $2`, [author.id, w.cc])).length) throw new Error(`already present: ${w.slug}`)
      const [book] = await q(`insert into books (slug, title, original_language, is_blanket_works, description_ban, description_ban_status)
        values ($1,$2,$3,true,$4,'human_curated') returning id`, [w.slug, w.title, w.lang, w.text])
      await q(`insert into book_authors (book_id, author_id, role) values ($1,$2,'author')`, [book.id, author.id])
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, year_started, year_ended, description, confidence)
        select $1,$2,id,'banned','historical',$3,$4,$5,'verified' from scopes where slug = 'government' returning id`, [book.id, w.cc, w.from, w.to, w.text])
      const [name, url, type] = w.src
      const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
        on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
      await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, s.id])
      await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = 'political'`, [ban.id])
    }
    console.log('after', await tally())
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await bustPaths([...WORKS.map((w) => `/authors/${w.author}`), '/countries/de', '/countries/cn'])
}
main().catch((e) => { console.error(e); process.exit(1) })
