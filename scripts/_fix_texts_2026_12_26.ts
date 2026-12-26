// Verdicts in data/text-check-2026-12-26.json: clear blurbs about another subject
// or another work (non-English blurbs of the right work stay), and correct the
// old book texts sentence by sentence. Every sentence must match exactly once.
// Dry run unless --apply.
import { readFileSync, writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

type Old = { id: string; field: string; old_sentence_exact: string; new_sentence_or_empty: string }

async function main() {
  const res: { blurbs: { id: string | number; verdict: string }[]; oldtexts: Old[] } = JSON.parse(readFileSync('data/text-check-2026-12-26.json', 'utf8'))
  const pg = newPgClient(); await pg.connect()
  await pg.query('begin')
  try {
    const wrong = res.blurbs.filter((b) => b.verdict === 'wrong_subject' || b.verdict === 'wrong_work').map((b) => b.id)
    const books = (await pg.query('select id, description_book, description_source_type, description_source_url, data_quality_status, censorship_context, original_language from books where id=any($1::bigint[])', [[...wrong, ...res.oldtexts.map((o) => o.id)]])).rows
    const bans = (await pg.query('select id, status, description from bans where book_id=any($1::bigint[])', [res.oldtexts.map((o) => o.id)])).rows
    const c = await pg.query(`update books set description_book=null, description_source_type=null, description_source_url=null, data_quality_status='flagged' where id=any($1::bigint[]) and description_book is not null`, [wrong])
    if (c.rowCount !== wrong.length) throw new Error(`blurbs ${c.rowCount}/${wrong.length}`)
    const one = async (label: string, sql: string, args: unknown[]) => {
      const r = await pg.query(sql, args)
      if (r.rowCount !== 1) throw new Error(`${label}: ${r.rowCount} rows`)
      console.log('  ✓', label)
    }
    for (const o of res.oldtexts) {
      const [kind, banId] = o.field.split(':')
      const args = [o.old_sentence_exact, o.new_sentence_or_empty]
      const label = `book ${o.id} ${o.field}`
      if (kind === 'ban.status') await one(label, 'update bans set status=$2 where id=$3 and status=$1', [...args, banId])
      else if (kind === 'ban_note') await one(label, 'update bans set description=replace(description,$1,$2) where id=$3 and position($1 in description)>0', [...args, banId])
      else if (kind === 'description_book' || kind === 'censorship_context') await one(label, `update books set ${kind}=replace(${kind},$1,$2) where id=$3 and position($1 in ${kind})>0`, [...args, o.id])
      else throw new Error(`unknown field ${o.field}`)
    }
    await one('Rangila Rasul: Urdu', `update books set original_language='ur' where slug='rangila-rasul' and original_language=$1`, ['hi'])
    console.log({ blurbsCleared: wrong.length, textFixes: res.oldtexts.length })
    if (isApply()) {
      writeFileSync('data/text-check-backup-2026-12-26.json', JSON.stringify({ books, bans }))
      await pg.query('commit'); console.log('applied')
    } else { await pg.query('rollback'); console.log('rolled back') }
  } catch (e) { await pg.query('rollback'); throw e } finally { await pg.end() }
}
main().catch((e) => { console.error(e); process.exit(1) })
