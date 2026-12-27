// One-off (2026-12-27): apply data/source-proposal-134-2026-12-27.json (38 add source, 84 unconfirmed, 3 remove; 9 "your-call" untouched). --apply to write.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isUnconfirmed } from '../src/lib/unconfirmed-bans'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Row = { ban_id: string; group: string; url: string; source_name: string; year: number | null; year_ended: number | null; action_type: string | null; status: string; institution: string | null; proposed_note: string | null; old_note: string | null }

// The recorded year had no support. (Matigari keeps 1987: other accounts give 1986/1987.)
const CLEAR_YEAR = [644, 623, 834, 852]
// Proposed notes that spoke about "the source", which a reader of the page cannot see.
const REWORD: Record<number, string> = {
  921: 'Unconfirmed: accounts differ on whether El Eternauta was censored or banned under the dictatorship.',
  775: 'Unconfirmed: we found only a general remark that the book is illicit in Cuba.',
  633: 'Unconfirmed: a censored edition appeared in the Soviet Union in 1966; we found no record of a ban on the novel.',
  1010: 'Unconfirmed: the stories became officially available in the Soviet Union only in 1987; we found no formal ban.',
  984: 'Unconfirmed: the novel circulated in samizdat in the Soviet Union; we found no formal ban.',
  1067: 'Unconfirmed: a biographical account says an injunction was obtained to restrain sales; we have not found a second source.',
}

// Book and country texts that would contradict the corrected rows.
const BOOK_TEXT: [string, 'description_ban' | 'censorship_context', string | null, string | null][] = [
  ['east-of-eden', 'description_ban', ' in Ireland in 1953 ', ' in Ireland '],
  ['life-and-fate', 'description_ban', 'in the Soviet Union in 1960', 'in the Soviet Union in 1961'],
  ['tessa-a-gata', 'description_ban', 'in Brazil in 1968 under', 'in Brazil under'],
  ['season-of-migration-to-the-north', 'description_ban', null, null],
  ['season-of-migration-to-the-north', 'censorship_context', null, 'In the 1990s Tayeb Salih\u2019s Season of Migration to the North was barred from being taught in Sudan. A former official says the University of Khartoum took the decision, for political reasons. According to the same report, the censorship authority did not ban the book.'],
]
const COUNTRY_FILE = 'data/country-descriptions-v2-2026-12-26.json'
const COUNTRY_TEXT: [string, string, string][] = [
  ['IN', 'We list 135 titles', 'We list 134 titles'],
  ['SA', 'We list 27 titles', 'We list 26 titles'],
  ['QA', 'We list six titles', 'We list five titles'],
  ['JO', 'dated from 1988 to 2012', 'dated from 1988 to 2013'],
]

const sourceType = (url: string) => {
  const h = new URL(url).hostname
  if (/wikipedia|wikisource/.test(h)) return 'wikipedia'
  if (/stanford|ufrgs|journ\.msu|jstor|upenn|encyclopediaofukraine|libcom/.test(h)) return 'academic'
  if (/theguardian|atarde|tempo\.co|bbc|aljazeera|scroll\.in|vice|time\.com|milliyet|letraslibres|dailynewsegypt/.test(h)) return 'news'
  return 'web'
}

