#!/usr/bin/env tsx
// Apply the CCE proposals from propose-za-index-pub-years-cce.ts to
// books.first_published_year (only where it is still NULL). Conservative:
//   • status proposed-strong / proposed-weak (year inside [author birth+15, ban+10])
//   • MAIN-ENTRY evidence only: the author's surname in capitals directly before
//     the {{{title}}} highlight ("PRATHER, RICHARD S. {{{Take a murder, darling}}}") or a
//     registration line (date; A-number) directly before it,
//     not a cross-reference line ("… {{{title}}}. SEE Marlowe, Stephen")
//   • skip classics/reissues: author born before 1880 (the CCE year is then a US
//     edition, not first publication — e.g. Sade's Crimes of Love)
//   • skip translated works (original_language set and ≠ en): the CCE year is the US edition
//   • the year must still satisfy pub-year-guard's ZA ceiling (ban+10)
// Rows that fail stay NULL and are listed in data/za-index-pub-year-cce-skipped-<date>.md.
// Writes a CSV backup before changing anything. Re-runnable (only touches NULL years).
//
// Usage: npx tsx --env-file=.env.local scripts/apply-za-index-pub-years-cce.ts [--file=data/za-index-pub-year-cce-<date>.json] [--apply]
import { PUB_YEAR_LOCKED } from '../src/lib/enrich/pub-year-guard'
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply, flagValue } from './lib/cli'

const APPLY = isApply()
const FILE = flagValue('file') ?? 'data/za-index-pub-year-cce-2026-12-21.json'
// Hand review of the 66 candidates (2026-12-21): foreign/earlier-first-edition works whose CCE year is a US edition.
const MANUAL_SKIP: Record<number, string> = {
  37517: 'Caroline Chérie: French original 1947',
  38055: 'For Marx (Althusser): French original 1965',
  38665: "L'Érotisme au Cinéma: French original",
  39136: 'On Religion (Marx/Engels): older Moscow edition',
  39011: 'Naked Lunch: first published Paris 1959, CCE 1963 = US Grove edition',
  39002: 'The Naked Country: first edition 1960 (Australia/UK)',
}
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')

function isMainEntry(snip: string, authors: string[]): boolean {
  const t = norm(snip)
  if (/\}\}\}[^A-Za-z{]{0,8}(SEE|See)\b/.test(t)) return false
  // registration line directly before the title ("15Nov55; A229793. REYNCLDS, JACK. A {{{…}}}") — survives OCR damage to the surname
  if (/\d{1,2}[A-Z][a-z]{2}\d\d;\s*A\d{4,}[^{]{0,70}\{\{\{/.test(t)) return true
  return authors.some((a) => {
    const sn = norm(a).replace(/[^A-Za-z ]/g, ' ').trim().split(/\s+/).pop()!.toUpperCase()
    return sn.length > 2 && new RegExp(`${sn}[^{]{0,45}\\{\\{\\{`).test(t)
  })
}

async function main() {
  const props: any[] = JSON.parse(readFileSync(FILE, 'utf8'))
  const pg = newPgClient(); await pg.connect()
  const { rows } = await pg.query(`
    select b.id, b.slug, b.first_published_year as cur, b.original_language as lang,
      (select min(a.birth_year) from book_authors ba join authors a on a.id = ba.author_id where ba.book_id = b.id) as min_birth
    from books b where b.id = any($1::bigint[])`, [props.map((p) => p.id)])
  const db = new Map(rows.map((r) => [Number(r.id), r]))
  const ok: any[] = [], skip: { p: any; why: string }[] = []
  for (const p of props) {
    const r = db.get(p.id)
    let why = ''
    if (MANUAL_SKIP[p.id]) why = 'manual review: ' + MANUAL_SKIP[p.id]
    else if (!r) why = 'book gone'
    else if (r.cur != null) why = `year already set (${r.cur})`
    else if (!String(p.status).startsWith('proposed')) why = p.status
    else if (!p.evidence?.some((e: any) => e.year === p.proposed && isMainEntry(e.snip, p.authors))) why = 'cross-reference / non-main-entry evidence'
    else if (r.min_birth != null && Number(r.min_birth) < 1880) why = `classic author (born ${r.min_birth}): CCE year = US edition`
    else if (r.lang && r.lang !== 'en') why = `translated work (original_language ${r.lang}): CCE year = US edition`
    else if (p.proposed > p.ban + 10) why = 'above ZA ceiling'
    if (why) skip.push({ p, why }); else ok.push({ ...p, slug: r.slug })
  }
  console.log(`${APPLY ? 'APPLY' : 'DRY-RUN'}: ${ok.length} to write, ${skip.length} skipped (of ${props.length})`)
  const why = new Map<string, number>(); skip.forEach((s) => why.set(s.why, (why.get(s.why) ?? 0) + 1)); console.log('skipped by reason', Object.fromEntries(why))
  for (const o of ok.slice(0, 100)) console.log(`  #${o.id} ${o.title} — ${o.authors.join("; ")}: ${o.proposed} (ban ${o.ban})`)
  const stamp = new Date().toISOString().slice(0, 10)
  if (APPLY && ok.length) {
    writeFileSync(`data/za-index-pub-year-cce-backup-${stamp}.csv`, ['id,slug,old_first_published_year,new', ...ok.map((o) => `${o.id},${o.slug},,${o.proposed}`)].join('\n') + '\n')
    let n = 0
    for (const o of ok.filter((o) => !PUB_YEAR_LOCKED.has(Number(o.id)))) n += (await pg.query(`update books set first_published_year = $2 where id = $1 and first_published_year is null`, [o.id, o.proposed])).rowCount ?? 0
    console.log(`wrote ${n} years`)
  }
  writeFileSync(`data/za-index-pub-year-cce-skipped-${stamp}.md`, [`# CCE proposals NOT applied (${stamp})`, '', '| id | title | authors | status | proposed | reason |', '|---|---|---|---|---|---|',
    ...skip.map(({ p, why }) => `| ${p.id} | ${p.title} | ${p.authors.join('; ')} | ${p.status} | ${p.proposed ?? ''} | ${why} |`)].join('\n') + '\n')
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
