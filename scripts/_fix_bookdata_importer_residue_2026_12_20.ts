#!/usr/bin/env tsx
/** 2026-12-20: three kinds of importer residue found while refreshing the reading club.
 *
 *  A. Two book blurbs rewritten by hand from the Wikipedia article and stamped `manual`:
 *     #793 Tintin in the Congo carried a Google Books sales pitch for the whole series,
 *     #994 The Fire Next Time an Amazon blurb with a literal "**From Amazon.com:**" header.
 *  B. Three more Open Library blurbs with a leading Amazon attribution line: the line is
 *     removed, the text and its source stamp stay.
 *  C. Author bios: enrich-author-bios.ts appended "(born in <country> in <year>.)" and
 *     "Their work has been subject to censorship or banning challenges." to the Wikipedia
 *     intro. Both tails are removed (the builder itself was fixed in the same commit).
 *     Nothing else in a bio changes: the new text must be a prefix of the old one.
 *
 *  Dry-run by default; --apply writes, backs up first, then busts the changed pages.
 *    pnpm tsx --env-file=.env.local scripts/_fix_bookdata_importer_residue_2026_12_20.ts [--apply] */
import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustChangedPages } from './lib/revalidate'

const BACKUP = 'data/bookdata-importer-residue-backup-2026-12-20.json'

const REWRITES: Record<number, { slug: string; source: string; text: string }> = {
  793: {
    slug: 'tintin-in-the-congo',
    source: 'https://en.wikipedia.org/wiki/Tintin_in_the_Congo',
    text: `The second of Hergé's Adventures of Tintin, serialised from May 1930 to June 1931 in Le Petit Vingtième, the children's supplement of the Belgian newspaper Le Vingtième Siècle, and published as a book in 1931. The young reporter Tintin and his dog Snowy travel to the Belgian Congo, where a stowaway keeps trying to kill them; the trail leads to a diamond-smuggling ring run by the American gangster Al Capone. Hergé drew largely on missionary writing for his picture of the colony, and the album has been widely criticised for its racist, colonial portrayal of the Congolese and for its big-game hunting. He redrew and coloured it in 1946, cutting many references to Belgian rule, and replaced a scene in which Tintin dynamites a rhinoceros for the 1975 Scandinavian edition. It was the last Tintin adventure to appear in English, in 1991.`,
  },
  994: {
    slug: 'the-fire-next-time',
    source: 'https://en.wikipedia.org/wiki/The_Fire_Next_Time',
    text: `Two essays by James Baldwin, first published in American magazines in late 1962 and brought out as a book by the Dial Press in 1963. "My Dungeon Shook" is a letter to his fourteen-year-old nephew on the hundredth anniversary of Emancipation, about the place of race in American history and what the country does to Black men. The much longer "Down at the Cross", which first ran in The New Yorker as "Letter from a Region in My Mind", turns to race and religion: Baldwin's years as a teenage preacher in Harlem, his break with the church, and a dinner with Elijah Muhammad, who hoped to win him for the Nation of Islam. The title comes from a couplet in an African American spiritual about Noah and the flood. The book is counted among the most influential writings on race relations of the 1960s.`,
  },
}

// Leading attribution lines, matched exactly so nothing else can be stripped.
const HEADER_STRIPS: Record<number, RegExp> = {
  6400: /^\*\*From Amazon\.com:\*\*\s+/,
  8669: /^\(source: http:\/\/www\.amazon\.com\/[^)\s]+\)\s+/,
  12817: /^From Amazon\.com:\s+/,
}

const SENTENCE = 'Their work has been subject to censorship or banning challenges.'
// "(born in France in 1905.)" · "(born in Greece in 1934, died in 2023.)" · "(born 1947.)" · "(born 1947, died 2010.)"
const META_TAIL = /\s*\((?:born in [^()]{2,60} in \d{3,4}(?:, died in \d{3,4})?|born \d{3,4}(?:, died \d{3,4})?)\.\)$/

function stripBioTails(bio: string): string {
  let out = bio.trimEnd()
  if (out.endsWith(SENTENCE)) out = out.slice(0, -SENTENCE.length).trimEnd()
  out = out.replace(META_TAIL, '').trimEnd()
  return out
}

const APPLY = isApply()

