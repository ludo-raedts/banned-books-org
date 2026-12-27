// Three thinly sourced Harry Potter bans, added on the owner's request and
// stored with confidence 'unverified' and hedged wording.
// Dry-run by default (rolls back); --apply writes.
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const ALBAWABA = ['Al Bawaba, Harry Potter’s magic vanishes in Saudi Arabia (12 September 2002)', 'https://www.albawaba.com/entertainment/harry-potter%E2%80%99s-magic-vanishes-saudi-arabia', 'news']
const EMORY = ['Emory Libraries research guide, Forbidden Fruit: Books', 'https://guides.libraries.emory.edu/forbidden-fruit/books', 'academic']
const NZH = ['New Zealand Herald, Potter readings banned (26 July 2000)', 'https://www.nzherald.co.nz/nz/potter-readings-banned/GSV6XAUHUNHJ2L3BKAUNKNXV5Q', 'news']
const HPANA = ['HPANA, report citing the Herald Sun (2 July 2003)', 'https://hpana.com/news/15784', 'web']

const SERIES = 'harry-potter-series'
const BANS = [
  { cc: 'SA', scope: 'government', institution: null, region: null, from: 2002, sources: [ALBAWABA, EMORY],
    text: 'In September 2002 it was reported that copies of the books had been taken off the shelves in Saudi Arabia over objections to occult themes and violence. No official decision has been found.' },
  { cc: 'NZ', scope: 'school', institution: 'Maranatha Christian School, Lower Hutt', region: 'Wellington', from: 2000, sources: [NZH],
    text: 'The New Zealand Herald mentioned in July 2000 that the school had reportedly banned the books, saying sorcery and magic had no place in the classroom.' },
  { cc: 'AU', scope: 'school', institution: 'Maranatha Christian College, Doveton and Endeavour Hills', region: 'Victoria', from: 2003, sources: [HPANA],
    text: 'It was reported in July 2003 that the college kept the books off its library shelves because they portray witchcraft as good.' },
]

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = () => q(`select count(n.id)::int bans, count(distinct n.country_code)::int countries from books b join bans n on n.book_id = b.id where b.slug = $1`, [SERIES])
  await q('begin')
  try {
    console.log('before', await tally())
    const [book] = await q(`select id from books where slug = $1`, [SERIES])
    for (const b of BANS) {
      if ((await q(`select 1 from bans where book_id = $1 and country_code = $2 and institution is not distinct from $3`, [book.id, b.cc, b.institution])).length) throw new Error(`already present: ${b.cc} ${b.institution}`)
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, region, institution, year_started, description, confidence)
        select $1, $2, id, 'banned', 'unclear', $4, $5, $6, $7, 'unverified' from scopes where slug = $3 returning id`,
        [book.id, b.cc, b.scope, b.region, b.institution, b.from, b.text])
      for (const [name, url, type] of b.sources) {
        const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
          on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
        await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, s.id])
      }
      await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = 'religious'`, [ban.id])
    }
    console.log('added', BANS.length, 'after', await tally())
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await bustPaths([`/books/${SERIES}`, '/authors/j-k-rowling', '/countries/sa', '/countries/nz', '/countries/au'])
}
main().catch((e) => { console.error(e); process.exit(1) })
