// One-off (2026-12-26): source-checked corrections for doubtful records and stand-in ban years.
// Runs the whole change in one transaction and rolls it back unless --apply is given.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

type Case = { ban_id: number; op: 'delete' | 'source_needed' | 'update' | 'keep'; fields?: Record<string, unknown>; sources?: { name: string; url: string }[] }
type Years = { group: string; op: 'fix_description' | 'set_year' | 'null_year' | 'keep'; ids: number[]; new_text_rule: string | null }

const FIELDS = ['year_started', 'year_ended', 'action_type', 'status', 'confidence', 'description', 'scope_id']
const OLD_MY = 'Banned in Malaysia by the Ministry of Home Affairs (KDN) under the Printing Presses and Publications Act.'
const NEW_MY = 'Listed in the Malaysian Home Ministry (KDN) register of prohibition orders.'

async function main() {
  const cases: Case[] = JSON.parse(readFileSync('data/doubtful-records-proposals-2026-12-26.json', 'utf8'))
  const years: Years[] = JSON.parse(readFileSync('data/standin-years-proposals-2026-12-26.json', 'utf8'))
  const pg = newPgClient(); await pg.connect()
  const q = async (sql: string, p: unknown[] = []) => (await pg.query(sql, p)).rows
  const count = async (sql: string, p: unknown[] = []) => (await pg.query(sql, p)).rowCount ?? 0

  const allIds = [...cases.map((c) => c.ban_id), ...years.filter((g) => g.op !== 'keep').flatMap((g) => g.ids)]
  const bans = await q('select * from bans where id=any($1)', [allIds])
  const byId = new Map(bans.map((b) => [Number(b.id), b]))
  const bookIds = [...new Set(bans.map((b) => b.book_id))]
  const backup = {
    bans,
    books: await q('select id, slug, description_ban, description_ban_status, censorship_context, censorship_context_status from books where id=any($1)', [bookIds]),
    links: await q('select * from ban_source_links where ban_id=any($1)', [allIds]),
    reasons: await q('select * from ban_reason_links where ban_id=any($1)', [cases.filter((c) => c.op === 'delete').map((c) => c.ban_id)]),
  }
  const n = { missing: allIds.filter((i) => !byId.has(i)), deleted: 0, skippedOnlyBan: [] as number[], sourceNeeded: 0, updated: 0, yearSet: 0, yearNulled: 0, myText: 0, mergedAway: [] as string[], banTexts: 0, contexts: 0 }
  const staleBooks = new Set<string>() // book texts built on a claim that goes away

  await q('begin')
  for (const c of cases) {
    const ban = byId.get(c.ban_id)
    if (!ban || c.op === 'keep') continue
    staleBooks.add(String(ban.book_id))
    if (c.op === 'delete') {
      const [{ others }] = await q('select count(*)::int others from bans where book_id=$1 and id<>$2', [ban.book_id, ban.id])
      if (!others) { n.skippedOnlyBan.push(c.ban_id); continue }
      if (c.ban_id === 67) await q('insert into ban_source_links (ban_id, source_id, locator) select 29099, source_id, locator from ban_source_links where ban_id=67 on conflict do nothing')
      n.deleted += await count('delete from bans where id=$1', [ban.id])
      continue
    }
    const fields = Object.entries(c.fields ?? {}).filter(([k]) => FIELDS.includes(k))
    await q('savepoint s')
    try {
      await q(`update bans set ${fields.map(([k], i) => `${k}=$${i + 2}`).join(', ')} where id=$1`, [ban.id, ...fields.map(([, v]) => v)])
      if (c.op === 'source_needed') n.sourceNeeded++; else n.updated++
    } catch (e) { await q('rollback to savepoint s'); n.mergedAway.push(`${c.ban_id}: ${(e as Error).message}`) }
    if (c.op === 'update') for (const s of c.sources ?? []) {
      const [src] = await q(`insert into ban_sources (source_name, source_url, source_type, accessed_at, verification_status) values ($1,$2,$3,now(),'unverified') on conflict (source_url) do update set source_url=excluded.source_url returning id`, [s.name, s.url, s.url.includes('wikipedia.org') ? 'wikipedia' : 'web'])
      await q('insert into ban_source_links (ban_id, source_id) values ($1,$2) on conflict do nothing', [ban.id, src.id])
    }
  }

  for (const g of years) {
    if (g.op === 'keep') continue
    if (g.op === 'fix_description') {
      n.myText += await count('update bans set description=replace(description,$2,$3) where id=any($1) and description like $4', [g.ids, OLD_MY, NEW_MY, `%${OLD_MY}%`])
      for (const id of g.ids) if (byId.get(id)) staleBooks.add(String(byId.get(id)!.book_id))
      continue
    }
    for (const id of g.ids) {
      const ban = byId.get(id)
      if (!ban) continue
      staleBooks.add(String(ban.book_id))
      const year = g.op === 'set_year' ? Number(g.new_text_rule!.match(/year_started=(\d{4})/)![1]) : null
      const decree = g.op === 'set_year' ? g.new_text_rule!.match(/append '([^']+)'/)![1] : null
      let text: string | null = ban.description
      if (decree) text = `${text ?? ''} ${decree}`.trim()
      else if (g.group === 'AR_cordoba_1976_standin') text = `${text ?? ''} The catalogue gives no date for the ban.`.trim()
      else if (g.group === 'AR_cordoba_publication_year_standin' && text) text = text.replace(/The catalogue gives no date[\s\S]*$/, 'The catalogue gives no date for the ban.')
      else if (g.group === 'MW_placeholder_1968' && text) text = text.replace(/; 1968 \([^)]*\) used as a placeholder\./, '.')
      else if (g.group === 'SY_proxy' && text) text = text.replace(' (proxy)', '')
      // Two rows of one book can become identical once the year goes (unique per book/country/year/scope).
      await q('savepoint s')
      try {
        await q('update bans set year_started=$2, description=$3 where id=$1', [id, year, text])
        if (year) n.yearSet++; else n.yearNulled++
      } catch (e) { await q('rollback to savepoint s'); n.mergedAway.push(`${id}: ${(e as Error).message}`) }
    }
  }

  // Book texts that repeat a removed claim are cleared (the table states the facts). A book with bans
  // elsewhere loses a text only if it names this country too; verified texts stay.
  const names = new Map((await q('select code, name_en from countries')).map((r) => [r.code, r.name_en]))
  const claims = [
    ...cases.filter((c) => c.op !== 'keep').map((c) => byId.get(c.ban_id)).filter(Boolean).map((ban) => ({ ban: ban!, re: ban!.year_started ? String(ban!.year_started) : 'banned' })),
    ...years.filter((g) => g.op !== 'keep').flatMap((g) => g.ids.map((id) => byId.get(id)).filter(Boolean).map((ban) => ({ ban: ban!, re: g.op === 'fix_description' ? 'Printing Presses|1984' : String(ban!.year_started) }))),
  ]
  const cleared = new Set<string>(), clearedContext = new Set<string>()
  for (const { ban, re } of claims) {
    const [{ others }] = await q('select count(*)::int others from bans where book_id=$1 and country_code<>$2', [ban.book_id, ban.country_code])
    const country = others ? String(names.get(ban.country_code)) : ''
    for (const [col, set] of [['description_ban', cleared], ['censorship_context', clearedContext]] as const) {
      const done = await count(`update books set ${col}=null where id=$1 and ${col} ~ $2 and strpos(${col}, $3) >= 0 and ${col}_status is distinct from 'source_verified'`, [ban.book_id, re, country])
      if (done) set.add(String(ban.book_id))
    }
  }
  n.banTexts = cleared.size
  n.contexts = clearedContext.size
  const ids = [...staleBooks]
  const verified = await q(`select slug from books where id=any($1) and (description_ban_status='source_verified' or censorship_context_status='source_verified')`, [ids])

  console.log({ ...n, mergedAway: n.mergedAway.length, verifiedTextsLeft: verified.length })
  console.log(n.mergedAway.slice(0, 8))
  console.log('verified texts to read by hand:', verified.map((r) => r.slug).slice(0, 30).join(', '))
  console.table(await q(`select b.id, b.country_code c, bk.title, b.year_started y, b.action_type a, b.status s, left(b.description,90) d from bans b join books bk on bk.id=b.book_id where b.id in (29099,13134,875,29286,27391,27467,23266) order by b.id`))

  if (isApply()) {
    writeFileSync('data/doubtful-records-backup-2026-12-26.json', JSON.stringify(backup))
    await q('commit'); console.log('applied')
  } else { await q('rollback'); console.log('dry-run: rolled back, nothing changed') }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
