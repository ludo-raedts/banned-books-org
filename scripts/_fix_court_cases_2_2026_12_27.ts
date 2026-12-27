// Adds the Rochester (Todd) and Cedarville (Counts) court cases to two existing books. Dry-run by default (rolls back); --apply writes.
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const TODD = ['Todd v. Rochester Community Schools, 41 Mich. App. 320 (1972)', 'https://case-law.vlex.com/vid/todd-v-rochester-community-891978829']
const COUNTS = ['Counts v. Cedarville School District, 295 F. Supp. 2d 996 (W.D. Ark. 2003)', 'https://law.justia.com/cases/federal/district-courts/FSupp2/295/996/2307891/']
const CBS = ['CBS News / AP, Harry Potter Beats His Foes - Again (23 April 2003)', 'https://www.cbsnews.com/news/harry-potter-beats-his-foes-again/']

const NEW = [
  { book: 'slaughterhouse-five', scope: 'school', action: 'banned', institution: 'Rochester Community Schools', region: 'Michigan', from: 1971, to: 1972, reason: 'religious', sources: [TODD],
    text: 'A parent asked a court to stop the Rochester, Michigan, schools from teaching the novel because of its references to religion. In June 1971 the Oakland County Circuit Court ordered it removed from the school library and barred the district from promoting or recommending it. On 12 June 1972 the Michigan Court of Appeals reversed that judgment.' },
  { book: 'harry-potter-philosophers-stone', scope: 'school', action: 'restricted', institution: 'Cedarville School District', region: 'Arkansas', from: 2002, to: 2003, reason: 'religious', sources: [COUNTS, CBS],
    text: 'In June 2002 the Cedarville, Arkansas, school board voted 3–2, after a parent complained, that students could borrow the Harry Potter books only with a parent’s written permission. Board members said the books encouraged disobedience and the occult. In April 2003 a federal court ruled that the restriction violated the First Amendment and ordered the books back into general circulation.' },
]

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const slugs = NEW.map((n) => n.book)
  const tally = () => q(`select b.slug, count(*)::int bans from books b join bans n on n.book_id = b.id
    where b.slug = any($1) group by 1 order by 1`, [slugs])
  const source = async ([name, url]: string[]) => (await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at)
    values ($1, $2, $3, now()) on conflict (source_url) do update set source_name = ban_sources.source_name returning id`,
    [name, url, url.includes('cbsnews.com') ? 'news' : 'court']))[0].id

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

    console.log('added', added)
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
