// Harry Potter school bans and restrictions found by web research on 2026-12-27.
// Series-wide measures go on "Harry Potter (series)"; Bridgeport names one book.
// Also corrects the Zeeland sentence and widens the series history.
// Dry-run by default (rolls back); --apply writes.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

type Src = [name: string, url: string, type: 'news' | 'web']
const NCAC_Z: Src = ['National Coalition Against Censorship, Harry Potter Back on Shelves in Michigan School District', 'https://ncac.org/update/harry-potter-back-on-shelves-in-michigan-school-district', 'web']
const ILA_99: Src = ['Illinois Library Association, Books Challenged or Banned in 1999-2000', 'https://www.ila.org/initiatives/banned-books-week/books-challenged-or-banned-in-1999-2000', 'web']
const ILA_00: Src = ['Illinois Library Association, Books Challenged or Banned in 2000-2001', 'https://www.ila.org/initiatives/banned-books-week/books-challenged-or-banned-in-2000-2001', 'web']
const NCAC_SF: Src = ['National Coalition Against Censorship, Harry Potter Restricted in Santa Fe District School Libraries', 'https://ncac.org/update/harry-potter-resricted-in-santa-fe-district-school-libraries', 'web']
const CBC: Src = ['CBC News, Harry Potter debate (8 September 2000)', 'https://www.cbc.ca/news/canada/harry-potter-debate-1.246321', 'news']
const CNN: Src = ['CNN / Reuters, Durham school board lifts Harry Potter restrictions (20 September 2000)', 'http://www.cnn.com/2000/books/news/09/20/life.bookban.potter.reut/', 'news']
const DESERET: Src = ['Deseret News / Reuters, Harry Potter books are banned from Church of England school (30 March 2000)', 'https://www.deseret.com/2000/3/30/19498844/harry-potter-books-are-banned-from-church-of-england-school/', 'news']
const FOX: Src = ['Fox News, Massachusetts Pastor Orders Harry Potter Books Removed From Catholic School (25 October 2007)', 'https://www.foxnews.com/story/massachusetts-pastor-orders-harry-potter-books-removed-from-catholic-school', 'news']
const NBC: Src = ['NBC News, Nashville Catholic school removes Harry Potter books (2019)', 'https://www.nbcnews.com/news/amp/ncna1049041', 'news']
const SMH: Src = ['Sydney Morning Herald (24 January 2001), reprinted by CESNUR', 'https://www.cesnur.org/2001/potter/jan_02.htm', 'news']
const NZH_BAN: Src = ['New Zealand Herald, Potter readings banned (26 July 2000)', 'https://www.nzherald.co.nz/nz/potter-readings-banned/GSV6XAUHUNHJ2L3BKAUNKNXV5Q', 'news']
const NZH_LIFT: Src = ['New Zealand Herald, Harry Potter Ban "Magically" Lifted (3 August 2000), reprinted by CESNUR', 'https://www.cesnur.org/recens/potter_050.htm', 'news']
const ADV: Src = ['Adventist News Network, Media attention for Australian school’s Harry Potter stance (3 December 2001)', 'https://adventist.news/news/media-attention-for-australian-schools-harry-potter-stance', 'web']

const SERIES = 'harry-potter-series'
const BANS = [
  { cc: 'US', institution: 'Zeeland Public Schools', region: 'Michigan', action: 'restricted', status: 'historical', from: 1999, to: 2000, reasons: ['religious'], sources: [NCAC_Z, ILA_99],
    text: 'In November 1999 the superintendent limited library access to students with parental permission, stopped classroom readings in elementary schools and ruled out buying later books. In 2000, on the advice of a committee, he withdrew most of these restrictions.' },
  { cc: 'US', institution: 'Santa Fe Independent School District', region: 'Texas', action: 'restricted', status: 'unclear', from: 2000, to: null, reasons: ['religious'], sources: [NCAC_SF, ILA_00],
    text: 'Students needed parental permission to borrow the books from school libraries, because critics said they promoted witchcraft.' },
  { cc: 'CA', institution: 'Durham District School Board', region: 'Ontario', action: 'restricted', status: 'historical', from: 2000, to: 2000, reasons: ['religious'], sources: [CBC, CNN],
    text: 'After complaints that the books glorified witchcraft, parents had to sign a consent form before the books could be read in classrooms. The board removed the restriction in September 2000.' },
  { cc: 'GB', institution: "St Mary's Island Church of England School, Chatham", region: 'England', action: 'banned', status: 'unclear', from: 2000, to: null, reasons: ['religious'], sources: [DESERET],
    text: 'The head teacher banned the books from the school, saying tales of wizards did not fit its church ethos.' },
  { cc: 'US', institution: "St. Joseph's School, Wakefield", region: 'Massachusetts', action: 'banned', status: 'unclear', from: 2007, to: null, reasons: ['religious'], sources: [FOX],
    text: 'The parish pastor had the books removed from the Catholic school’s library, saying witchcraft and sorcery were not appropriate themes for the school.' },
  { cc: 'US', institution: 'St. Edward School, Nashville', region: 'Tennessee', action: 'banned', status: 'unclear', from: 2019, to: null, reasons: ['religious'], sources: [NBC],
    text: 'The pastor removed the books from the Catholic school’s library, saying that reading their spells risked conjuring evil spirits. Students could still bring their own copies.' },
  { cc: 'AU', institution: 'Christian Outreach College, Nambour', region: 'Queensland', action: 'banned', status: 'unclear', from: 2001, to: null, reasons: ['religious'], sources: [SMH],
    text: 'It was reported in January 2001 that the school had banned the books from its library shelves, considering them dangerous to young minds.' },
  { cc: 'NZ', institution: 'Birkenhead Primary School, Auckland', region: 'Auckland', action: 'restricted', status: 'historical', from: 2000, to: 2000, reasons: ['religious'], sources: [NZH_BAN, NZH_LIFT],
    text: 'In July 2000 the school stopped teachers reading the books aloud after complaints about wizardry and magic; pupils could still read them themselves. The school lifted the ban in early August.' },
  { cc: 'AU', institution: 'Nunawading Adventist Primary School and College', region: 'Victoria', action: 'restricted', status: 'unclear', from: 2001, to: null, reasons: ['religious'], sources: [ADV],
    text: 'The books were not kept in the school library and primary pupils were not allowed to bring them to school.' },
  { cc: 'US', book: 'harry-potter-philosophers-stone', institution: 'Bridgeport Township Public Schools', region: 'Michigan', action: 'banned', status: 'unclear', from: 2000, to: null, reasons: ['religious'], sources: [ILA_99],
    text: 'Removed from the public school on the grounds that it promotes witchcraft.' },
]

