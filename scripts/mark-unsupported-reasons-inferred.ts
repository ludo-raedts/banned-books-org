// Reason tags from sources that record no reason per title, stored as if stated
// (quality sample 2026-12-26). Marks them basis='inferred': dashed badge, no
// headline claim. Deletes nothing. 'other' is left alone.
//   group A: tags assigned per title by us, the source gives no reason at all
//   group B: one list-wide default from the list's purpose (mostly 'political')
// Dry run (rollback) unless --apply. --group=a|b limits to one group.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { flagValue, isApply } from './lib/cli'

const GROUPS: Record<'a' | 'b', string[]> = {
  a: ['Malaysia Ministry of Home Affairs (KDN)%', 'PEN America Index%', 'Texas Freedom to Read Project%'],
  b: [
    'Liste der verbannten Bücher%', 'Kai Ekholm,%', 'José Brandão,%', 'Argentina — APM Córdoba%',
    'Wikipedia: Book censorship in Hong Kong', 'Beslaglagte bøker%', 'Russian Ministry of Justice%',
    'Liste Otto, 3e édition%', 'A. V. Blum,%', 'PEN Belarus%', 'Olaf Simons (ed.)%',
    'Martina Spáčilová,%', 'Libros destruidos y prohibidos en dictadura%',
  ],
}
// Blum does state a ground now and then; only its 'political' default is unsupported.
const KEEP = `(src_names[1] like 'A. V. Blum,%' and r.slug <> 'political')`

async function main() {
  const g = flagValue('group') as 'a' | 'b' | undefined
  const patterns = g ? GROUPS[g] : [...GROUPS.a, ...GROUPS.b]
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin')
  try {
    // only bans whose every source is in the list: one reason-giving source keeps the tag
    await pg.query(`
      create temp table target on commit drop as
      with s as (
        select l.ban_id, array_agg(src.source_name order by src.source_name) src_names,
               bool_and(src.source_name like any($1::text[])) all_listed
        from ban_source_links l join ban_sources src on src.id = l.source_id group by l.ban_id)
      select brl.ban_id, brl.reason_id, r.slug, s.src_names[1] source, n.book_id
      from ban_reason_links brl
      join reasons r on r.id = brl.reason_id
      join s on s.ban_id = brl.ban_id
      join bans n on n.id = brl.ban_id
      where s.all_listed and brl.basis is null and r.slug <> 'other' and not ${KEEP}`, [patterns])

    const bySource = await pg.query(`select source, count(*)::int tags, count(distinct book_id)::int books from target group by 1 order by 2 desc`)
    console.table(bySource.rows.map((x) => ({ ...x, source: x.source.slice(0, 60) })))
    const headline = `select count(distinct n.book_id)::int n from ban_reason_links l join bans n on n.id=l.ban_id join reasons r on r.id=l.reason_id where l.basis is null and r.slug <> 'other'`
    const before = (await pg.query(headline)).rows[0].n
    const upd = await pg.query(`update ban_reason_links l set basis='inferred' from target t where l.ban_id=t.ban_id and l.reason_id=t.reason_id and l.basis is null`)
    const after = (await pg.query(headline)).rows[0].n
    const total = (await pg.query('select count(*)::int n from target')).rows[0].n
    if (upd.rowCount !== total) throw new Error(`updated ${upd.rowCount}, expected ${total}`)
    console.log({ group: g ?? 'a+b', tags: upd.rowCount, booksWithStatedReason: { before, after } })
    if (isApply()) {
      const { rows } = await pg.query('select ban_id, reason_id from target')
      writeFileSync(`data/reason-basis-backup-2026-12-26-${g ?? 'all'}.json`, JSON.stringify(rows))
      await pg.query('commit'); console.log('applied')
    } else { await pg.query('rollback'); console.log('rolled back') }
  } catch (e) { await pg.query('rollback'); throw e } finally { await pg.end() }
}
main().catch((e) => { console.error(e); process.exit(1) })
