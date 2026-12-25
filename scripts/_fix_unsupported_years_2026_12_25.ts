#!/usr/bin/env tsx
// One-off (2026-12-25): years that were never ban years / publication years.
//  A. bans sourced only to Wikipedia's government list where year = publication year: take "Year banned"
//     where the table has it; keep if the row's note names that year; else unknown (NULL).
//  B. NZ bans where the list gives no year and ours is the publication year: NULL.
//  C. NZ rows whose note only says "restricted": action_type restricted.
//  D. first_published_year 10+ years after the earliest ban (reprint year): NULL.
//  E. single rows from the audit (AR year, three rows downgraded to unverified).
// Usage: npx tsx --env-file=.env.local scripts/_fix_unsupported_years_2026_12_25.ts [--apply]
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const APPLY = isApply()
const raw = (page: string) => fetch(`https://en.wikipedia.org/w/index.php?title=${page}&action=raw`, { headers: { 'User-Agent': 'catalogue-check/1.0' } }).then((r) => r.text())
const clean = (s: string) => s.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g, '').replace(/\{\{(?:sfn|efn|cite|cn)[^{}]*\}\}/gi, '')
  .replace(/\{\{sort(?:name)?\|[^|{}]*\|([^{}]*)\}\}/gi, '$1').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'{2,}/g, '')
const norm = (s: string) => s.normalize('NFKD').toLowerCase().replace(/[̀-ͯ]/g, '').replace(/^(the|a|an) /, '').replace(/[^a-z0-9]+/g, '')

