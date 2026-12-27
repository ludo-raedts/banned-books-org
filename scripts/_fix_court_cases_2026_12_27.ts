// Adds three US court cases to four existing books and documents the Strongsville
// row on Catch-22 (id 51). Dry-run by default (rolls back); --apply writes.
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const MINARCINI = ['Minarcini v. Strongsville City School District, 541 F.2d 577 (6th Cir. 1976)', 'https://law.justia.com/cases/federal/appellate-courts/F2/541/577/139059/']
const CASE = ['Case v. Unified School District No. 233, 908 F. Supp. 864 (D. Kan. 1995)', 'https://law.justia.com/cases/federal/district-courts/FSupp/908/864/1457522/']
const SUND = ['Sund v. City of Wichita Falls, 121 F. Supp. 2d 530 (N.D. Tex. 2000)', 'https://law.justia.com/cases/federal/district-courts/FSupp2/121/530/2505416']
const ACLU = ['ACLU, first victory in Texas public library censorship case (20 July 1999)', 'https://www.aclu.org/news/aclu-claims-first-victory-texas-public-library-censorship-case']

const STRONGSVILLE = 'Strongsville City School District'
const OLATHE = 'Unified School District No. 233 (Olathe)'
const WICHITA = 'Wichita Falls Public Library'

const WICHITA_TEXT = 'In July 1999 the Wichita Falls, Texas, public library moved the book from the youth section to the adult section. A city resolution required this once 300 cardholders had signed a petition. On 20 July 1999 a federal judge ordered it back for the time being, and in September 2000 the court ruled the resolution unconstitutional.'

const NEW = [
  { book: 'cats-cradle', scope: 'school', action: 'banned', institution: STRONGSVILLE, region: 'Ohio', from: 1972, to: 1976, reason: null, sources: [MINARCINI],
    text: 'The Strongsville, Ohio, school board voted on 19 August 1972 that the book could not be used as a text or kept in the school library. The motion in its minutes gave no reason. On 30 August 1976 the Sixth Circuit ruled that removing books from the school library violated the First Amendment.' },
  { book: 'annie-on-my-mind', scope: 'school', action: 'banned', institution: OLATHE, region: 'Kansas', from: 1993, to: 1995, reason: 'lgbtq', sources: [CASE],
    text: 'In December 1993 the superintendent of the Olathe, Kansas, school district had the book taken off library shelves. The school board backed him 4–2 on 6 January 1994. On 29 November 1995 a federal court found that the deciding motive was disagreement with the book’s ideas and ordered the copies returned.' },
  { book: 'heather-has-two-mommies', scope: 'public_library', action: 'restricted', institution: WICHITA, region: 'Texas', from: 1999, to: 1999, reason: 'lgbtq', sources: [SUND, ACLU], text: WICHITA_TEXT },
  { book: 'daddys-roommate', scope: 'public_library', action: 'restricted', institution: WICHITA, region: 'Texas', from: 1999, to: 1999, reason: 'lgbtq', sources: [SUND, ACLU], text: WICHITA_TEXT },
]

const CATCH22_TEXT = 'On 31 August 1972 the Strongsville, Ohio, school board voted to remove the book from the school library. On 30 August 1976 the Sixth Circuit ruled that removing books from the school library violated the First Amendment.'

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const slugs = [...NEW.map((n) => n.book), 'catch-22']
  const tally = () => q(`select b.slug, count(*)::int bans from books b join bans n on n.book_id = b.id
    where b.slug = any($1) group by 1 order by 1`, [slugs])
  const source = async ([name, url]: string[]) => (await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at)
    values ($1, $2, $3, now()) on conflict (source_url) do update set source_name = ban_sources.source_name returning id`,
    [name, url, url.includes('aclu.org') ? 'web' : 'court']))[0].id

  await q('begin')
  try {
    console.log('before', await tally())
    let added = 0
    for (const n of NEW) {
      const [book] = await q(`select id from books where slug = $1`, [n.book])
      const [scope] = await q(`select id from scopes where slug = $1`, [n.scope])
      const dupe = await q(`select id from bans where book_id = $1 and institution = $2`, [book.id, n.institution])
      if (dupe.length) { console.log('skip, already present:', n.book, n.institution); continue }
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, region, institution, year_started, year_ended, description)
        values ($1, 'US', $2, $3, 'historical', $4, $5, $6, $7, $8) returning id`,
        [book.id, scope.id, n.action, n.region, n.institution, n.from, n.to, n.text])
      for (const s of n.sources) await q(`insert into ban_source_links (ban_id, source_id) values ($1, $2)`, [ban.id, await source(s)])
      if (n.reason) {
        const res = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = $2 returning reason_id`, [ban.id, n.reason])
        if (res.length !== 1) throw new Error(`unknown reason ${n.reason}`)
      }
      added++
    }

    const updated = await q(`update bans set institution = $1, region = 'Ohio', year_ended = 1976, description = $2
      where id = 51 and year_started = 1972 and institution is null and book_id = (select id from books where slug = 'catch-22') returning id`,
      [STRONGSVILLE, CATCH22_TEXT])
    if (updated.length) await q(`insert into ban_source_links (ban_id, source_id) values (51, $1) on conflict do nothing`, [await source(MINARCINI)])

    console.log('added', added, 'updated', updated.length)
    console.log('after', await tally())
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await bustPaths(slugs.map((s) => `/books/${s}`))
}
main().catch((e) => { console.error(e); process.exit(1) })
