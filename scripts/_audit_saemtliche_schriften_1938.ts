// Read-only: match the "Sämtliche Schriften" (all writings) lines of the 1938 list
// against authors in the catalogue. Writes a candidate JSON, never the database.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'

const norm = (s: string) => s.replace(/ß/g, 'ss').replace(/[đð]/gi, 'd').replace(/ł/gi, 'l').replace(/ø/gi, 'o')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()

type Row = { authorfirstname: string; authorlastname: string; title: string; ocrresult: string; pagenumberinocrdocument: number }

async function main() {
  const raw = JSON.parse(readFileSync('data/source-research/berlin-verbannte-raw.json', 'utf8'))
  const rows = (raw.index as Row[]).filter((r) => /^s[aä]mtliche/i.test(r.title.trim()))
  const pg = newPgClient()
  await pg.connect()
  const q = async (s: string) => (await pg.query(s)).rows
  const authors = await q(`select a.id::int, a.display_name, a.slug, to_jsonb(a) j,
      count(distinct b.id) filter (where not b.is_blanket_works)::int books,
      count(distinct b.id) filter (where not b.is_blanket_works and exists(select 1 from bans n where n.book_id=b.id and n.country_code='DE' and coalesce(n.year_started,0) between 1933 and 1945))::int de_books,
      bool_or(b.is_blanket_works and exists(select 1 from bans n where n.book_id=b.id and n.country_code='DE')) has_de_blanket
    from authors a left join book_authors k on k.author_id=a.id left join books b on b.id=k.book_id group by a.id`)
  await pg.end()
  const byFull = new Map<string, typeof authors>()
  const byLast = new Map<string, typeof authors>()
  const push = (m: Map<string, typeof authors>, k: string, a: (typeof authors)[number]) => { if (k) m.set(k, [...(m.get(k) ?? []), a]) }
  for (const a of authors) {
    const n = norm(a.display_name)
    push(byFull, n, a)
    push(byLast, n.split(' ').at(-1) ?? '', a)
  }
  const out = { exact: [] as any[], near: [] as any[], none: [] as any[] }
  for (const r of rows) {
    const full = norm(`${r.authorfirstname} ${r.authorlastname}`)
    const last = norm(r.authorlastname).split(' ').at(-1) ?? ''
    const entry = { line: r.ocrresult, page: r.pagenumberinocrdocument, name: `${r.authorfirstname} ${r.authorlastname}`.trim() }
    const pick = (a: any) => ({ id: a.id, name: a.display_name, slug: a.slug, books: a.books, de_books: a.de_books, has_de_blanket: !!a.has_de_blanket, born: a.j.birth_year ?? null, died: a.j.death_year ?? null })
    const hit = byFull.get(full)
    if (hit) { out.exact.push({ ...entry, authors: hit.map(pick) }); continue }
    const first = norm(r.authorfirstname)
    const near = (byLast.get(last) ?? []).filter((a) => first && norm(a.display_name)[0] === first[0] && a.books > 0)
    if (near.length) out.near.push({ ...entry, authors: near.map(pick) })
    else out.none.push(entry)
  }
  writeFileSync('data/source-research/saemtliche-1938-candidates.json', JSON.stringify(out, null, 1))
  const withBooks = out.exact.filter((e) => e.authors.some((a: any) => a.books > 0))
  const already = withBooks.filter((e) => e.authors.some((a: any) => a.has_de_blanket))
  const todo = withBooks.filter((e) => !e.authors.some((a: any) => a.has_de_blanket))
  console.log({ lines: rows.length, exact: out.exact.length, exactWithBooks: withBooks.length, alreadyBlanket: already.length, todo: todo.length, near: out.near.length, none: out.none.length, dupAuthorRows: todo.filter((e) => e.authors.filter((a: any) => a.books > 0).length > 1).length })
  console.log('TODO'); for (const e of todo) console.log(e.name, '|', e.authors.map((a: any) => `${a.name}#${a.id} ${a.books}b/${a.de_books}de ${a.born ?? '?'}-${a.died ?? '?'}`).join(' ; '))
  console.log('NEAR'); for (const e of out.near) console.log(e.name, '=>', e.authors.map((a: any) => `${a.name}#${a.id} ${a.books}b ${a.born ?? '?'}`).join(' ; '))
}
main().catch((e) => { console.error(e); process.exit(1) })
