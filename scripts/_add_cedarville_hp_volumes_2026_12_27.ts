// Cedarville (Counts v. Cedarville, 2002–2003) restricted all four Harry Potter
// books then published. Adds volumes 2–4 as books, each with that restriction.
// Dry-run by default (rolls back); --apply writes.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const BOOKS = [
  { slug: 'harry-potter-chamber-of-secrets', title: 'Harry Potter and the Chamber of Secrets', year: 1998,
    about: 'In the second book of the series, Harry returns to Hogwarts, where students are being attacked and left petrified, and a message on a wall says the Chamber of Secrets has been opened.' },
  { slug: 'harry-potter-prisoner-of-azkaban', title: 'Harry Potter and the Prisoner of Azkaban', year: 1999,
    about: 'In the third book of the series, Sirius Black escapes from the wizard prison Azkaban, and Harry learns how Black is connected to his parents.' },
  { slug: 'harry-potter-goblet-of-fire', title: 'Harry Potter and the Goblet of Fire', year: 2000,
    about: 'In the fourth book of the series, Harry is unexpectedly entered in the Triwizard Tournament, a dangerous contest between three wizarding schools.' },
]

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = () => q(`select (select count(*)::int from books) books, (select count(*)::int from bans) bans`)
  await q('begin')
  const ids: number[] = []
  try {
    console.log('before', await tally())
    const [first] = await q(`select id, genres from books where slug = 'harry-potter-philosophers-stone'`)
    const [ban] = await q(`select * from bans where book_id = $1 and institution = 'Cedarville School District'`, [first.id])
    for (const b of BOOKS) {
      const dupe = await q(`select id from books where slug = $1 or lower(title) = lower($2)`, [b.slug, b.title])
      if (dupe.length) throw new Error(`already present: ${b.title}`)
      const [book] = await q(`insert into books (slug, title, original_language, first_published_year, genres, description_book, ai_drafted, inclusion_rationale)
        values ($1, $2, 'en', $3, $4, $5, true, $6) returning id`,
        [b.slug, b.title, b.year, first.genres, b.about, 'Restricted by the Cedarville, Arkansas, school board in 2002; a federal court lifted the restriction in 2003.'])
      ids.push(Number(book.id))
      await q(`insert into book_authors (book_id, author_id, role) select $1, author_id, role from book_authors where book_id = $2`, [book.id, first.id])
      const [copy] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, region, institution, year_started, year_ended, description)
        select $1, country_code, scope_id, action_type, status, region, institution, year_started, year_ended, description from bans where id = $2 returning id`, [book.id, ban.id])
      await q(`insert into ban_source_links (ban_id, source_id, locator) select $1, source_id, locator from ban_source_links where ban_id = $2`, [copy.id, ban.id])
      await q(`insert into ban_reason_links (ban_id, reason_id) select $1, reason_id from ban_reason_links where ban_id = $2`, [copy.id, ban.id])
    }
    console.log('after', await tally(), 'new book ids', ids)
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  writeFileSync('data/cedarville-hp-book-ids.json', JSON.stringify(ids))
  await bustPaths(['/authors/j-k-rowling', ...BOOKS.map((b) => `/books/${b.slug}`)])
}
main().catch((e) => { console.error(e); process.exit(1) })
