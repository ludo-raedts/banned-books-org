// Author-level "Sämtliche Schriften" bans from the 1938 list, see
// docs/drafts/multi-country-research/proposal-saemtliche-schriften-1938.md.
// Input: data/source-research/saemtliche-1938-candidates.json (from
// _audit_saemtliche_schriften_1938.ts). Dry-run by default; --apply writes.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Cand = { line: string; page: number; name: string; authors: { id: number; name: string; books: number; has_de_blanket: boolean }[] }

// Names the 1938 list spells differently from the catalogue: list name -> author id and title name.
const VARIANTS: Record<string, [number, string]> = {
  'Josif Vissarionovič Stalin': [5759, 'Joseph Stalin'], 'Bertold Brecht': [163, 'Bertolt Brecht'], 'Stephan Zweig': [162, 'Stefan Zweig'],
  'Herbert George Wells': [165, 'H. G. Wells'], 'John Roderigo Dos Passos': [16765, 'John Dos Passos'], 'Maxim Gorki': [106, 'Maxim Gorky'],
  'Nikolaj Ivanovič Bucharin': [5661, 'Nikolai Bukharin'], 'Alexandra M. Kollontay': [17320, 'Alexandra Kollontai'], 'Michael Bakunin': [30059, 'Mikhail Bakunin'],
  'Richard Nikolaus Coudenhove-Kalergi': [29401, 'Richard Coudenhove-Kalergi'], 'Isaak Babel': [27495, 'Isaac Babel'], 'Adolf Andreas Latzko': [10216, 'Andreas Latzko'],
  'Oskar Maria Graf': [10069, 'Oskar Maria Graf'], 'Leonhard Frank': [10032, 'Leonhard Frank'], 'Josef Dietzgen': [7475, 'Joseph Dietzgen'],
  'Hermann Kesten': [10174, 'Hermann Kesten'], 'Bruno Frank': [10030, 'Bruno Frank'], 'Theodor Balk': [9726, 'Theodor Balk'],
  'Bernard von Brentano': [9836, 'Bernard von Brentano'], 'Wilhelm Reich': [16919, 'Wilhelm Reich'],
}
const SOURCES: [string, string, string][] = [
  ['Liste der verbannten Bücher (Berlin.de / BerlinOnline GmbH, CC-BY) — Liste des schädlichen und unerwünschten Schrifttums, Stand 31.12.1938', 'https://www.berlin.de/verbannte-buecher/suche/', 'government'],
  ['Liste des schädlichen und unerwünschten Schrifttums, Stand vom 31. Dezember 1938 (scan, ULB Bonn)', 'https://digitale-sammlungen.ulb.uni-bonn.de/download/pdf/7601450', 'government'],
]

const slugify = (s: string) => s.replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ø/g, 'o')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

async function main() {
  const d = JSON.parse(readFileSync('data/source-research/saemtliche-1938-candidates.json', 'utf8')) as { exact: Cand[]; near: Cand[] }
  const todo: { cand: Cand; author: number; name: string }[] = []
  for (const c of d.exact) {
    if (!c.authors.some((a) => a.books > 0) || c.authors.some((a) => a.has_de_blanket)) continue
    const main = [...c.authors].sort((a, b) => b.books - a.books || a.id - b.id)[0]
    todo.push({ cand: c, author: main.id, name: main.name })
  }
  const exact = todo.length
  for (const c of d.near) if (VARIANTS[c.name]) todo.push({ cand: c, author: VARIANTS[c.name][0], name: VARIANTS[c.name][1] })
  console.log({ exact, variants: todo.length - exact })
  if (exact !== 55 || todo.length !== 75 || new Set(todo.map((t) => t.author)).size !== 75) throw new Error('candidate set differs from the proposal')

  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = async () => (await q(`select (select count(*)::int from bans) bans, (select count(*)::int from books) books, (select count(*)::int from books where is_blanket_works) blanket`))[0]
  const paths = new Set<string>(['/countries/de'])
  const created: number[] = []
  await q('begin')
  try {
    console.log('before', await tally())
    const [scope] = await q(`select id from scopes where slug = 'government'`)
    const [reason] = await q(`select id from reasons where slug = 'political'`)
    const sourceIds: number[] = []
    for (const [name, url, type] of SOURCES) {
      const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
        on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
      sourceIds.push(s.id)
    }
    for (const t of todo) {
      const [author] = await q(`select slug from authors where id = $1`, [t.author])
      if (!author) throw new Error(`no author ${t.author}`)
      if ((await q(`select 1 from books b join book_authors a on a.book_id = b.id join bans n on n.book_id = b.id where a.author_id = $1 and b.is_blanket_works and n.country_code = 'DE'`, [t.author])).length) throw new Error(`already present: ${t.name}`)
      const line = t.cand.line.trim().replace(/\.$/, '')
      let note = /von und über/.test(line) ? '(all writings by and about this author)' : '(all writings)'
      if (/ausser: Horst Wessel/.test(line)) note = '(all writings except “Horst Wessel” and “Reiter in deutscher Nacht”)'
      else if (/bis 1933/.test(line)) note = '(all writings up to 1933)'
      else if (!/S[aä]mtliche Schriften( von und über ~)?$/.test(line)) throw new Error(`unreviewed qualifier: ${line}`)
      const text = `The Reich list of harmful and undesirable writing, as of 31 December 1938, names "${line.replace(' ~', '')}" ${note}.`
      const [book] = await q(`insert into books (slug, title, original_language, is_blanket_works, description_ban, description_ban_status)
        values ($1,$2,'de',true,$3,'human_curated') returning id`, [`saemtliche-schriften-${slugify(t.name)}`, `Sämtliche Schriften (${t.name})`, text])
      await q(`insert into book_authors (book_id, author_id, role) values ($1,$2,'author')`, [book.id, t.author])
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, year_started, year_ended, description)
        values ($1,'DE',$2,'banned','historical',1938,1945,$3) returning id`, [book.id, scope.id, text])
      for (const s of sourceIds) await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, s])
      await q(`insert into ban_reason_links (ban_id, reason_id) values ($1,$2)`, [ban.id, reason.id])
      created.push(Number(book.id))
      paths.add(`/authors/${author.slug}`)
    }
    console.log('after', await tally())
    if (isApply()) writeFileSync('data/blanket-1938-created-2026-12-31.json', JSON.stringify(created))
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await bustPaths([...paths])
}
main().catch((e) => { console.error(e); process.exit(1) })
