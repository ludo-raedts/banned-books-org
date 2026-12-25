// One-off (2026-12-25): reading-club and essay-audit wording held in the database. --apply to write.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

type Edit = { table: string; key: string; value: string | number; column: string; from: string | RegExp; to: string }
const RC = 'reading_club_young_readers'
const EDITS: Edit[] = [
  { table: RC, key: 'book_id', value: 1363, column: 'custom_blurb', from: /American school libraries spent five decades.*$/s, to: 'Some librarians have answered by drawing shorts on Mickey, taping paper diapers over him, or removing the book. The cartoon nudity of a small boy remains the dominant cited reason for the challenges.' },
  { table: RC, key: 'book_id', value: 1363, column: 'discussion_questions_ban', from: /^The people who objected said.*$/, to: 'What harm might objectors have had in mind, and do the pictures support that?' },
  { table: RC, key: 'book_id', value: 1363, column: 'discussion_questions_ban', from: /^Why are grown-ups so often.*$/, to: 'Do children and adults see the drawing differently, and why might that be?' },
  { table: RC, key: 'book_id', value: 7, column: 'custom_blurb', from: /The book itself is forty pages.*$/s, to: 'Objections have centred on its two male penguins raising a chick.' },
  { table: RC, key: 'book_id', value: 7, column: 'discussion_questions_ban', from: /^The people who challenged it said.*$/, to: 'What reasons were given for calling this story controversial, and how do they compare with the book?' },
  { table: 'reading_club_currently_challenged', key: 'book_id', value: 132, column: 'discussion_questions', from: /^When a book about a child being silenced.*$/, to: 'What do those removing this book want to protect readers from, and what might readers lose?' },
  { table: 'reading_club_international', key: 'book_id', value: 125, column: 'discussion_questions', from: /^Satrapi has defended the book.*$/, to: 'What can a personal account of a revolution offer a young reader, and why might some adults think it unsuitable?' },
  { table: 'authors', key: 'id', value: 8, column: 'bio', from: /^.*$/s, to: 'Justin Richardson (born 1963) is an American psychiatrist and author, co-author with Peter Parnell of And Tango Makes Three.' },
  { table: 'books', key: 'id', value: 2669, column: 'censorship_context', from: /The episode is often cited.*$/s, to: 'PEN America lists Insect as removed in Manatee County in June 2023 and pulled pending investigation in Hillsborough County in June 2025; no reason is recorded.' },
  ...['body_markdown', 'body_html'].flatMap((column): Edit[] => [
    { table: 'content_blocks', key: 'slug', value: 'reading-club-why', column, from: /Every act of censorship.*?It refuses the premise\./s, to: 'Book censorship takes many forms and has many motives. Reading the book lets you judge the objection for yourself.' },
    { table: 'content_blocks', key: 'slug', value: 'track-young-readers-intro', column, from: 'Every challenge claims to protect a child.', to: 'Many challenges are made in the name of protecting children.' },
  ]),
]

async function main() {
  const pg = newPgClient(); await pg.connect()
  const backup: unknown[] = []
  let done = 0
  await pg.query('begin')
  for (const e of EDITS) {
    const { rows } = await pg.query(`select ${e.column} as v from ${e.table} where ${e.key}=$1`, [e.value])
    const old = rows[0]?.v
    const sub = (t: string) => t.replace(e.from, e.to)
    const next = Array.isArray(old) ? old.map(sub) : sub(old)
    if (JSON.stringify(next) === JSON.stringify(old)) { console.log('NO MATCH', e.table, e.value, e.column); continue }
    backup.push({ ...e, from: String(e.from), old })
    await pg.query(`update ${e.table} set ${e.column}=$2 where ${e.key}=$1`, [e.value, Array.isArray(next) ? JSON.stringify(next) : next])
    done++
  }
  console.log(`${done} of ${EDITS.length} edits`)
  if (isApply()) {
    writeFileSync('data/reading-club-texts-backup-2026-12-25.json', JSON.stringify(backup, null, 1))
    await pg.query('commit'); console.log('applied')
  } else await pg.query('rollback')
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
