// Nelson Mandela: fill the empty author page (bio, birth date, photo, links)
// and repair his three books: No Easy Walk to Freedom carried the blurb and ISBN
// of Barry Denenberg's biography and missed the South African ban (1971-1990);
// Long Walk to Freedom had a truncated title; ban texts stated unsourced years.
// Dry-run by default (rolls back); --apply writes.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const AUTHOR = 5639
const STRUGGLE = 7329, NOEASY = 16580, LONGWALK = 27372
const OLD_SLUG = 'long-walk-to-freedom-with-connections-the-autobiog'

const BIO = `Nelson Mandela (1918–2013) was a South African lawyer, a leader of the African National Congress (ANC) and, from 1994 to 1999, the first president of South Africa chosen in an election open to all races. Born in Mvezo in the Transkei, he studied at Fort Hare, joined the ANC in the 1940s and in 1952 opened the country’s first Black law partnership with Oliver Tambo.

From December 1952 the government placed him under successive banning orders, which restricted where he could go and meant that he could not legally be quoted. He was a defendant in the Treason Trial, which ended in acquittal in 1961, went underground and was arrested in August 1962. At the Rivonia Trial in 1964 he said that a democratic and free society was an ideal for which he was prepared to die, and he was sentenced to life imprisonment. He spent 27 years in prison, most of them on Robben Island.

His speeches and writings circulated abroad while they were banned at home. He was released on 11 February 1990, shared the Nobel Peace Prize with F. W. de Klerk in 1993 and published his autobiography, Long Walk to Freedom, in 1994. He died in Johannesburg on 5 December 2013.`

const PHOTO = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Nelson_Mandela_1994.jpg/500px-Nelson_Mandela_1994.jpg'

const SOURCES = {
  upi: ['UPI, “Mandela meets with diplomats in South Africa” (16 February 1990)', 'https://www.upi.com/Archives/1990/02/16/Mandela-meets-with-diplomats-in-South-Africa/3426635144400/', 'media'],
  mg: ['Mail & Guardian, “Who is this Man?” (23 February 1990)', 'https://mg.co.za/news/south-africa/1990-02-23-who-is-this-man/', 'media'],
}

const BOOKS = {
  [NOEASY]: {
    isbn: '9780141439303',
    desc: 'Mandela’s first book: a selection of his articles, speeches and courtroom addresses, edited by Ruth First and published by Heinemann in London in 1965, while he was in prison. It follows the ANC’s turn from protest to armed resistance and includes his statements from the dock.',
    ban: 'South Africa banned the book in 1971. In February 1990, the week of Mandela’s release, the Government Gazette announced that it was no longer “undesirable”. It also appears on the register of publications prohibited in Rhodesia (now Zimbabwe) between 1959 and 1979.',
  },
  [STRUGGLE]: {
    isbn: null,
    desc: 'A collection of Mandela’s speeches and writings, first published in London by the International Defence and Aid Fund in 1978 to mark his 60th birthday. Later editions add newer statements and accounts of his imprisonment by fellow prisoners.',
    ban: 'Banned in apartheid South Africa, where Mandela could not legally be quoted while he was in prison. The year of the ban is not recorded; it is listed as lifted by 1990.',
  },
  [LONGWALK]: {
    isbn: '9780316548182',
    desc: 'Mandela’s autobiography, first published in 1994. He began it in secret on Robben Island and describes his rural childhood, his work as a lawyer and ANC organiser, the Rivonia Trial, 27 years in prison and the negotiations that ended apartheid.',
    ban: 'The Texas Freedom to Read Project lists an edition of the autobiography, Long Walk to Freedom with Connections, as restricted in Schertz-Cibolo-Universal City Independent School District in Texas in 2026, during the application of the state laws SB 12 and SB 13.',
  },
}

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const ids = [STRUGGLE, NOEASY, LONGWALK]
  const tally = async () => (await q(`select (select count(*)::int from bans) bans, (select count(*)::int from bans where book_id = any($1)) mandela_bans, (select count(*)::int from bans where country_code='ZA') za`, [ids]))[0]
  await q('begin')
  try {
    console.log('before', await tally())
    const backup = {
      author: await q(`select * from authors where id = $1`, [AUTHOR]),
      books: await q(`select * from books where id = any($1)`, [ids]),
      bans: await q(`select * from bans where book_id = any($1)`, [ids]),
    }

    await q(`update authors set bio = $1, bio_source_type = 'manual', birth_country = 'South Africa', birth_month = 7, birth_day = 18,
      photo_url = $2, photo_v2_checked_at = now(), wikidata_id = 'Q8023', website_url = 'https://www.nelsonmandela.org/', links_checked_at = now(), updated_at = now() where id = $3`, [BIO, PHOTO, AUTHOR])

    for (const [id, b] of Object.entries(BOOKS)) {
      await q(`update books set description_book = $1, description_ban = $2, isbn13 = coalesce($3, isbn13), description_source_type = 'manual', description_source_url = null, ai_drafted = true, updated_at = now() where id = $4`, [b.desc, b.ban, b.isbn, id])
    }
    await q(`update books set description_ban_status = null where id = $1`, [STRUGGLE])

    const clash = await q(`select id from books where slug = 'long-walk-to-freedom' union select book_id from book_slug_aliases where slug = 'long-walk-to-freedom'`)
    if (clash.length) throw new Error('long-walk-to-freedom taken')
    await q(`update books set title = 'Long Walk to Freedom', slug = 'long-walk-to-freedom', first_published_year = 1994 where id = $1`, [LONGWALK])
    await q(`insert into book_slug_aliases (slug, book_id, source) values ($1,$2,'legacy_slug')`, [OLD_SLUG, LONGWALK])

    const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, year_started, year_ended, description)
      select $1, 'ZA', id, 'banned', 'historical', 1971, 1990, $2 from scopes where slug = 'government' returning id`,
      [NOEASY, 'Banned in apartheid South Africa from 1971; the Government Gazette removed the ban in February 1990.'])
    for (const s of Object.values(SOURCES)) {
      const [src] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
        on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, s)
      await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, src.id])
    }
    const r = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = 'political' returning reason_id`, [ban.id])
    if (r.length !== 1) throw new Error('reason missing')
    await q(`update bans set year_ended = 1990 where id = 5881 and year_ended is null`)

    console.log('after', await tally())
    if (isApply()) writeFileSync('data/mandela-backup-2027-01-01.json', JSON.stringify(backup, null, 1))
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  if (isApply()) await q('select refresh_all_materialized_views()')
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await bustPaths([
    '/authors/nelson-mandela', '/countries/za', '/countries/zw',
    ...['the-struggle-is-my-life', 'no-easy-walk-to-freedom', 'long-walk-to-freedom', OLD_SLUG].map((s) => `/books/${s}`),
  ])
}
main().catch((e) => { console.error(e); process.exit(1) })
