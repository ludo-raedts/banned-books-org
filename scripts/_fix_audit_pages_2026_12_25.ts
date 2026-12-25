#!/usr/bin/env tsx
// One-off (2026-12-25): data findings from docs/drafts/audit-pages-2026-12-25.md (book and author pages).
// Usage: npx tsx --env-file=.env.local scripts/_fix_audit_pages_2026_12_25.ts [--apply]
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const APPLY = isApply()
const BEDFORD = 'https://www.infodocket.com/2011/02/18/books-pulled-from-shelves-in-tennessee-and-new-hampshire/'
// ARTICLE 19's list (10 July 2006) duplicated KDN's 8 June 2006 gazette: drop the copy, move its source.
const DUP: [number, number][] = [[1256, 39644], [1257, 25260], [1258, 39645], [1259, 39646], [1260, 25263], [1261, 39647]]
const MY_BOOKS = [1046, 1047, 1048, 1049, 1050, 1051, 1052, 1053]
const BOOKS = [7, 122, 181, 199, 201, ...MY_BOOKS]

async function main() {
  const pg = newPgClient(); await pg.connect()
  const banIds = [...DUP.flat(), 1255, 1262, 189, 207, 29845, 29848, 40546, 130, 588, 951, 952, 1021]
  const slugs = ['lolita', 'the-satanic-verses', 'the-da-vinci-code']
  const authors = ['ashaari-muhammad', 'hank-janson', 'meg-cabot', 'rumiko-takahashi', 'james-patterson', 'stephen-king']
  const backup = {
    bans: (await pg.query(`select * from bans where id = any($1)`, [banIds])).rows,
    sources: (await pg.query(`select * from ban_source_links where ban_id = any($1)`, [banIds])).rows,
    reasons: (await pg.query(`select * from ban_reason_links where ban_id = any($1)`, [banIds])).rows,
    utah: (await pg.query(`select l.* from ban_reason_links l join bans b on b.id=l.ban_id join reasons r on r.id=l.reason_id
      where b.region='Utah' and b.institution in ('Utah State Board of Education','Utah public schools') and r.slug<>'sexual' and l.basis is null`)).rows,
    books: (await pg.query(`select id, slug, description_book, description_ban, censorship_context, inclusion_rationale, openlibrary_work_id from books where id = any($1) or slug = any($2)`, [BOOKS, slugs])).rows,
    authors: (await pg.query(`select id, slug, bio from authors where slug = any($1)`, [authors])).rows,
    printer: (await pg.query(`select id, description from bans where description like '%Printer: -.%' or description like '%Publisher: -.%'`)).rows,
  }
  console.log(`${APPLY ? 'APPLY' : 'DRY-RUN'}: bans ${backup.bans.length}, utah reason links ${backup.utah.length}, books ${backup.books.length}, authors ${backup.authors.length}, placeholder ban texts ${backup.printer.length}`)
  if (!APPLY) { await pg.end(); return }
  writeFileSync('data/audit-pages-backup-2026-12-25.json', JSON.stringify(backup, null, 1))

  const run = async (sql: string, p: unknown[] = []) => (await pg.query(sql, p)).rowCount ?? 0
  const replace = (slug: string, col: string, from: string, to: string) =>
    run(`update books set ${col} = replace(${col}, $2, $3) where slug = $1 and ${col} like '%' || $2 || '%'`, [slug, from, to])
      .then((n) => { if (!n) console.log(`  ⚠ no match: ${slug}.${col} "${from.slice(0, 50)}"`) })
  const set = (slug: string, col: string, value: string | null) => run(`update books set ${col} = $2 where slug = $1`, [slug, value])

  await pg.query('begin')
  try {
    for (const [dup, keep] of DUP) {
      await run(`insert into ban_source_links (ban_id, source_id, locator) select $2, source_id, locator from ban_source_links where ban_id = $1 on conflict do nothing`, [dup, keep])
      await run(`insert into ban_reason_links (ban_id, reason_id, basis) select $2, reason_id, basis from ban_reason_links where ban_id = $1 on conflict do nothing`, [dup, keep])
    }
    // 207: no evidence of any 2017 action. 29845: second statewide Utah row beside the USBE one.
    for (const id of [...DUP.map((d) => d[0]), 207, 29845]) {
      await run(`delete from ban_source_links where ban_id = $1`, [id])
      await run(`delete from ban_reason_links where ban_id = $1`, [id])
      await run(`delete from bans where id = $1`, [id])
    }
    await run(`update bans set year_started = 2006 where id in (1255, 1262)`)
    for (const b of backup.books.filter((x) => MY_BOOKS.includes(Number(x.id)))) {
      await run(`update books set description_ban = replace(description_ban, 'in 2007', 'in 2006'), inclusion_rationale = replace(inclusion_rationale, 'in 2007', 'in 2006') where id = $1`, [b.id])
    }
    await replace('a-fundamental-fear', 'censorship_context', ', and a second record dates a ban to 2007', '')

    // Utah's law covers sexual material; other reasons on statewide rows are our inference.
    console.log('utah inferred', await run(`update ban_reason_links l set basis = 'inferred' from bans b, reasons r where b.id = l.ban_id and r.id = l.reason_id
      and b.region = 'Utah' and b.institution in ('Utah State Board of Education','Utah public schools') and r.slug <> 'sexual' and l.basis is null`))

    await run(`update bans set year_started = 2011, institution = 'Bedford School District', region = 'New Hampshire', action_type = 'banned', status = 'historical' where id = 189`)
    const src = (await pg.query(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1, $2, 'news', now())
      on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, ['infoDOCKET, "Books Pulled From Shelves in Tennessee and New Hampshire" (18 February 2011)', BEDFORD])).rows[0].id
    await run(`delete from ban_source_links where ban_id = 189`)
    await run(`insert into ban_source_links (ban_id, source_id) values (189, $1)`, [src])
    await replace('water-for-elephants', 'censorship_context', 'In 2012, the Bedford School District', 'In February 2011, the Bedford School District')
    await set('water-for-elephants', 'description_ban', 'Removed from an elective course in Bedford, New Hampshire, in 2011 after a parent objected to sexual content; prohibited in all Utah public schools in 2025.')
    await set('water-for-elephants', 'inclusion_rationale', 'Removed from a school course in Bedford, New Hampshire, in 2011 and from all Utah public schools in 2025.')

    await set('empire-of-storms', 'description_ban', 'Removed from school libraries in several US districts and prohibited in all Utah public schools in 2024.')
    await set('empire-of-storms', 'inclusion_rationale', 'Removed from US school libraries, including a statewide prohibition in Utah in 2024.')

    await run(`update bans set action_type = 'restricted', institution = 'McMinn County Schools' where id = 130`)
    await replace('maus', 'censorship_context', 'was removed from McMinn County Schools', 'was removed from the McMinn County eighth-grade curriculum')
    await replace('maus', 'censorship_context', 'In Moscow, Biblio Globus, Moskva, and Moskovsky Dom Knigi removed Maus from their shelves and Internet stores. Russian bookstore chains pulled it', 'In Moscow, Biblio Globus, Moskva and Moskovsky Dom Knigi took it off their shelves and online shops')

    // Mein Kampf row 588 describes copyright control, not a content prohibition.
    await run(`update bans set action_type = 'restricted' where id = 588`)
    await run(`update bans set status = 'unclear' where id in (951, 1021)`)
    await run(`update bans set action_type = 'restricted', status = 'unclear' where id = 952`)

    await replace('lolita', 'description_ban', "sexual relationship with a twelve-year-old girl", "sexual abuse of a twelve-year-old girl")
    await set('lolita', 'description_book', 'Lolita is a novel by Vladimir Nabokov, written in English and first published in Paris in 1955. Its narrator, Humbert Humbert, a middle-aged literature scholar, recounts his obsession with and sexual abuse of Dolores Haze, a twelve-year-old girl who becomes his stepdaughter and whom he calls "Lolita". The novel was later adapted for film and stage.')
    await replace('the-satanic-verses', 'description_book', ', but also sparked significant controversy, leading to debates about censorship and religiously motivated violence', '')
    await set('the-da-vinci-code', 'inclusion_rationale', 'Restricted in Lebanon (2004), Egypt and Iran (2006) after complaints from Christian leaders; Jordan confiscated copies in 2005.')

    await replace('and-tango-makes-three', 'description_ban', 'PEN America records 20 school-library removals in the US between 2021 and 2025', 'PEN America records 20 school-library bans and restrictions in the US between 2021 and 2025, five of them bans')
    await set('and-tango-makes-three', 'inclusion_rationale', 'Challenged and removed in US libraries and schools, moved within public libraries in Singapore and withdrawn from Venice nursery schools.')
    await set('mini-skirts-mothers-and-muslims', 'openlibrary_work_id', 'OL29399909W')
    await replace('mini-skirts-mothers-and-muslims', 'description_book', 'A startling look at', 'A look at')

    console.log('placeholder ban texts', await run(`update bans set description = nullif(btrim(regexp_replace(description, '\\s*(Publisher|Printer): -\\.', '', 'g')), '')
      where description like '%Printer: -.%' or description like '%Publisher: -.%'`))

    const bio = (slug: string, text: string) => run(`update authors set bio = $2 where slug = $1`, [slug, text])
    await bio('ashaari-muhammad', "Haji Ashaari Muhammad (30 October 1937 – 13 May 2010) was the founder and leader of the Malaysian Islamic group Al-Arqam. The Malaysian federal government banned Al-Arqam in 1994, citing its teachings and activities. Ashaari was arrested in Thailand, returned to Malaysia and held under the Internal Security Act for about two years. He then lived under a restricted-residence order until October 2004.")
    await bio('hank-janson', 'Hank Janson began as a pen name of the English writer Stephen Frances (died 1989) and later became a house name used by other British writers. A title published under this name is not necessarily by Frances.')
    await bio('meg-cabot', 'Meg Cabot (born 1967) is an American author, best known for The Princess Diaries series.')
    for (const a of backup.authors) {
      let text: string | null = null
      if (a.slug === 'rumiko-takahashi') text = a.bio.replace('best-known and wealthiest manga artists', 'best-known manga artists').replace('over 230 million copies in circulation', 'over 230 million copies in circulation (as of October 2024)')
      if (a.slug === 'james-patterson') text = a.bio.replace('more than 425 million copies', 'more than 400 million copies (as of 2022)').replace(/\n\nOur records list[\s\S]*$/, '')
      if (a.slug === 'stephen-king') text = a.bio.replace(/\n\nKing is among the most frequently banned authors[\s\S]*$/, '')
      if (text) await bio(a.slug, text)
    }
    await pg.query('commit')
  } catch (e) { await pg.query('rollback'); throw e }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
