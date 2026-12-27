// One-off (2026-12-27): the 9 "your-call" rows of data/source-proposal-134-2026-12-27.json, as advised. --apply to write.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

// Only the listed columns change; `note` omitted = the current note stays.
type Change = { note?: string; year_started?: number | null; year_ended?: number; action_type?: string; status?: string; country_code?: string; confidence: string; sourceType: string }
type Row = { ban_id: string; url: string; source_name: string; proposed_note: string }

const COUNTRY_FILE = 'data/country-descriptions-v2-2026-12-26.json'
const COUNTRY_TEXT: [string, string, string][] = [
  ['CN', 'We list 59 titles', 'We list 58 titles'],
  ['HK', 'We list 637 titles', 'We list 638 titles'],
]

async function main() {
  const file = JSON.parse(readFileSync('data/source-proposal-134-2026-12-27.json', 'utf8'))
  const rows: Row[] = (Array.isArray(file) ? file : file.rows).filter((r: { group: string }) => r.group === 'your-call')
  if (rows.length !== 9) throw new Error(`expected 9 rows, got ${rows.length}`)
  const note = (id: number) => rows.find((r) => Number(r.ban_id) === id)!.proposed_note
  const CHANGES: Record<number, Change> = {
    760: { note: note(760), year_started: 1969, confidence: 'reported', sourceType: 'web' },
    976: { note: note(976), year_started: 1969, confidence: 'reported', sourceType: 'web' },
    565: { action_type: 'restricted', confidence: 'reported', sourceType: 'academic' },
    704: { note: note(704), year_ended: 2003, action_type: 'challenged', status: 'historical', confidence: 'reported', sourceType: 'web' },
    781: { note: note(781), action_type: 'challenged', status: 'historical', confidence: 'reported', sourceType: 'news' },
    990: { note: note(990), year_started: 2010, action_type: 'restricted', status: 'unclear', confidence: 'reported', sourceType: 'news' },
    628: { note: note(628), year_started: null, action_type: 'restricted', status: 'active', confidence: 'reported', sourceType: 'wikipedia' },
    1137: { note: note(1137), year_started: 2018, action_type: 'restricted', status: 'unclear', country_code: 'HK', confidence: 'reported', sourceType: 'ngo' },
    911: { note: 'Unconfirmed: a popular article says Ars Amatoria was banned when Ovid was banished from Rome in 8 CE; we have not found a scholarly source for a ban on the book.', confidence: 'unverified', sourceType: 'web' },
  }
  const ids = Object.keys(CHANGES).map(Number)

  const pg = newPgClient(); await pg.connect()
  const q = async (s: string, p?: unknown[]) => (await pg.query(s, p)).rows
  const one = async (s: string, p: unknown[]) => { const r = await pg.query(s, p); if (r.rowCount !== 1) throw new Error(`${r.rowCount} rows: ${s} ${p}`) }
  await q('begin')
  const slugs = ['the-gospel-according-to-jesus-christ', 'ars-amatoria']
  const backup = {
    bans: await q('select * from bans where id = any($1) order by id', [ids]),
    ban_source_links: await q('select * from ban_source_links where ban_id = any($1)', [ids]),
    books: await q('select id, slug, description_ban from books where slug = any($1)', [slugs]),
  }
  if (backup.bans.length !== 9) throw new Error(`expected 9 bans, got ${backup.bans.length}`)
  const where = () => q('select distinct k.slug, lower(b.country_code) c from bans b join books k on k.id=b.book_id where b.id = any($1)', [ids])
  const pathsBefore = await where()

  for (const id of ids) {
    const { sourceType, ...set } = CHANGES[id]
    const cols = Object.entries(set).map(([k, v]) => [k === 'note' ? 'description' : k, v] as const)
    await one(`update bans set ${cols.map(([k], i) => `${k}=$${i + 2}`).join(', ')} where id=$1`, [id, ...cols.map(([, v]) => v)])
    const r = rows.find((x) => Number(x.ban_id) === id)!
    let src = (await q('select id from ban_sources where source_url=$1 limit 1', [r.url]))[0]
    src ??= (await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at, verification_status) values ($1,$2,$3,'2026-12-27','unverified') returning id`, [r.source_name, r.url, sourceType]))[0]
    await q('insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing', [id, src.id])
  }

  await one(`update books set description_ban=$2 where slug=$1`, ['the-gospel-according-to-jesus-christ', 'In 1992 the Portuguese government removed the novel from the country’s candidates for the European Literary Prize. The book was not banned from sale.'])
  await one(`update books set description_ban=null where slug=$1`, ['ars-amatoria'])
  const texts: Record<string, string> = JSON.parse(readFileSync(COUNTRY_FILE, 'utf8'))
  for (const [code, from, to] of COUNTRY_TEXT) {
    const old = texts[code]
    texts[code] = old.replace(from, to)
    if (texts[code] === old) throw new Error(`${code}: sentence not found`)
    await one('update countries set description=$3 where code=$1 and description=$2', [code, old, texts[code]])
  }

  console.table(await q('select id, country_code c, action_type a, status, year_started y, year_ended e, confidence, left(description, 55) d from bans where id = any($1) order by id', [ids]))
  console.log(await q(`select country_code, count(distinct book_id)::int n from bans where country_code in ('CN','HK') group by 1`))
  const paths = [...pathsBefore, ...(await where())]

  if (isApply()) {
    writeFileSync('data/source-proposal-9-backup-2026-12-27.json', JSON.stringify(backup, null, 1))
    await q('commit')
    writeFileSync(COUNTRY_FILE, JSON.stringify(texts, null, 1))
    await q('select refresh_all_materialized_views()')
  } else await q('rollback')
  await pg.end()
  if (isApply()) await bustPaths([...new Set(paths.flatMap((p) => [`/books/${p.slug}`, `/countries/${p.c}`]))])
}
main().catch((e) => { console.error(e); process.exit(1) })