async function main() {
  const pg = newPgClient(); await pg.connect()
  try {
    // ── A + B: books ──────────────────────────────────────────────────────────
    const bookIds = [...Object.keys(REWRITES), ...Object.keys(HEADER_STRIPS)].map(Number)
    const books = (await pg.query(
      `select id, slug, title, description_book, description_source_type, description_source_url, ai_drafted from books where id = any($1) order by id`, [bookIds],
    )).rows as { id: string; slug: string; title: string; description_book: string | null; description_source_type: string | null; description_source_url: string | null; ai_drafted: boolean | null }[]
    if (books.length !== bookIds.length) throw new Error(`expected ${bookIds.length} books, found ${books.length}`)

    const bookChanges: { id: number; slug: string; text: string; manual: boolean; source: string | null }[] = []
    for (const b of books) {
      const id = Number(b.id)
      const old = b.description_book ?? ''
      const rw = REWRITES[id]
      if (rw) {
        if (b.slug !== rw.slug) throw new Error(`#${id}: slug is ${b.slug}, expected ${rw.slug}`)
        if (old === rw.text && b.description_source_type === 'manual') { console.log(`  = #${id} ${b.slug}: already rewritten`); continue }
        console.log(`  ~ #${id} ${b.slug}: rewrite ${old.length} → ${rw.text.length} chars [${b.description_source_type} → manual]`)
        bookChanges.push({ id, slug: b.slug, text: rw.text, manual: true, source: rw.source })
      } else {
        const next = old.replace(HEADER_STRIPS[id], '')
        if (next === old) { console.log(`  = #${id} ${b.slug}: no header`); continue }
        if (!old.endsWith(next) || next.length < 200) throw new Error(`#${id}: header strip would damage the text`)
        console.log(`  ~ #${id} ${b.slug}: header removed (${JSON.stringify(old.slice(0, old.length - next.length))})`)
        bookChanges.push({ id, slug: b.slug, text: next, manual: false, source: null })
      }
    }

    // ── C: author bios ────────────────────────────────────────────────────────
    const authors = (await pg.query(
      `select id, slug, bio from authors where bio like '%' || $1 || '%' or bio ~ '\\((born|died)[^()]{0,90}\\.\\)\\s*$' order by id`, [SENTENCE],
    )).rows as { id: string; slug: string; bio: string }[]
    const bioChanges: { id: number; slug: string; old: string; next: string; removed: string }[] = []
    const untouched: string[] = []
    let withSentence = 0, withMeta = 0
    for (const a of authors) {
      const next = stripBioTails(a.bio)
      if (next === a.bio) { untouched.push(`#${a.id} ${a.slug}: …${a.bio.slice(-70)}`); continue }
      if (!a.bio.startsWith(next)) throw new Error(`#${a.id}: result is not a prefix of the stored bio`)
      if (next.length < 20) throw new Error(`#${a.id} ${a.slug}: only ${next.length} chars would remain`)
      if (next.includes(SENTENCE)) throw new Error(`#${a.id}: sentence still present`)
      const removed = a.bio.slice(next.length)
      if (removed.includes(SENTENCE)) withSentence++
      if (/\((born|died)/.test(removed)) withMeta++
      bioChanges.push({ id: Number(a.id), slug: a.slug, old: a.bio, next, removed })
    }
    console.log(`\n  author bios matched: ${authors.length} · to change: ${bioChanges.length} (sentence ${withSentence}, born/died tail ${withMeta}) · left alone: ${untouched.length}`)
    for (const u of untouched) console.log(`    left alone ${u}`)
    for (const c of bioChanges.filter((_, i) => i % 400 === 0)) console.log(`    e.g. #${c.id} ${c.slug}: …${c.next.slice(-60)} ✂ ${JSON.stringify(c.removed)}`)
    const shortest = [...bioChanges].sort((x, y) => x.next.length - y.next.length).slice(0, 3)
    for (const c of shortest) console.log(`    shortest after: #${c.id} ${c.slug}: ${JSON.stringify(c.next)}`)

    if (!APPLY) { console.log(`\n  dry-run — ${bookChanges.length} books and ${bioChanges.length} bios would change. Re-run with --apply.`); return }
    if (bookChanges.length === 0 && bioChanges.length === 0) { console.log('\n  nothing to do'); return }

    await fs.writeFile(BACKUP, JSON.stringify({
      note: 'Pre-change values. Author bios: old bio = current bio + removed.',
      books: books.filter(b => bookChanges.some(c => c.id === Number(b.id))),
      authors: bioChanges.map(c => ({ id: c.id, slug: c.slug, removed: c.removed })),
    }, null, 1), { flag: 'wx' })
    console.log(`\n  backup → ${BACKUP}`)

    await pg.query('BEGIN')
    try {
      let nBooks = 0
      for (const c of bookChanges) {
        const r = c.manual
          ? await pg.query(`update books set description_book = $2, description_source_type = 'manual', description_source_url = $3, ai_drafted = false where id = $1`, [c.id, c.text, c.source])
          : await pg.query(`update books set description_book = $2 where id = $1`, [c.id, c.text])
        nBooks += r.rowCount ?? 0
      }
      // One statement; the old value is part of the join so a concurrent edit is never overwritten.
      const r = await pg.query(
        `update authors a set bio = v.next from unnest($1::bigint[], $2::text[], $3::text[]) as v(id, old, next) where a.id = v.id and a.bio = v.old`,
        [bioChanges.map(c => c.id), bioChanges.map(c => c.old), bioChanges.map(c => c.next)],
      )
      if (nBooks !== bookChanges.length || r.rowCount !== bioChanges.length) throw new Error(`row counts differ: books ${nBooks}/${bookChanges.length}, bios ${r.rowCount}/${bioChanges.length}`)
      await pg.query('COMMIT')
      console.log(`  ✓ updated ${nBooks} books and ${r.rowCount} author bios`)
    } catch (e) { await pg.query('ROLLBACK'); throw e }

    await bustChangedPages({ bookSlugs: bookChanges.map(c => c.slug), authorSlugs: bioChanges.map(c => c.slug) })
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
