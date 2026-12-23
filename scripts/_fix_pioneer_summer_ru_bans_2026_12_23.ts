/**
 * One-off: correct the Russian ban texts and sources of "Summer in a Pioneer Tie" (#6243).
 * No Russian authority formally banned the book (Amnesty, May 2025). Dry-run unless --apply.
 */
import { adminClient } from '../src/lib/supabase'
import { isApply } from './lib/cli'

const BOOK = 6243
const BAN_2022 = 4759
const BAN_2025 = 62893
const OLD_SOURCE_2025 = 2178 // The Insider, April 2026: names the book only in a photo caption

const BOOK_FIELDS = {
  description_ban:
    'A same-sex romance set in a Soviet pioneer camp, by Elena Malisova and Katerina Silvanova. First published online, then printed by Popcorn Books in 2021, it became a bestseller. It disappeared from Russian bookshops after the 2022 "LGBT propaganda" law, and in 2025 Eksmo ordered remaining copies destroyed or returned. Belarus listed it as harmful to national interests in 2024.',
  inclusion_rationale:
    'Pulled from Russian bookshops after the 2022 "LGBT propaganda" law and ordered destroyed or returned in 2025; listed as harmful in Belarus in 2024.',
  censorship_context: null,
  censorship_context_status: null,
}

const BANS = [
  {
    id: BAN_2022,
    fields: {
      description:
        'After Russia widened its "LGBT propaganda" law in December 2022, booksellers pulled titles they considered risky. By February 2023 the novel was unavailable in Russian bookshops, including online.',
    },
    addSources: [
      { source_name: 'The Moscow Times', source_type: 'news', source_url: 'https://www.themoscowtimes.com/2023/03/15/books-removed-and-movies-banned-under-russias-lgbt-propaganda-law-a80444' },
    ],
  },
  {
    id: BAN_2025,
    fields: {
      action_type: 'restricted',
      description:
        'In May 2025, after police detained publishing staff, Eksmo told booksellers to destroy or return copies of some 50 titles, including this novel. It is among the books named in the criminal case against the publishers. It has not been officially banned or labelled extremist.',
    },
    addSources: [
      { source_name: 'Amnesty International', source_type: 'human_rights_report', source_url: 'https://www.amnesty.org/en/latest/news/2025/05/russia-book-publishers-arrested-in-anti-lgbti-campaign/' },
      { source_name: 'The Insider', source_type: 'news', source_url: 'https://theins.press/en/news/281360' },
    ],
  },
]

async function main() {
  const apply = isApply()
  const s = adminClient()
  const must = <T>(r: { data: T; error: { message: string } | null }): T => {
    if (r.error) throw new Error(r.error.message)
    return r.data
  }
  const snapshot = async () => ({
    book: must(await s.from('books').select('description_ban, inclusion_rationale, censorship_context, censorship_context_status').eq('id', BOOK).single()),
    bans: must(await s.from('bans').select('id, book_id, country_code, year_started, action_type, description, ban_source_links(source_id, ban_sources(source_url))').in('id', [BAN_2022, BAN_2025]).order('id')),
  })

  const before = await snapshot()
  console.log('BEFORE', JSON.stringify(before, null, 1))
  if (before.bans?.length !== 2 || before.bans.some((b) => b.book_id !== BOOK)) throw new Error('unexpected ban rows — aborting')
  if (!apply) {
    console.log('PLANNED', JSON.stringify({ book: BOOK_FIELDS, bans: BANS, unlink: { ban: BAN_2025, source: OLD_SOURCE_2025 } }, null, 1))
    return
  }

  for (const ban of BANS) {
    for (const src of ban.addSources) {
      const found = must(await s.from('ban_sources').select('id').eq('source_url', src.source_url).limit(1))
      const id = found?.[0]?.id ?? must(await s.from('ban_sources').insert({ ...src, accessed_at: '2026-12-23' }).select('id').single())!.id
      must(await s.from('ban_source_links').upsert({ ban_id: ban.id, source_id: id }, { onConflict: 'ban_id,source_id', ignoreDuplicates: true }))
    }
    must(await s.from('bans').update(ban.fields).eq('id', ban.id))
  }
  must(await s.from('ban_source_links').delete().eq('ban_id', BAN_2025).eq('source_id', OLD_SOURCE_2025))
  must(await s.from('books').update(BOOK_FIELDS).eq('id', BOOK))
  console.log('AFTER', JSON.stringify(await snapshot(), null, 1))
}
main().catch((e) => { console.error(e); process.exit(1) })
