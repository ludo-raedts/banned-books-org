// One-off (2026-12-26): all 120 country texts rewritten to the style guide, plus three last data fixes. --apply to write.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const MERGES: [number, number][] = [[16958, 16968], [867, 7335]] // BG fascism study, BR Feliz Ano Novo

async function main() {
  const next: Record<string, string> = JSON.parse(readFileSync('data/country-descriptions-v2-2026-12-26.json', 'utf8'))
  const pg = newPgClient(); await pg.connect()
  const q = async (sql: string, p: unknown[] = []) => (await pg.query(sql, p)).rows
  const ids = MERGES.flat()
  const backup = {
    countries: await q('select code, description from countries where code=any($1)', [Object.keys(next)]),
    books: await q('select * from books where id=any($1)', [ids]),
    bans: await q('select * from bans where book_id=any($1) or id=1094', [ids]),
    book_authors: await q('select * from book_authors where book_id=any($1)', [ids]),
    links: await q('select l.* from ban_source_links l join bans b on b.id=l.ban_id where b.book_id=any($1)', [ids]),
    reasons: await q('select l.* from ban_reason_links l join bans b on b.id=l.ban_id where b.book_id=any($1)', [ids]),
  }
  if (backup.countries.length !== Object.keys(next).length) throw new Error('country missing')
  await q('begin')
  for (const [keep, drop] of MERGES) {
    const [d] = await q('select slug from books where id=$1', [drop])
    const [k] = await q('select id from bans where book_id=$1', [keep])
    for (const x of await q('select id from bans where book_id=$1', [drop])) {
      await q('update bans set description=coalesce(description, (select description from bans where id=$2)) where id=$1', [k.id, x.id])
      await q('insert into ban_source_links (ban_id, source_id, locator) select $1, source_id, locator from ban_source_links where ban_id=$2 on conflict do nothing', [k.id, x.id])
      await q('insert into ban_reason_links (ban_id, reason_id) select $1, reason_id from ban_reason_links where ban_id=$2 on conflict do nothing', [k.id, x.id])
      await q('delete from bans where id=$1', [x.id])
    }
    await q('delete from books where id=$1', [drop])
    await q(`insert into book_slug_aliases (slug, book_id, source) values ($1,$2,'merge') on conflict do nothing`, [d.slug, keep])
  }
  await q(`update bans set description=$1, confidence='unverified', year_started=null where id=1094`, ['Source needed: the source records a ban on the film only, not on the book.'])
  for (const [code, text] of Object.entries(next)) await q('update countries set description=$2 where code=$1', [code, text])

  // Every "We list N title(s)" must match the records that count.
  const counts = await q(`select country_code c, count(distinct book_id)::int n from bans where coalesce(description,'') not ilike 'source needed%' group by 1`)
  const n = Object.fromEntries(counts.map((r) => [r.c, r.n]))
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
  const off: string[] = [], unchecked: string[] = []
  for (const [code, text] of Object.entries(next)) {
    const m = text.match(/We (?:list|have) ([\d,]+|[a-z]+) (?:sourced )?titles?/i)
    const said = m ? (/\d/.test(m[1]) ? Number(m[1].replace(/,/g, '')) : words.indexOf(m[1].toLowerCase())) : -1
    if (said < 0) unchecked.push(code)
    else if (said !== (n[code] ?? 0)) off.push(`${code} says ${said}, data ${n[code] ?? 0}`)
  }
  const bad = Object.entries(next).filter(([, t]) => /As of |^#|\]\(|  -|\n- /m.test(t) || (t.match(/\*/g)?.length ?? 0) % 2).map(([c]) => c)
  console.log({ texts: Object.keys(next).length, countMismatch: off, noCountSentence: unchecked, formatIssues: bad })
  if (isApply()) {
    if (off.length || bad.length) throw new Error('fix mismatches first')
    writeFileSync('data/country-descriptions-v2-backup-2026-12-26.json', JSON.stringify(backup, null, 1))
    await q('commit'); console.log('applied')
  } else { await q('rollback'); console.log('rolled back') }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
