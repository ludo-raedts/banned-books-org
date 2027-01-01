// Myanmar: the books Andrew Selth names as blacklisted by the former military
// government (introduction to his Burma bibliography, footnotes 7, 8 and 10).
// Adds three books, re-sources Freedom from Fear and The Voice of Hope (both
// were "active", unverified, with the publication year as ban year) and adds a
// second source to Burmese Days. Dry-run by default (rolls back); --apply writes.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const SELTH = ['Andrew Selth, Burma (Myanmar) since the 1988 Uprising: A Select Bibliography, 4th edition (ISEAS, 2022)', 'https://bookshop.iseas.edu.sg/component/get/21936', 'academic']
const CLEMENTS = ['Alan Clements, introduction to The Voice of Hope (World Dharma Publications)', 'https://www.worlddharma.com/wp-content/uploads/BVOF-Introduction-July-9th.pdf', 'web']
const SUU_KYI_BAN = 'Andrew Selth names this as one of Aung San Suu Kyi’s three books that the former military government blacklisted. Under President Thein Sein the English editions were again imported and sold in Burma.'

const NEW = [
  { slug: 'letters-from-burma', title: 'Letters from Burma', author: ['Aung San Suu Kyi', 'aung-san-suu-kyi', null], year: 1997, isbn: '9780140264036', ol: 'OL1059430W', cover: 'https://covers.openlibrary.org/b/id/99714-L.jpg', genres: ['non-fiction', 'political-non-fiction'], reason: 'political', ban: SUU_KYI_BAN,
    desc: 'A collection of weekly letters that Aung San Suu Kyi wrote for the Japanese newspaper Mainichi Shimbun in the mid-1990s, about daily life in Burma, Buddhist custom and the pressure on her party under military rule.' },
  { slug: 'outrage-burmas-struggle-for-democracy', title: 'Outrage: Burma’s Struggle for Democracy', author: ['Bertil Lintner', 'bertil-lintner', 1953], year: 1989, isbn: '9789748495361', ol: 'OL1657128W', cover: 'https://covers.openlibrary.org/b/id/722816-L.jpg', genres: ['non-fiction', 'political-non-fiction'], reason: 'political',
    ban: 'Andrew Selth names this account of the 1988 uprising among the books that the former military government blacklisted. Under President Thein Sein it was again available in Burma, and it has since appeared in Burmese.',
    desc: 'The journalist Bertil Lintner’s account of the 1988 uprising in Burma, the mass protests against one-party military rule and the army’s violent suppression of them.' },
  { slug: 'love-and-sunshine-in-the-east', title: 'Love and Sunshine in the East', author: ['Janet Aldis', 'janet-aldis', null], year: 1930, isbn: null, ol: null, cover: null, genres: ['literary-fiction'], reason: 'other',
    ban: 'Andrew Selth records that the former military government blacklisted this novel, and gives it as an example of a ban whose reason was not clear.',
    desc: 'A little-known novel by Janet Aldis, published in London by Herbert Joseph in 1930.' },
] as const

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = async () => (await q(`select (select count(*)::int from books) books, (select count(*)::int from bans) bans, (select count(*)::int from bans where country_code='MM') mm, (select count(*)::int from bans where country_code='MM' and status='active') mm_active`))[0]
  await q('begin')
  try {
    console.log('before', await tally())
    const backup = {
      books: await q(`select * from books where id in (625, 626)`),
      book_authors: await q(`select * from book_authors where book_id = 626`),
      bans: await q(`select * from bans where id in (687, 688, 834)`),
      source_links: await q(`select * from ban_source_links where ban_id in (687, 688, 834)`),
    }
    const [source] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
      on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, SELTH)

    const authorId = async ([name, slug, born]: readonly (string | number | null)[]) => {
      const [a] = await q(`select id from authors where slug = $1`, [slug])
      if (a) return a.id
      const [n] = await q(`insert into authors (display_name, slug, birth_year) values ($1,$2,$3) returning id`, [name, slug, born])
      return n.id
    }

    for (const b of NEW) {
      const [book] = await q(`insert into books (slug, title, title_native, title_native_script, original_language, first_published_year, isbn13, openlibrary_work_id, cover_url, cover_status, genres, description_book, description_ban, description_source_type, ai_drafted)
        values ($1,$2,$2,'latin','en',$3,$4,$5,$6,$7,$8,$9,$10,'manual',true) returning id`,
        [b.slug, b.title, b.year, b.isbn, b.ol, b.cover, b.cover ? 'valid' : null, b.genres, b.desc, b.ban])
      await q(`insert into book_authors (book_id, author_id, role) values ($1,$2,'author')`, [book.id, await authorId(b.author)])
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, description) values ($1,'MM',4,'banned','historical',$2) returning id`, [book.id, b.ban])
      await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, source.id])
      const r = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = $2 returning reason_id`, [ban.id, b.reason])
      if (r.length !== 1) throw new Error(`unknown reason ${b.reason}`)
    }

    // The two old rows: untraced Index on Censorship homepage out, Selth in,
    // historical, and no ban year (1991/1997 were publication years).
    const old = await q(`update bans set status = 'historical', year_started = null, confidence = default, description = $1 where id in (687, 688) and country_code = 'MM' returning id`, [SUU_KYI_BAN])
    if (old.length !== 2) throw new Error('old bans changed')
    await q(`delete from ban_source_links where ban_id in (687, 688) and source_id = 564`)
    await q(`insert into ban_source_links (ban_id, source_id) values (687,$1), (688,$1), (834,$1)`, [source.id])
    await q(`update books set description_ban = $1, inclusion_rationale = null where id in (625, 626)`, [SUU_KYI_BAN])
    const [clements] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
      on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, CLEMENTS)
    await q(`insert into ban_source_links (ban_id, source_id) values (688,$1)`, [clements.id])
    const voice = await q(`update bans set description = description || ' Alan Clements writes that they spent 17 years on a government blacklist for this book.' where id = 688 returning id`)
    if (voice.length !== 1) throw new Error('voice ban changed')
    // Selth: "Conversations with Alan Clements".
    await q(`insert into book_authors (book_id, author_id, role) values (626,$1,'author')`, [await authorId(['Alan Clements', 'alan-clements', null])])

    console.log('after', await tally())
    if (isApply()) writeFileSync('data/myanmar-selth-backup-2027-01-01.json', JSON.stringify(backup, null, 1))
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await bustPaths([
    ...['freedom-from-fear', 'the-voice-of-hope', 'burma-diary', ...NEW.map((b) => b.slug)].map((s) => `/books/${s}`),
    ...['aung-san-suu-kyi', 'alan-clements', 'bertil-lintner', 'janet-aldis'].map((s) => `/authors/${s}`),
    '/countries/mm',
  ])
}
main().catch((e) => { console.error(e); process.exit(1) })
