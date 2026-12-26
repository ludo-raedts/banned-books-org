// One-off (2026-12-26): apply the review of 22 doubtful rows (data/doubtful-22-review-2026-12-26.json). --apply to write.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Row = { ban_id: number; verdict: 'keep' | 'keep-unconfirmed' | 'remove'; url: string; new_year: number | null; new_note: string | null }

const CHANGES: Record<number, { action_type: string; status: string; year_ended?: number; scope_id?: number; source: [string, string] }> = {
  4: { action_type: 'banned', status: 'active', source: ['UPI, 15 February 1989: Iran bans Penguin books', 'news'] },
  895: { action_type: 'banned', status: 'historical', year_ended: 1956, source: ['Centro Studi Pasolini Casarsa: seizure of Ragazzi di vita', 'web'] },
  932: { action_type: 'restricted', status: 'historical', source: ['New York Review of Books, 12 April 2017: Kenya in another tongue', 'media'] },
  1094: { action_type: 'banned', status: 'active', source: ["The Middle East Uncovered: the books the Taliban doesn't want", 'media'] },
  4721: { action_type: 'restricted', status: 'historical', scope_id: 2, source: ['Journal of New Zealand Studies NS18 (2014)', 'academic'] },
  13127: { action_type: 'banned', status: 'unclear', source: ['The Telegraph (India), 24 May 2006: Nagaland awakes, bans bestseller', 'news'] },
}
// The generic list was recorded as source for these two, but does not contain the title.
const UNLINK_GENERIC = [895, 932]
const GENERIC_SOURCE = 554

const BOOK_TEXT: { slug: string; column: 'description_ban' | 'censorship_context'; from?: string; to: string | null }[] = [
  { slug: 'nada-carmen-laforet', column: 'description_ban', to: null },
  { slug: 'in-our-image', column: 'description_ban', to: null },
  { slug: 'the-pearl', column: 'description_ban', to: null },
  { slug: 'the-tin-drum', column: 'description_ban', from: '; later removed from a U.S. public library in Oklahoma in 1997 following objections to explicit sexual content involving minors.', to: '.' },
  { slug: 'the-da-vinci-code', column: 'censorship_context', from: 'We have found no evidence of a state ban on the book in India, Russia or the Gulf states.', to: 'In India, the state of Nagaland decided in May 2006 that the novel may not be sold, distributed or read there. We have found no state measure against the book in Russia or the Gulf states.' },
]

async function main() {
  const rows: Row[] = JSON.parse(readFileSync('data/doubtful-22-review-2026-12-26.json', 'utf8'))
  const pg = newPgClient(); await pg.connect()
  const q = async (s: string, p?: unknown[]) => (await pg.query(s, p)).rows
  const one = async (s: string, p: unknown[]) => { const r = await pg.query(s, p); if (r.rowCount !== 1) throw new Error(`${r.rowCount} rows: ${s} ${p}`) }
  const ids = rows.map((r) => r.ban_id)
  const remove = rows.filter((r) => r.verdict === 'remove').map((r) => r.ban_id)
  await q('begin')
  const backup = {
    bans: await q('select * from bans where id = any($1) order by id', [ids]),
    ban_source_links: await q('select * from ban_source_links where ban_id = any($1)', [ids]),
    ban_reason_links: await q('select * from ban_reason_links where ban_id = any($1)', [ids]),
    books: await q('select id, slug, description_ban, censorship_context from books where slug = any($1)', [BOOK_TEXT.map((t) => t.slug)]),
  }
  if (backup.bans.length !== 22) throw new Error(`expected 22 bans, got ${backup.bans.length}`)
  const paths = await q('select distinct k.slug, lower(b.country_code) c from bans b join books k on k.id=b.book_id where b.id = any($1)', [ids])
  const before = (await q('select count(*)::int n from bans'))[0].n

  for (const r of rows) {
    if (r.verdict === 'keep') {
      const c = CHANGES[r.ban_id]
      const note = r.new_note!.replace(/\s*\((action|scope):[^)]*\)\s*$/, '')
      await one(`update bans set description=$2, year_started=$3, year_ended=$4, action_type=$5, status=$6, scope_id=coalesce($7, scope_id), institution=null, confidence='reported' where id=$1`,
        [r.ban_id, note, r.new_year, c.year_ended ?? null, c.action_type, c.status, c.scope_id ?? null])
      let src = (await q('select id from ban_sources where source_url=$1 limit 1', [r.url]))[0]
      src ??= (await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at, verification_status) values ($1,$2,$3,'2026-12-26','unverified') returning id`, [c.source[0], r.url, c.source[1]]))[0]
      await q('insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing', [r.ban_id, src.id])
      if (UNLINK_GENERIC.includes(r.ban_id)) await one('delete from ban_source_links where ban_id=$1 and source_id=$2', [r.ban_id, GENERIC_SOURCE])
    } else if (r.verdict === 'keep-unconfirmed' && r.new_note) {
      await one('update bans set description=$2 where id=$1', [r.ban_id, r.new_note])
    }
  }
  for (const id of remove) await one('delete from bans where id=$1', [id])
  for (const t of BOOK_TEXT) {
    if (t.from) await one(`update books set ${t.column}=replace(${t.column}, $2, $3) where slug=$1 and position($2 in ${t.column}) > 0`, [t.slug, t.from, t.to])
    else await one(`update books set ${t.column}=null where slug=$1`, [t.slug])
  }

  const after = (await q('select count(*)::int n from bans'))[0].n
  const noBans = await q('select k.slug from books k where k.slug = any($1) and not exists (select 1 from bans b where b.book_id=k.id)', [paths.map((p) => p.slug)])
  console.log({ before, after, corrected: rows.filter((r) => r.verdict === 'keep').length, removed: remove.length, unconfirmed: rows.filter((r) => r.verdict === 'keep-unconfirmed').length, noBans: noBans.map((b) => b.slug) })
  console.table(await q('select id, country_code c, scope_id s, action_type, status, year_started y, year_ended e, left(description, 70) d from bans where id = any($1) order by id', [ids]))

  if (isApply()) {
    writeFileSync('data/doubtful-22-backup-2026-12-26.json', JSON.stringify(backup, null, 1))
    await q('commit')
    await q('select refresh_all_materialized_views()')
  } else await q('rollback')
  await pg.end()
  if (isApply()) await bustPaths([...new Set(paths.flatMap((p) => [`/books/${p.slug}`, `/countries/${p.c}`]))])
}
main().catch((e) => { console.error(e); process.exit(1) })
