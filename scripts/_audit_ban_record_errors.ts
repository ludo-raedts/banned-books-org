/** Read-only: error patterns in ban rows that no prose check can catch. Prints candidates, not verdicts.
 *  Usage: pnpm tsx --env-file=.env.local scripts/_audit_ban_record_errors.ts [--json=path] */
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'

// "Catalogue rows": not a single school/institution and not a register listing without a source.
const BASE = `from bans b join books k on k.id=b.book_id left join scopes s on s.id=b.scope_id left join countries c on c.code=b.country_code`
const COLS = `b.id ban_id, k.slug, b.country_code cc, b.year_started yr, b.year_ended, b.action_type, b.status, b.confidence, s.label_en scope, k.first_published_year pub, left(b.description, 300) description`

const CHECKS: Record<string, string> = {
  beforePublication: `select ${COLS} ${BASE} where b.year_started < k.first_published_year - 1`,
  // Same book, country and scope with more than one row and no institution to tell them apart.
  repeatedRows: `select ${COLS} ${BASE} where b.institution is null and (b.book_id, b.country_code, coalesce(b.scope_id,0), coalesce(b.region,'')) in
    (select book_id, country_code, coalesce(scope_id,0), coalesce(region,'') from bans where institution is null group by 1,2,3,4 having count(*)>1) order by k.slug, b.country_code, b.year_started`,
  saysNotBanned: `select ${COLS} ${BASE} where b.action_type='banned' and b.description ~* '(was|been|is) (never|not) (actually |formally |officially )?banned|no (formal |official )?ban (was|has)|never (formally |officially )?banned'`,
  storeOrPrivate: `select ${COLS} ${BASE} where b.action_type='banned' and b.institution is null and b.description ~* '(bookstores?|booksellers?|retailers?|marketplace|amazon|chain)\\M.{0,60}(removed|pulled|withdrew|stopped|halted|dropped)|(removed|pulled|withdrawn) (from )?(sale )?(by|from) (bookstores?|booksellers?|retailers?|shops)'`,
  // Description names another country next to a ban verb, and never names its own.
  otherCountry: `select ${COLS}, o.name_en other ${BASE} join countries o on o.code<>b.country_code
    where b.institution is null and length(o.name_en)>3 and b.description is not null
    and b.description ~* ('(banned|prohibited|seized|censored) (in|by) (the )?' || o.name_en || '\\M')
    and position(lower(c.name_en) in lower(b.description))=0`,
}
// Country-years holding an outsized share of a country's dated rows: placeholder or import-stamp years.
const PILEUP = `select country_code cc, year_started yr, count(*)::int n, total::int, round(100.0*count(*)/total)::int pct
  from (select country_code, year_started, count(*) over (partition by country_code) total from bans where year_started is not null and institution is null) t
  group by 1,2,total having count(*)>=10 and count(*) >= 0.25*total order by n desc`

async function main() {
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin read only')
  const out: Record<string, any[]> = {}
  out.totals = (await pg.query(`select count(*)::int rows, count(*) filter (where institution is null)::int non_institution, count(distinct book_id)::int books from bans`)).rows
  for (const [name, sql] of Object.entries(CHECKS)) out[name] = (await pg.query(sql)).rows
  out.yearPileup = (await pg.query(PILEUP)).rows
  await pg.query('rollback'); await pg.end()
  console.log(out.totals[0])
  for (const [name, rows] of Object.entries(out)) {
    if (name === 'totals') continue
    const by = rows.reduce((m: Record<string, number>, r) => ((m[r.cc] = (m[r.cc] ?? 0) + 1), m), {})
    console.log(`\n${name}: ${rows.length}`, name === 'yearPileup' ? rows : Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8))
  }
  const json = process.argv.find((a) => a.startsWith('--json='))?.slice(7)
  if (json) writeFileSync(json, JSON.stringify(out))
}
main().catch((e) => { console.error(e); process.exit(1) })