async function main() {
  const [gov, nz] = await Promise.all([raw('List_of_books_banned_by_governments'), raw('List_of_books_banned_in_New_Zealand')])
  const pg = newPgClient(); await pg.connect()

  // A. every table row of the government list: normalised title → { banned column, note years }
  const rows: { title: string; banned: number | null; text: string }[] = []
  for (const table of clean(gov).match(/\{\|[^\n]*wikitable[\s\S]*?\n\|\}/g) ?? []) {
    const chunks = table.split(/\n\|-[^\n]*/)
    const head = (chunks.find((c) => c.includes('\n!')) ?? '').split(/\n!|!!/).slice(1).map((h) => h.replace(/^[^|]*\|/, '').trim())
    const bannedCol = head.findIndex((h) => /year banned/i.test(h))
    for (const chunk of chunks) {
      if (!chunk.trim() || chunk.includes('\n!') || chunk.startsWith('{|')) continue
      const cells = chunk.split(/\n\||\|\|/).slice(1).map((c) => c.replace(/^\s*(?:[\w-]+="[^"]*"\s*)+\|/, '').trim())
      if (!cells[0]) continue
      const banned = bannedCol >= 0 ? Number(cells[bannedCol]?.match(/\b(1[5-9]\d\d|20\d\d)\b/)?.[0]) || null : null
      rows.push({ title: norm(cells[0]), banned, text: cells.slice(bannedCol >= 0 ? 4 : 3).join(' ') })
    }
  }
  const cand = readFileSync('data/wiki-government-ban-year-candidates-2026-12-25.csv', 'utf8').trim().split('\n').slice(1).map((l) => Number(l.split(',')[0]))
  const bans = (await pg.query(`select b.*, bk.slug, bk.title, bk.description_ban, bk.censorship_context from bans b join books bk on bk.id=b.book_id where b.id = any($1::bigint[])`, [cand])).rows
  const changes: { id: number; slug: string; from: number; to: number | null; why: string }[] = []
  let keptNote = 0; const unmatched: string[] = []
  for (const b of bans) {
    const m = rows.filter((r) => r.title === norm(b.title))
    if (!m.length) { unmatched.push(b.slug); continue }
    const banned = m.find((r) => r.banned)?.banned ?? null
    if (banned) { if (banned !== b.year_started) changes.push({ id: Number(b.id), slug: b.slug, from: b.year_started, to: banned, why: 'government list: Year banned' }); continue }
    if (m.some((r) => r.text.includes(String(b.year_started)))) { keptNote++; continue }
    changes.push({ id: Number(b.id), slug: b.slug, from: b.year_started, to: null, why: 'government list gives no ban year' })
  }

  // Part A needs a source per ban (the cited page no longer names most of these books): handed to research.
  writeFileSync('data/ban-year-research-queue-2026-12-25.json', JSON.stringify(bans.filter((b) => unmatched.includes(b.slug) || changes.some((c) => c.id === Number(b.id)))
    .map((b) => ({ ban_id: Number(b.id), slug: b.slug, title: b.title, country: b.country_code, year_now: b.year_started })), null, 1))
  changes.length = 0

  // B. NZ
  const nzIds = readFileSync('data/nz-ban-years-dry-run-2026-12-25.md', 'utf8').split('\n').filter((l) => l.includes('ours is only the publication year')).map((l) => Number(l.match(/\(ban (\d+)\)/)![1]))
  for (const b of (await pg.query(`select b.id, b.year_started, bk.slug from bans b join books bk on bk.id=b.book_id where b.id = any($1::bigint[]) and b.year_started is not null`, [nzIds])).rows)
    changes.push({ id: Number(b.id), slug: b.slug, from: b.year_started, to: null, why: 'NZ list gives no ban year' })

  // C. NZ restricted: the row's note says restricted and never banned / indecent / prohibited.
  const section = readFileSync('data/nz-ban-years-dry-run-2026-12-25.md', 'utf8').split('## List says Restricted')[1].split('\n## ')[0]
  const slugs = [...section.matchAll(/^- (\S+)$/gm)].map((m) => m[1])
  const nzRows = clean(nz).split(/\n\|-[^\n]*/)
  const nzBooks = (await pg.query(`select b.id, bk.slug, bk.title from bans b join books bk on bk.id=b.book_id where b.country_code='NZ' and b.action_type='banned' and bk.slug = any($1)`, [slugs])).rows
  const restrict: number[] = []
  for (const b of nzBooks) {
    const i = nzRows.findIndex((c) => !/colspan/.test(c) && norm(c).includes(norm(b.title)))
    const note = i >= 0 && /colspan/.test(nzRows[i + 1] ?? '') ? nzRows[i + 1] : ''
    if (/restricted|R1[68]|R20/i.test(note) && !/\bbanned|\bindecent|prohibit|objectionable|seized/i.test(note)) restrict.push(Number(b.id))
  }

  // D. reprint years
  const reprint = (await pg.query(`select bk.id, bk.slug, bk.first_published_year pub, min(b.year_started) ban from books bk join bans b on b.book_id=bk.id
    group by bk.id having bk.first_published_year - min(b.year_started) >= 10 order by bk.slug`)).rows

  console.log(`${APPLY ? 'APPLY' : 'DRY-RUN'}: candidates ${bans.length}; changes ${changes.length} (to a year ${changes.filter((c) => c.to).length}, to unknown ${changes.filter((c) => !c.to).length}); kept on note ${keptNote}; unmatched ${unmatched.length}; NZ restricted ${restrict.length}; publication years cleared ${reprint.length}`)
  if (!APPLY) { await pg.end(); return }

  const touched = [...changes.map((c) => c.id), ...restrict, 963]
  writeFileSync('data/unsupported-years-backup-2026-12-25.json', JSON.stringify({
    changes, unmatched, restrict, reprint,
    bans: (await pg.query(`select * from bans where id = any($1::bigint[])`, [touched])).rows,
    books: (await pg.query(`select distinct bk.id, bk.slug, bk.description_ban, bk.censorship_context, bk.censorship_context_status from books bk join bans b on b.book_id=bk.id where b.id = any($1::bigint[])`, [changes.map((c) => c.id)])).rows,
  }, null, 1))

  await pg.query('begin')
  try {
    let done = 0, clash = 0, texts = 0
    for (const c of changes) {
      // unique (book, country, year, scope, region, institution): skip when the target row already exists
      const r = await pg.query(`update bans b set year_started=$2 where id=$1 and not exists (select 1 from bans o where o.id<>b.id and o.book_id=b.book_id
        and o.country_code=b.country_code and o.year_started is not distinct from $2::int and o.scope_id=b.scope_id and o.region is not distinct from b.region and o.institution is not distinct from b.institution)`, [c.id, c.to])
      if (!r.rowCount) { clash++; continue }
      done++
      // A text that states the old year as fact is cleared; the ban table carries what is known.
      for (const col of ['description_ban', 'censorship_context']) {
        texts += (await pg.query(`update books set ${col}=null${col === 'censorship_context' ? ', censorship_context_status=null' : ''}
          where id = (select book_id from bans where id=$1) and ${col} ~ ('\\m[Ii]n ([A-Z][a-z]+ )?' || $2::text || '\\M')`, [c.id, c.from])).rowCount ?? 0
      }
    }
    console.log(`years changed ${done}, skipped (row exists) ${clash}, texts cleared ${texts}`)
    console.log('restricted', (await pg.query(`update bans set action_type='restricted' where id = any($1::bigint[])`, [restrict])).rowCount)
    console.log('pub years cleared', (await pg.query(`update books set first_published_year=null where id = any($1::bigint[])`, [reprint.map((r) => r.id)])).rowCount)
    console.log('AR La torre de cubos', (await pg.query(`update bans set year_started=1979 where country_code='AR' and year_started=1976 and book_id in (select id from books where title ilike 'La torre de cubos')`)).rowCount)
    console.log('downgraded', (await pg.query(`update bans set confidence='unverified' where id=963
      or (country_code='NZ' and book_id in (select id from books where slug like 'all-quiet-on-the-western-front%'))
      or (country_code='ZA' and book_id in (select id from books where slug like 'black-beauty%'))`)).rowCount)
    await pg.query('commit')
  } catch (e) { await pg.query('rollback'); throw e }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
