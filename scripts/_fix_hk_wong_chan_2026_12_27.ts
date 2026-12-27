// Corrects two Hong Kong records (983, 984): false 2021 NSL claims, years, genre; adds CNA as source.
import { writeFileSync, readFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const CNA = 'https://www.cna.com.tw/news/acn/202007040234.aspx'
const RATIONALE = 'Pulled from Hong Kong public libraries for review in July 2020, after the National Security Law took effect.'
const FIX = [
  { id: 983, year: 2013, desc: 'A collection of political essays in which Hong Kong activist Joshua Wong writes, as a secondary-school student, about his experiences in social movements and the ideas behind them. Hong Kong public libraries pulled it for review in July 2020, days after the National Security Law took effect.' },
  { id: 984, year: 2014, desc: 'Barrister and former Civic Party legislator Tanya Chan writes about Hong Kong public affairs and about travels in Hungary, Poland, Peru and Cuba, drawing lessons for Hong Kong. Public libraries pulled the book for review in July 2020, after the National Security Law took effect.' },
]

;(async () => {
  const c = newPgClient(); await c.connect()
  const ids = FIX.map(f => f.id)
  const before = {
    books: (await c.query('select * from books where id = any($1) order by id', [ids])).rows,
    links: (await c.query('select l.* from ban_source_links l join bans b on b.id=l.ban_id where b.book_id = any($1)', [ids])).rows,
  }
  await c.query('begin')
  const src = (await c.query(
    `insert into ban_sources (source_name, source_url, source_type, accessed_at, verification_status)
     values ('Central News Agency (CNA), 4 July 2020', $1, 'news', now(), 'unverified')
     on conflict (source_url) do update set source_url = excluded.source_url returning id`, [CNA])).rows[0]
  let books = 0, links = 0
  for (const f of FIX) {
    const r = await c.query(
      `update books set description_book=$2, first_published_year=$3, inclusion_rationale=$4,
       genres=array_replace(genres,'memoir','essay'), updated_at=now() where id=$1`, [f.id, f.desc, f.year, RATIONALE])
    books += r.rowCount ?? 0
    links += (await c.query(
      `insert into ban_source_links (ban_id, source_id) select b.id, $2 from bans b where b.book_id=$1
       on conflict do nothing`, [f.id, src.id])).rowCount ?? 0
  }
  console.log({ books, links, source: src.id })
  if (!isApply()) { await c.query('rollback'); console.log('dry run'); await c.end(); return }
  writeFileSync('data/hk-wong-chan-backup-2026-12-27.json', JSON.stringify(before, null, 1) + '\n')
  await c.query('commit')
  const lockPath = 'src/lib/enrich/pub-year-locked.json'
  const raw = readFileSync(lockPath, 'utf8')
  const lock: number[] = JSON.parse(raw)
  writeFileSync(lockPath, '[' + [...new Set([...lock, ...ids])].sort((a, b) => a - b).join(', ') + ']' + (raw.endsWith('\n') ? '\n' : ''))
  console.log('applied')
  await c.end()
})()