const OLD_ZEELAND = 'In Zeeland, Michigan, the District Superintendent required parental permission for students in grades 5-8 to borrow them; the issue was dropped when the School Board refused to consider it in February 2000.'
const NEW_ZEELAND = 'In Zeeland, Michigan, the superintendent restricted the books in November 1999 and withdrew most of the restrictions in 2000. In Santa Fe, Texas, students needed parental permission to borrow them, and in Ontario the Durham school board briefly required consent forms for classroom reading in 2000. Schools in England, Australia and New Zealand also acted against them.'
const NEW_SOURCES = [
  { url: NCAC_Z[1], title: NCAC_Z[0], quote: 'withdrew most of the restrictions he had imposed' },
  { url: NCAC_SF[1], title: NCAC_SF[0], quote: 'Parental permission is now required to borrow the Potter books from school libraries.' },
  { url: CNN[1], title: CNN[0], quote: 'agreed to remove restrictions on the wildly popular Harry Potter series' },
  { url: DESERET[1], title: DESERET[0], quote: 'has been banished from one English school' },
  { url: NZH_BAN[1], title: NZH_BAN[0], quote: 'has banned its teachers from reading Harry Potter books aloud in class' },
  { url: SMH[1], title: SMH[0], quote: 'banned Harry Potter books from its library shelves' },
]

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const tally = () => q(`select b.slug, count(n.id)::int bans, count(distinct n.country_code)::int countries from books b join bans n on n.book_id = b.id
    where b.slug in ($1, 'harry-potter-philosophers-stone') group by 1 order by 1`, [SERIES])
  await q('begin')
  try {
    console.log('before', await tally())
    const [scope] = await q(`select id from scopes where slug = 'school'`)
    for (const b of BANS) {
      const [book] = await q(`select id from books where slug = $1`, [b.book ?? SERIES])
      if ((await q(`select 1 from bans where book_id = $1 and institution = $2`, [book.id, b.institution])).length) throw new Error(`already present: ${b.institution}`)
      const [ban] = await q(`insert into bans (book_id, country_code, scope_id, action_type, status, region, institution, year_started, year_ended, description)
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id`, [book.id, b.cc, scope.id, b.action, b.status, b.region, b.institution, b.from, b.to, b.text])
      for (const [name, url, type] of b.sources) {
        const [s] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at) values ($1,$2,$3,now())
          on conflict (source_url) do update set source_name = ban_sources.source_name returning id`, [name, url, type])
        await q(`insert into ban_source_links (ban_id, source_id) values ($1,$2)`, [ban.id, s.id])
      }
      for (const r of b.reasons) {
        const res = await q(`insert into ban_reason_links (ban_id, reason_id) select $1, id from reasons where slug = $2 returning reason_id`, [ban.id, r])
        if (res.length !== 1) throw new Error(`unknown reason ${r}`)
      }
    }

    const [series] = await q(`select censorship_context, censorship_context_sources from books where slug = $1 for update`, [SERIES])
    if (!series.censorship_context.includes(OLD_ZEELAND)) throw new Error('series history changed, not rewriting')
    const context = series.censorship_context.replace(OLD_ZEELAND, NEW_ZEELAND)
    const sources = [...series.censorship_context_sources.filter((s: { url: string }) => !s.url.includes('lib.usm.edu')), ...NEW_SOURCES]
    await q(`update books set censorship_context = $2, censorship_context_sources = $3, censorship_context_checked_at = now(),
      censorship_context_check_note = 'hand-sourced 2026-12-27: school restrictions 1999-2019 in five countries and one bookshop decision 2025' where slug = $1`,
      [SERIES, context, JSON.stringify(sources)])

    console.log('added', BANS.length, 'after', await tally())
    if (isApply()) writeFileSync('data/harry-potter-series-history-backup-2026-12-27.json', JSON.stringify(series, null, 1))
    await q(isApply() ? 'commit' : 'rollback')
  } catch (e) {
    await q('rollback')
    throw e
  }
  await pg.end()
  if (!isApply()) return console.log('dry run, nothing written (use --apply)')
  await bustPaths([`/books/${SERIES}`, '/books/harry-potter-philosophers-stone', '/authors/j-k-rowling'])
}
main().catch((e) => { console.error(e); process.exit(1) })
