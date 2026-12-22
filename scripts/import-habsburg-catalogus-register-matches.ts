/**
 * Habsburg register (at-1774) — register entries that are books we ALREADY carry get a real AT ban
 * (shared commit-lib) and register_entries.matched_book_id. No new books/authors.
 * Modelled on import-hungary-mek-register-matches.ts, but the pairs are NOT computed here: they are the
 * hand-checked list in data/at-catalogus-1774/matches-<date>.json.
 *
 *   npx tsx --env-file=.env.local scripts/import-habsburg-catalogus-register-matches.ts          # dry-run → matches-plan.md
 *   npx tsx --env-file=.env.local scripts/import-habsburg-catalogus-register-matches.ts --apply
 *
 * Ban: AT, government, banned, historical, reason "other" (the catalogue gives no reason), year NULL
 * (it gives no date either; never write 1774 as the ban year). Idempotent: a book that already has an AT
 * ban citing this catalogue is skipped. commitNewBanForBook cannot dedup on a NULL year by itself.
 * After --apply: refresh materialized views and bust the changed book pages.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { commitNewBanForBook } from '../src/lib/imports/review-commit'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { AT_LIST } from './import-habsburg-catalogus-register'
import { flagValue, isApply } from './lib/cli'

const APPLY = isApply()
const DATE = flagValue('date') ?? '2026-12-22'
const DIR = 'data/at-catalogus-1774'
const DESCRIPTION =
  'Listed as prohibited in the Catalogus librorum a Commissione Caes. Reg. Aulica prohibitorum (Vienna, 1774), the printed catalogue of the Habsburg court censorship commission. The catalogue gives no date and no reason for the individual prohibition.'

type Pair = { key: string; slug: string }

async function main() {
  const { accepted } = JSON.parse(readFileSync(`${DIR}/matches-${DATE}.json`, 'utf8')) as { accepted: Pair[] }
  const pg = newPgClient()
  await pg.connect()
  try {
    await pg.query('BEGIN READ ONLY')
    const entries = await pg.query<{ id: number; source_key: string; title: string; matched_book_id: string | null }>(
      `select id, source_key, title, matched_book_id from register_entries
        where list_id = (select id from register_lists where slug = $1) and source_key = any($2::text[])`,
      [AT_LIST.slug, accepted.map((p) => p.key)],
    )
    const books = await pg.query<{ id: string; slug: string; title: string; authors: string; bans: string; has_this: boolean }>(
      `select b.id, b.slug, b.title,
              coalesce((select string_agg(a.display_name, '; ') from book_authors ba join authors a on a.id = ba.author_id where ba.book_id = b.id), '') authors,
              coalesce((select string_agg(distinct x.country_code || coalesce(x.year_started::text, ''), ',') from bans x where x.book_id = b.id), '') bans,
              exists (select 1 from bans x join ban_source_links l on l.ban_id = x.id join ban_sources s on s.id = l.source_id
                       where x.book_id = b.id and x.country_code = $2 and s.source_url = $3) has_this
         from books b where b.slug = any($1::text[])`,
      [accepted.map((p) => p.slug), AT_LIST.country_code, AT_LIST.source_url],
    )
    const before = await pg.query(
      `select count(*)::int bans, count(distinct book_id)::int books from bans where country_code = $1`,
      [AT_LIST.country_code],
    )
    await pg.query('ROLLBACK')

    const byKey = new Map(entries.rows.map((e) => [e.source_key, e]))
    const bySlug = new Map(books.rows.map((b) => [b.slug, b]))
    const missing = accepted.filter((p) => !byKey.has(p.key) || !bySlug.has(p.slug))
    if (missing.length) throw new Error(`${missing.length} pairs no longer resolve: ${missing.map((p) => `${p.key} ${p.slug}`).join(', ')}`)

    const plan = new Map<string, Pair[]>()
    for (const p of accepted) plan.set(p.slug, [...(plan.get(p.slug) ?? []), p])
    const fresh = [...plan.keys()].filter((s) => !bySlug.get(s)!.has_this)

    const md = [
      `# Habsburg 1774 register → catalogue books (plan, ${DATE})`,
      '',
      `Entries to link: ${accepted.length} → ${plan.size} books. New AT bans: ${fresh.length}. AT bans before: ${before.rows[0].bans} on ${before.rows[0].books} books.`,
      '',
      ...[...plan].map(([slug, pairs]) => {
        const b = bySlug.get(slug)!
        return `- #${b.id} "${b.title}" — ${b.authors || 'no author'} [${b.bans}]\n${pairs.map((p) => `  - ${p.key}: ${byKey.get(p.key)!.title}`).join('\n')}`
      }),
    ]
    writeFileSync(`${DIR}/matches-plan.md`, md.join('\n') + '\n')
    console.log(md[2], `→ ${DIR}/matches-plan.md`)
    if (!APPLY) {
      console.log('dry-run: nothing written (pass --apply)')
      return
    }

    let created = 0
    for (const slug of fresh) {
      const r = await commitNewBanForBook(
        {
          book_id: Number(bySlug.get(slug)!.id),
          country_code: AT_LIST.country_code,
          scope_slug: 'government',
          action_type: 'banned',
          ban_status: 'historical',
          year: null,
          reason_slug: 'other',
          description_ban: DESCRIPTION,
          source_url: AT_LIST.source_url,
          source_name: AT_LIST.source_name,
          source_type: 'government',
        },
        pg,
      )
      if (r.created) created++
    }
    for (const [slug, pairs] of plan) {
      await pg.query(`update register_entries set matched_book_id = $1 where id = any($2::bigint[])`, [
        bySlug.get(slug)!.id,
        pairs.map((p) => byKey.get(p.key)!.id),
      ])
    }
    await pg.query(
      `update register_lists l set matched_count = (select count(*) from register_entries e where e.list_id = l.id and e.matched_book_id is not null), updated_at = now() where l.slug = $1`,
      [AT_LIST.slug],
    )
    const after = await pg.query(
      `select count(*)::int bans, count(distinct book_id)::int books from bans where country_code = $1`,
      [AT_LIST.country_code],
    )
    console.log(`created ${created} bans; after`, after.rows[0])
  } finally {
    await pg.end()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
