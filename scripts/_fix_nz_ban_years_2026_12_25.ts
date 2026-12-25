#!/usr/bin/env tsx
// One-off (2026-12-25): the Wikipedia NZ import mapped `year` to column 0 ("Published") instead of
// column 5 ("Banned"), so bans carry the publication year (Damaged Goods: 1901, seized 1917).
// Re-reads the list and sets year_started (and year_ended for a YYYY–YYYY range) on rows that
// (a) cite the NZ list, (b) carry exactly the Published year and (c) have a different Banned year.
// Everything else is only reported. Also fixes three records found in the 2026-12-25 content audit.
// JSON backup first. Usage: npx tsx --env-file=.env.local scripts/_fix_nz_ban_years_2026_12_25.ts [--apply]
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const APPLY = isApply()
const PAGE = 'https://en.wikipedia.org/w/index.php?title=List_of_books_banned_in_New_Zealand&action=raw'
const REPORT = 'data/nz-ban-years-dry-run-2026-12-25.md'

type ListRow = { title: string; published: number | null; banned: string; start: number | null; end: number | null; current: string }

const clean = (s: string) =>
  s.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, '')
    .replace(/\{\{(?:sfn|efn|cn|citation needed)[^{}]*\}\}/gi, '')
    .replace(/\{\{sort(?:name)?\|[^|{}]*\|([^{}]*)\}\}/gi, '$1')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
    .replace(/'{2,}/g, '')
    .trim()

const norm = (s: string) =>
  s.normalize('NFKD').toLowerCase().replace(/[̀-ͯ]/g, '').replace(/^(the|a|an) /, '').replace(/[^a-z0-9]+/g, '')

function parseList(raw: string): ListRow[] {
  const out: ListRow[] = []
  for (const table of raw.match(/\{\|[^\n]*wikitable[\s\S]*?\n\|\}/g) ?? []) {
    const carry: { left: number; text: string }[] = []
    for (const chunk of table.split(/\n\|-[^\n]*/)) {
      if (/colspan\s*=\s*"?7/.test(chunk)) continue // notes row
      const cells = chunk.split(/\n\|(?![}+-])|\|\|/).map((c) => c.replace(/^\s*\|/, ''))
      if (chunk.startsWith('\n|')) cells.shift()
      const queue = [...cells] // an empty Published cell is a real cell
      if (queue.length < 2 || chunk.includes('\n!')) continue
      const row: string[] = []
      for (let col = 0; col < 7; col++) {
        if (carry[col]?.left > 0) { row[col] = carry[col].text; carry[col].left--; continue }
        let cell = (queue.shift() ?? '').trim()
        const span = Number(cell.match(/rowspan\s*=\s*"?(\d+)/)?.[1] ?? 1)
        const attr = cell.match(/^((?:[\w-]+\s*=\s*(?:"[^"]*"|\S+)\s*)+)\|(?!\|)/)
        if (attr) cell = cell.slice(attr[0].length)
        row[col] = clean(cell)
        if (span > 1) carry[col] = { left: span - 1, text: row[col] }
      }
      const banned = row[5] ?? ''
      const years = banned.match(/\b(1[89]\d\d|20\d\d)\b/g)?.map(Number) ?? []
      const range = banned.match(/^(\d{4})\s*[–-]\s*(\d{4})$/)
      const published = row[0].match(/\b(1[5-9]\d\d|20\d\d)\b/)
      if (row[1]) out.push({ title: row[1], published: published ? Number(published[1]) : null, banned, start: /^[−-]/.test(banned) ? null : years[0] ?? null, end: range ? Number(range[2]) : null, current: row[6] ?? '' })
    }
  }
  return out
}

// Hand-checked against the sources named in the comment.
const BOOK_FIXES: { id: number; slug: string; set: Record<string, unknown> }[] = [
  // en.wikipedia.org/wiki/Mongane_Wally_Serote; OpenLibrary /isbn/9780868520452 (Ad. Donker, 1972, "poems").
  // The old blurb described Matshoba's 1980 story collection; the old ban reason had no source.
  { id: 879, slug: 'yakhalinkomo', set: {
    description_book: "Yakhal'inkomo (1972) is Mongane Wally Serote's first collection of poetry. It received the Ingrid Jonker Prize for a debut collection in English in 1973.",
    description_ban: null,
  } },
  // en.wikipedia.org/wiki/List_of_books_banned_in_New_Zealand, row "Damaged Goods" (Customs, 1917–1922).
  { id: 6490, slug: 'damaged-goods', set: {
    description_ban: "New Zealand's Customs Department seized the play in 1917 as indecent and released it in April 1922.",
    censorship_context: null,
    censorship_context_status: null,
  } },
  // Published 1 May 2018 (Bloomsbury); OpenLibrary work OL19655889W. The stored work id was the 2020 box set.
  { id: 204, slug: 'a-court-of-frost-and-starlight', set: {
    first_published_year: 2018,
    openlibrary_work_id: 'OL19655889W',
  } },
]

async function main() {
  const raw = await (await fetch(PAGE, { headers: { 'User-Agent': 'catalogue-check/1.0' } })).text()
  const list = parseList(raw)
  const pg = newPgClient()
  await pg.connect()
  const bans = (await pg.query(`
    select b.id, b.book_id, b.year_started, b.year_ended, b.status, b.action_type, bk.slug, bk.title, bk.first_published_year,
           bk.description_ban, bk.censorship_context, bk.censorship_context_status,
           (select count(*)::int from ban_source_links l join ban_sources s on s.id = l.source_id
             where l.ban_id = b.id and s.source_url not like '%List_of_books_banned_in_New_Zealand%') as other_sources
      from bans b join books bk on bk.id = b.book_id
     where b.country_code = 'NZ' and exists (select 1 from ban_source_links l join ban_sources s on s.id = l.source_id
             where l.ban_id = b.id and s.source_url like '%List_of_books_banned_in_New_Zealand%')
     order by bk.slug, b.id`)).rows

  const fix: (typeof bans[number] & { row: ListRow })[] = []
  const report: Record<string, string[]> = { 'No matching list row': [], 'Several list rows, not decidable': [], 'List gives no ban year': [], 'Year differs but is not the publication year': [], 'Another NZ ban already has the new year': [], 'List says Restricted, we say banned (not changed)': [] }
  let correct = 0
  for (const b of bans) {
    let m = list.filter((r) => norm(r.title) === norm(b.title))
    if (m.length > 1) m = m.filter((r) => r.published === b.year_started || r.published === b.first_published_year)
    const line = `${b.slug} (ban ${b.id}): ours ${b.year_started ?? '—'}`
    if (!m.length) { report['No matching list row'].push(line); continue }
    if (new Set(m.map((r) => r.banned)).size > 1) { report['Several list rows, not decidable'].push(`${line}; list ${m.map((r) => r.banned).join(' / ')}`); continue }
    const row = m[0]
    if (/\brestricted/i.test(row.current) && b.action_type === 'banned') report['List says Restricted, we say banned (not changed)'].push(b.slug)
    if (!row.start) { report['List gives no ban year'].push(`${line}; published ${row.published}, "${row.banned}"${b.year_started === row.published && !b.other_sources ? ' — ours is only the publication year' : ''}`); continue }
    if (row.start === b.year_started) { correct++; continue }
    if (b.year_started !== row.published) { report['Year differs but is not the publication year'].push(`${line}; list "${row.banned}"`); continue }
    const twin = (await pg.query(`select id from bans where book_id=$1 and country_code='NZ' and year_started=$2 and id<>$3`, [b.book_id, row.start, b.id])).rows[0]
    if (twin) { report['Another NZ ban already has the new year'].push(`${line}; → ${row.start} is ban ${twin.id}`); continue }
    fix.push({ ...b, row })
  }

  // Texts that repeat the wrong year are cleared (all 40 read on 2026-12-25): the ban table states the facts.
  const stale = fix.filter((f) => !BOOK_FIXES.some((x) => x.id === f.book_id) &&
    [f.description_ban, f.censorship_context].some((t: string | null) => t?.includes(String(f.year_started))))

  const fmt = (f: typeof fix[number]) =>
    `| ${f.slug} | ${f.id} | ${f.year_started} | ${f.row.start} | ${f.row.end ?? f.year_ended ?? ''} | ${f.row.banned} | ${f.other_sources || ''} |`
  const books = (await pg.query(`select id, slug, description_book, description_ban, censorship_context, censorship_context_status, first_published_year, openlibrary_work_id from books where id = any($1::bigint[])`, [BOOK_FIXES.map((x) => x.id)])).rows
  writeFileSync(REPORT, [
    `# NZ ban years, dry-run 2026-12-25`, '',
    `List rows parsed: ${list.length}. NZ bans citing the list: ${bans.length}. Already correct: ${correct}. To fix: ${fix.length}. Book texts repeating the old year: ${stale.length}.`, '',
    `## Year corrections`, '', `| book | ban | now | new start | end | list says | other sources |`, `|---|---|---|---|---|---|---|`, ...fix.map(fmt), '',
    ...Object.entries(report).flatMap(([k, v]) => [`## ${k} (${v.length})`, '', ...v.map((l) => `- ${l}`), '']),
    `## Book texts repeating the old year (cleared)`, '', ...stale.map((f) => `- ${f.slug} (${f.year_started} → ${f.row.start})`), '',
    `## Three audited books`, '',
    ...BOOK_FIXES.flatMap((x) => {
      const cur = books.find((c) => Number(c.id) === x.id)
      return [`### ${x.slug}`, '', ...Object.entries(x.set).map(([k, v]) => `- **${k}**\n  - now: ${String(cur?.[k] ?? null).replace(/\s+/g, ' ')}\n  - new: ${v}`), '']
    }),
  ].join('\n'))
  console.log(`${APPLY ? 'APPLY' : 'DRY-RUN'}: list ${list.length}, bans ${bans.length}, correct ${correct}, fix ${fix.length}, stale texts ${stale.length}`)
  for (const [k, v] of Object.entries(report)) console.log(`  ${k}: ${v.length}`)
  console.log(`report → ${REPORT}`)
  if (!APPLY) { await pg.end(); return }

  writeFileSync('data/nz-ban-years-backup-2026-12-25.json', JSON.stringify({ bans: fix.map(({ row: _row, ...b }) => b), books }, null, 1))
  await pg.query('begin')
  try {
    let n = 0
    for (const f of fix) n += (await pg.query(`update bans set year_started=$2, year_ended=coalesce($3, year_ended) where id=$1`, [f.id, f.row.start, f.row.end])).rowCount ?? 0
    let ban = 0, ctx = 0
    for (const f of stale) {
      const year = String(f.year_started)
      if (f.description_ban?.includes(year)) ban += (await pg.query(`update books set description_ban=null where id=$1`, [f.book_id])).rowCount ?? 0
      if (f.censorship_context?.includes(year)) ctx += (await pg.query(`update books set censorship_context=null, censorship_context_status=null where id=$1`, [f.book_id])).rowCount ?? 0
    }
    console.log(`stale texts cleared: description_ban ${ban}, censorship_context ${ctx}`)
    for (const x of BOOK_FIXES) {
      const keys = Object.keys(x.set)
      await pg.query(`update books set ${keys.map((k, i) => `${k}=$${i + 2}`).join(', ')} where id=$1`, [x.id, ...keys.map((k) => x.set[k])])
    }
    await pg.query('commit')
    console.log(`bans updated ${n}, books updated ${BOOK_FIXES.length}`)
  } catch (e) { await pg.query('rollback'); throw e }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
