// Open points after the quality sample (user-approved 2026-12-26). Dry run unless --apply.
//  - Hong Kong: the Wikipedia table says WHERE a title was removed (public library,
//    school, prisons, or only complained about); the import filed all as government.
//  - South Africa: Jacobsens list 62 already cites a March 1962 issue, so lists 62-71 are not 1961.
//  - Central York SD: the board adopted the freeze in November 2020, not 2021 (EdWeek).
//  - Huckleberry Finn 1885 and two Naked Lunch 1965 rows are not active.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

type Hk = { ban_id: string; scope_id: string; flags: string[][] }
const HK_SOURCE = 'Wikipedia: Book censorship in Hong Kong'
const EDWEEK = 'https://www.edweek.org/teaching-learning/district-that-banned-diverse-books-reverses-its-decision-after-pushback/2021/09'

async function main() {
  const hk: Hk[] = JSON.parse(readFileSync('data/hk-column-match-2026-12-26.json', 'utf8'))
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin')
  try {
    const scope = new Map((await pg.query('select id, slug from scopes')).rows.map((r) => [r.slug, r.id]))
    // columns: public libraries, school libraries, ebook/e-databases, CSD, complained
    const plan: Record<'public_library' | 'school' | 'prison' | 'complaint', string[]> = { public_library: [], school: [], prison: [], complaint: [] }
    for (const h of hk) {
      if (h.flags.length !== 1) continue
      const [pub, school, ebook, csd, complained] = h.flags[0]
      if (pub === '1') plan.public_library.push(h.ban_id)
      else if (school === '1') plan.school.push(h.ban_id)
      else if (csd === '1' && ebook === '0') plan.prison.push(h.ban_id)
      else if (complained === '1' && ebook === '0') plan.complaint.push(h.ban_id)
    }
    const ids = Object.values(plan).flat()
    const before = (await pg.query(
      `select n.* from bans n where n.id=any($1::bigint[]) and n.scope_id=$2
         and not exists (select 1 from ban_source_links l join ban_sources s on s.id=l.source_id where l.ban_id=n.id and s.source_name<>$3)`,
      [ids, scope.get('government'), HK_SOURCE])).rows
    const ok = new Set(before.map((r) => String(r.id)))
    const counts: Record<string, number> = {}
    for (const [key, list] of Object.entries(plan)) {
      const target = list.filter((id) => ok.has(String(id)))
      const r = key === 'complaint'
        ? await pg.query(`update bans set action_type='challenged', status='unclear' where id=any($1::bigint[])`, [target])
        : await pg.query('update bans set scope_id=$2 where id=any($1::bigint[])', [target, scope.get(key)])
      if (r.rowCount !== target.length) throw new Error(`hk ${key}: ${r.rowCount}/${target.length}`)
      counts[`hk_${key}`] = target.length
    }
    counts.hk_left = hk.length - before.length

    const run = async (label: string, sql: string, args: unknown[], expect: number) => {
      const r = await pg.query(sql, args)
      if (r.rowCount !== expect) throw new Error(`${label}: ${r.rowCount}, expected ${expect}`)
      counts[label] = expect
    }
    const rest = (await pg.query(
      `select * from bans where (country_code='ZA' and year_started=1961 and description ~ 'List No\\. (6[2-9]|7[01])\\M')
         or (institution='Central York School District' and year_started=2021) or id in (22,13116,13118)`)).rows
    await run('za_1961_to_1962', `update bans set year_started=1962 where country_code='ZA' and year_started=1961 and description ~ 'List No\\. (6[2-9]|7[01])\\M'`, [], 107)
    const cy = rest.filter((r) => r.institution === 'Central York School District').map((r) => r.id)
    await run('central_york_2020', `update bans set year_started=2020, year_ended=coalesce(year_ended, 2021) where id=any($1::bigint[])`, [cy], 435)
    const src = (await pg.query('select id from ban_sources where source_url=$1', [EDWEEK])).rows[0]?.id
      ?? (await pg.query(`insert into ban_sources (source_name, source_url, source_type) values ('EdWeek — District that banned diverse books reverses its decision (Sep 2021)', $1, 'news') returning id`, [EDWEEK])).rows[0].id
    await run('central_york_source', 'insert into ban_source_links (ban_id, source_id) select unnest($1::bigint[]), $2 on conflict do nothing', [cy, src], 435)
    await run('huck_historical', `update bans set status='historical' where id=22 and status='active'`, [], 1)
    await run('naked_lunch_superior_court', `update bans set status='rescinded', year_ended=1966 where id=13116 and status='active'`, [], 1)
    await run('naked_lunch_la', `update bans set status='historical' where id=13118 and status='active'`, [], 1)

    console.log(counts)
    if (isApply()) {
      writeFileSync('data/open-points-backup-2026-12-26.json', JSON.stringify([...before, ...rest]))
      await pg.query('commit'); console.log('applied')
    } else { await pg.query('rollback'); console.log('rolled back') }
  } catch (e) { await pg.query('rollback'); throw e } finally { await pg.end() }
}
main().catch((e) => { console.error(e); process.exit(1) })