async function main() {
  const file = JSON.parse(readFileSync('data/source-proposal-134-2026-12-27.json', 'utf8'))
  const rows: Row[] = Array.isArray(file) ? file : file.rows
  const by = (g: string) => rows.filter((r) => r.group === g)
  const [add, unc, remove] = [by('add-source'), by('unconfirmed'), by('remove')]
  if (add.length !== 38 || unc.length !== 84 || remove.length !== 3) throw new Error('group sizes changed')
  const mark = unc.filter((r) => !isUnconfirmed(r.old_note))
  const ids = [...add, ...unc, ...remove].map((r) => Number(r.ban_id))

  const pg = newPgClient(); await pg.connect()
  const q = async (s: string, p?: unknown[]) => (await pg.query(s, p)).rows
  const one = async (s: string, p: unknown[]) => { const r = await pg.query(s, p); if (r.rowCount !== 1) throw new Error(`${r.rowCount} rows: ${s} ${p}`) }
  await q('begin')
  const backup = {
    bans: await q('select * from bans where id = any($1) order by id', [ids]),
    ban_source_links: await q('select * from ban_source_links where ban_id = any($1)', [ids]),
    ban_reason_links: await q('select * from ban_reason_links where ban_id = any($1)', [ids]),
    books: await q('select id, slug, description_ban, censorship_context from books where slug = any($1)', [BOOK_TEXT.map((t) => t[0])]),
  }
  if (backup.bans.length !== 125) throw new Error(`expected 125 bans, got ${backup.bans.length}`)
  const paths = await q('select distinct k.slug, lower(b.country_code) c from bans b join books k on k.id=b.book_id where b.id = any($1)', [ids])
  const before = (await q('select count(*)::int n from bans'))[0].n

  for (const r of add) {
    const id = Number(r.ban_id)
    // Guard: the row must still carry the note the proposal was based on.
    await one(`update bans set description=$2,
        year_started = case when $9 then null else coalesce($3, year_started) end,
        year_ended = coalesce($4, year_ended), action_type=$5, status=$6, institution=coalesce($7, institution), confidence='reported'
      where id=$1 and description is not distinct from $8`,
      [id, r.proposed_note, r.year, r.year_ended, r.action_type, r.status, r.institution, r.old_note, CLEAR_YEAR.includes(id)])
    let src = (await q('select id from ban_sources where source_url=$1 limit 1', [r.url]))[0]
    src ??= (await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at, verification_status) values ($1,$2,$3,'2026-12-27','unverified') returning id`, [r.source_name, r.url, sourceType(r.url)]))[0]
    await q('insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing', [id, src.id])
  }
  for (const r of mark) {
    const note = REWORD[Number(r.ban_id)] ?? r.proposed_note
    if (!isUnconfirmed(note)) throw new Error(`no Unconfirmed note for ${r.ban_id}`)
    await one(`update bans set description=$2, confidence='unverified' where id=$1 and description is not distinct from $3`, [r.ban_id, note, r.old_note])
  }
  for (const r of remove) await one('delete from bans where id=$1', [r.ban_id])

  for (const [slug, col, from, to] of BOOK_TEXT) {
    if (from) await one(`update books set ${col}=replace(${col}, $2, $3) where slug=$1 and position($2 in ${col}) > 0`, [slug, from, to])
    else await one(`update books set ${col}=$2 where slug=$1`, [slug, to])
  }
  const texts: Record<string, string> = JSON.parse(readFileSync(COUNTRY_FILE, 'utf8'))
  for (const [code, from, to] of COUNTRY_TEXT) {
    const old = texts[code]
    texts[code] = old.replace(from, to)
    if (texts[code] === old) throw new Error(`${code}: sentence not found`)
    await one('update countries set description=$3 where code=$1 and description=$2', [code, old, texts[code]])
  }

  const after = (await q('select count(*)::int n from bans'))[0].n
  const slugs = paths.map((p) => p.slug)
  console.log({ before, after, sourced: add.length, newlyMarked: mark.length, alreadyMarked: unc.length - mark.length, removed: remove.length })
  console.log('no bans left', (await q('select k.slug from books k where k.slug = any($1) and not exists (select 1 from bans b where b.book_id=k.id)', [slugs])).map((b) => b.slug))
  if (isApply()) {
    writeFileSync('data/source-proposal-134-backup-2026-12-27.json', JSON.stringify(backup, null, 1))
    await q('commit')
    writeFileSync(COUNTRY_FILE, JSON.stringify(texts, null, 1))
    await q('select refresh_all_materialized_views()')
  } else await q('rollback')
  await pg.end()
  if (isApply()) await bustPaths([...new Set([...paths.flatMap((p) => [`/books/${p.slug}`, `/countries/${p.c}`]), '/countries/jo'])])
}
main().catch((e) => { console.error(e); process.exit(1) })
