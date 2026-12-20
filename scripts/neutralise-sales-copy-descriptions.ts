#!/usr/bin/env tsx
/**
 * Turns publisher sales copy stored as `books.description_book` into a plain
 * description of the book.
 *
 * Why: descriptions-v2 stores a single Open Library / Google Books blurb
 * literally. Many of those are jacket or retailer copy ("From the #1 New York
 * Times bestselling author…", review quotes, "perfect for fans of…"). On a
 * reference site that reads as an advert, and it is somebody else's wording.
 *
 * How: rows whose blurb shows a sales tell go to OPENAI_FAST (temperature 0),
 * which first judges whether the text really is sales copy and, if so, rewrites
 * it from the blurb alone. The blurb is the only source, so this is a rewrite
 * of supplied text, not generation from model knowledge. Code then checks the
 * result: no sales tell left, every number and every capitalised name already
 * present in the blurb (or the title/author), sane length. What passes goes to
 * OPENAI_STRONG, which lists every statement the blurb does not support; one
 * such statement is enough to drop the rewrite. Anything that fails is left
 * untouched and listed in the report. Non-English blurbs are left alone.
 *
 * A neutral library summary wrapped as "…"--Provided by publisher. is not
 * rewritten: only the quotes and the attribution are removed, in code, and
 * the source stamp stays.
 *
 * Two steps, so that what was reviewed is what gets written:
 *   1. without --apply: calls the model, writes a resumable JSONL checkpoint
 *      (old + new text; it doubles as the backup) and a review report in data/.
 *   2. with --apply: writes the accepted rows from that checkpoint, guarded on
 *      the old text still being in place, then busts the changed pages.
 * Accepted rows become description_source_type='llm_grounded_single' (label on
 * the page: "cited source, AI-summarised"), ai_drafted=true; the source URL stays.
 *
 * Never touches manual, Wikipedia or llm_* descriptions.
 *
 *   pnpm tsx --env-file=.env.local scripts/neutralise-sales-copy-descriptions.ts --tag=2026-12-20 [--limit=60] [--slugs=a,b] [--concurrency=6]
 *   pnpm tsx --env-file=.env.local scripts/neutralise-sales-copy-descriptions.ts --tag=2026-12-20 --apply
 */
import fs from 'node:fs'
import OpenAI from 'openai'
import { OPENAI_COST_PER_TOKEN, OPENAI_FAST, OPENAI_NO_REASONING, OPENAI_STRONG } from '../src/lib/llm-models'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustChangedPages } from './lib/revalidate'

const arg = (name: string) => process.argv.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null
const APPLY = isApply()
const TAG = arg('tag') ?? new Date().toISOString().slice(0, 10)
const LIMIT = arg('limit') ? Number(arg('limit')) : null
const SLUGS = arg('slugs')?.split(',').map(s => s.trim()).filter(Boolean) ?? null
const CONCURRENCY = arg('concurrency') ? Number(arg('concurrency')) : 6
const CHECKPOINT = `data/sales-copy-neutralise-${TAG}.jsonl`
const REPORT = `data/sales-copy-neutralise-${TAG}.md`
const SOURCE_TYPES = ['openlibrary', 'google_books']

// Sales tells. A blurb needs at least one to be sent to the model at all, and a
// rewrite that still shows one is rejected.
export const SALES_TELLS: Record<string, RegExp> = {
  bestselling: /best[- ]?sell(ing|er)/i,
  press_lists: /New York Times|USA Today|#1 /i,
  from_author: /^\W*from (the |#1 |new york|two |one of |debut |bestselling |award|acclaimed|critically)/i,
  awards: /award[- ]winning|prize[- ]winning|winner of the|finalist/i,
  acclaimed: /critically acclaimed|acclaimed author|beloved author|internationally acclaimed/i,
  hype: /must[- ]read|unputdownable|page[- ]turner|tour de force|unforgettable|riveting|gripping|heart-?pounding|breathtaking|stunning debut|laugh-out-loud|spellbinding|pulse-pounding/i,
  fans_of: /perfect for (fans|readers)|for fans of|fans of .{3,40} will/i,
  screen: /now a (major|netflix|hulu|hit)|major motion picture|soon to be a|netflix (series|original)/i,
  review_quote: /(—|--|-)\s?(Kirkus|Publishers Weekly|Booklist|School Library Journal|The New York Times|Entertainment Weekly|People|Bustle|BuzzFeed)|starred review|\((Kirkus|Booklist|Publishers Weekly|School Library Journal)[^)]*\)/i,
  call_to_action: /don.t miss|pick up your copy|buy now|order (your copy|now)|get your copy|read more\s*$|click here|available now/i,
  header: /^\W*(from the (flap|publisher|back cover|inside flap|jacket)|publisher.s (description|summary|note)|book description|product description|synopsis:|\(source:|description:|about the book)/i,
  footer: /(--|—)\s?(provided by publisher|publisher.?s? (description|website|marketing)|amazon\.com|back cover|jacket|goodreads|from publisher)|\(source:|source: |goodreads\.com|amazon\.com/i,
  edition_pitch: /this (edition|ebook|collector.s edition|special edition) (includes|features|contains)|includes (a |an )?(bonus|exclusive|reading group|discussion guide|excerpt|teaser|sneak peek)|copies sold|million copies/i,
}
export const salesTells = (text: string): string[] => Object.entries(SALES_TELLS).filter(([, re]) => re.test(text)).map(([k]) => k)

const SYSTEM = `You edit book descriptions for a reference website about banned and censored books.

You get a book (title, author, year) and its current DESCRIPTION, which was copied from a publisher, jacket or retailer blurb.

Step 0 — english: is the DESCRIPTION written in English? If not, return {"english": false, "sales_copy": false, "description": null} and stop.

Step 1 — sales_copy: does the DESCRIPTION contain sales language? That means: praise or superlatives about the book or its author ("bestselling", "unforgettable", "beloved"), review quotes, bragging about awards, lists or sales figures, marketing comparisons ("perfect for fans of"), film or TV adaptation hype, pitches for this edition or format, calls to action, attribution lines ("From the publisher"), teaser questions or direct address of the reader. A plain statement of what the book contains is not sales copy, even if it mentions an award once as a fact. An encyclopedia-style text ("X is a 1989 novel by Y …") that reports publication history, sales or prizes as facts is not sales copy either.

Step 2 — only if sales_copy is true: rewrite the DESCRIPTION as a neutral description of the book.
- Use ONLY information that is in the DESCRIPTION. Never add anything from your own knowledge: no plot points, names, dates, places or themes that the DESCRIPTION does not state.
- Keep the concrete content: who and what the book is about, where and when it is set, the premise, the form (novel, memoir, picture book, anthology, guide), the subjects it covers, its place in a series, the intended age group if stated.
- Leave out: praise, bestseller and award claims, review quotes and who gave them, the author's other books when named only to sell this one, sales figures, adaptation news, edition extras, calls to action, rhetorical questions.
- Plain English, present tense, third person, 2 to 5 sentences. Aim for 250-650 characters; go shorter rather than pad when the DESCRIPTION holds little, and never longer than the DESCRIPTION.
- Do not address the reader. No markdown, no quotation marks around the whole text, no lead-in such as "This book".
- If the DESCRIPTION says nothing about what the book contains, return description null.

Return ONLY a JSON object: {"english": true|false, "sales_copy": true|false, "description": "..." | null}`

const CHECK_SYSTEM = `You check a rewritten book description against its only source.

You get SOURCE (a publisher blurb) and REWRITE (a shorter, neutral description made from it). List every statement in REWRITE that SOURCE does not state or plainly imply: a new fact, name, relationship, place, date, outcome, motive or genre label. Leaving things out is fine. Rephrasing is fine. Turning a blurb's teaser question into a neutral statement of the same situation is fine. Be strict about anything added.

Return ONLY a JSON object: {"unsupported": ["the statement as it appears in REWRITE", ...]} — an empty list when everything is supported.`

// "…"--Provided by publisher.  →  …   (only when the quoted text has no inner quotes)
const WRAPPER = /^\s*["“]([^"“”]{60,})["”]\s*(?:--|—|–)\s*(?:Provided by (?:the )?publisher|Publisher(?:'s|’s)? (?:description|website|marketing|summary)|From (?:the )?publisher|Amazon\.com|Back cover|Jacket(?: flap)?|Dust jacket|Goodreads|Page 4 of cover|Cover)\.?\s*$/i
export const unwrap = (text: string): string | null => text.match(WRAPPER)?.[1].trim() ?? null

type Row = { id: number; slug: string; title: string; year: number | null; authors: string; old: string; type: string }
type Result = Row & { tells: string[]; verdict: 'rewritten' | 'unwrapped' | 'not_sales_copy' | 'not_english' | 'no_content' | 'rejected' | 'error'; next: string | null; why: string | null; novelty: number | null; cost: number }

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** Deterministic acceptance checks. Returns null when the rewrite may be stored. */
export function rejectReason(old: string, next: string, title: string, authors: string, year: number | null): string | null {
  if (next.length < 80) return `too short (${next.length})`
  if (next.length > 900) return `too long (${next.length})`
  if (next.length > old.length) return `longer than the source (${next.length} > ${old.length})`
  if (next.length < 150 && next.length < old.length * 0.25) return `too short for its source (${next.length} of ${old.length})`
  if (/[*_#]{2}|^\W*["“]/.test(next)) return 'markup or wrapping quote'
  const left = salesTells(next)
  if (left.length) return `sales tell left: ${left.join(', ')}`
  if (/\b(you|your|you'll|you're)\b/i.test(next) && !/\b(you|your)\b/i.test(title)) return 'addresses the reader'
  const hay = fold(`${old} ${title} ${authors}`)
  for (const n of next.match(/\d+/g) ?? []) {
    if (!hay.includes(n) && n !== String(year ?? '')) return `number not in source: ${n}`
  }
  for (const sentence of next.split(/(?<=[.!?])\s+/)) {
    const words = sentence.match(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’]*/g) ?? []
    for (const w of words.slice(1)) {
      if (!/^[A-ZÀ-Þ]/.test(w) || w === 'I') continue
      const bare = fold(w.replace(/['’]s?$/, ''))
      if (!hay.includes(bare) && !hay.includes(bare.replace(/e?s$/, ''))) return `name not in source: ${w}`
    }
  }
  return null
}

/** Share of longer words in the rewrite that the source does not contain: a rough drift signal for the report. */
function novelty(old: string, next: string): number {
  const hay = fold(old)
  const words = (fold(next).match(/[a-z]{6,}/g) ?? [])
  if (words.length === 0) return 0
  return words.filter(w => !hay.includes(w.slice(0, Math.max(5, w.length - 3)))).length / words.length
}

const COST = OPENAI_COST_PER_TOKEN[OPENAI_FAST] ?? { input: 0, output: 0 }
const CHECK_COST = OPENAI_COST_PER_TOKEN[OPENAI_STRONG] ?? { input: 0, output: 0 }

async function rewrite(openai: OpenAI, r: Row): Promise<Result> {
  const base = { ...r, tells: salesTells(r.old), next: null, why: null, novelty: null, cost: 0 }
  try {
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: `BOOK\nTitle: ${r.title}\nAuthor: ${r.authors || '(unknown)'}\nYear: ${r.year ?? '(unknown)'}\n\nDESCRIPTION\n${r.old.slice(0, 5000)}` },
    ]
    let cost = 0
    let next = ''
    let why: string | null = null
    // One retry: a rewrite the checks turn down goes back to the writer with the reason.
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await openai.chat.completions.create({
        ...OPENAI_NO_REASONING,
        model: OPENAI_FAST,
        max_completion_tokens: 450,
        temperature: 0,
        response_format: { type: 'json_object' },
        messages,
      })
      cost += (res.usage?.prompt_tokens ?? 0) * COST.input + (res.usage?.completion_tokens ?? 0) * COST.output
      const raw = res.choices[0]?.message?.content ?? '{}'
      const parsed = JSON.parse(raw) as { english?: unknown; sales_copy?: unknown; description?: unknown }
      if (attempt === 0) {
        if (parsed.english === false) return { ...base, verdict: 'not_english', cost }
        if (parsed.sales_copy !== true) {
          const inner = unwrap(r.old)
          return inner && salesTells(inner).length === 0 ? { ...base, verdict: 'unwrapped', next: inner, cost } : { ...base, verdict: 'not_sales_copy', cost }
        }
      }
      next = typeof parsed.description === 'string' ? parsed.description.replace(/\s+/g, ' ').trim() : ''
      if (!next) return { ...base, verdict: 'no_content', cost }
      why = rejectReason(r.old, next, r.title, r.authors, r.year)
      if (!why) {
        const check = await openai.chat.completions.create({
          ...OPENAI_NO_REASONING,
          model: OPENAI_STRONG,
          max_completion_tokens: 400,
          temperature: 0,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: CHECK_SYSTEM },
            { role: 'user', content: `SOURCE\n${r.old.slice(0, 5000)}\n\nREWRITE\n${next}` },
          ],
        })
        cost += (check.usage?.prompt_tokens ?? 0) * CHECK_COST.input + (check.usage?.completion_tokens ?? 0) * CHECK_COST.output
        const unsupported = (JSON.parse(check.choices[0]?.message?.content ?? '{}') as { unsupported?: unknown }).unsupported
        if (!Array.isArray(unsupported)) why = 'unsupported: checker gave no list'
        else if (unsupported.length) why = `unsupported: ${unsupported.map(String).join(' | ').slice(0, 300)}`
      }
      if (!why || /^too short|^longer than/.test(why)) break
      messages.push(
        { role: 'assistant', content: raw },
        { role: 'user', content: `That rewrite was turned down: ${why}. Write it again. Stay closer to what the DESCRIPTION literally says, and leave out every name, number, relationship or detail it does not state. Same JSON format.` },
      )
    }
    return { ...base, verdict: why ? 'rejected' : 'rewritten', next, why, novelty: novelty(r.old, next), cost }
  } catch (e) {
    return { ...base, verdict: 'error', why: e instanceof Error ? e.message.slice(0, 200) : String(e) }
  }
}

function readCheckpoint(): Map<number, Result> {
  const out = new Map<number, Result>()
  if (!fs.existsSync(CHECKPOINT)) return out
  for (const line of fs.readFileSync(CHECKPOINT, 'utf8').split('\n')) {
    if (!line.trim()) continue
    const r = JSON.parse(line) as Result
    if (r.verdict !== 'error') out.set(r.id, r) // errors are retried on the next run
  }
  return out
}

function writeReport(results: Result[]) {
  const by = (v: Result['verdict']) => results.filter(r => r.verdict === v)
  const rewritten = by('rewritten'), rejected = by('rejected')
  const reasons = new Map<string, number>()
  for (const r of rejected) { const k = (r.why ?? '').replace(/:.*$/, ''); reasons.set(k, (reasons.get(k) ?? 0) + 1) }
  const cut = (s: string, n = 1400) => (s.length > n ? `${s.slice(0, n)} …` : s).replace(/\s+/g, ' ')
  const lines = [
    `# Sales-copy descriptions — ${TAG}`, '',
    `Checked: ${results.length} · rewritten: ${rewritten.length} · wrapper removed: ${by('unwrapped').length} · judged not sales copy: ${by('not_sales_copy').length} · not English: ${by('not_english').length} · no content: ${by('no_content').length} · rejected by the checks: ${rejected.length} · errors: ${by('error').length}`, '',
    `Rejections: ${[...reasons].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' · ') || 'none'}`, '',
    '## Rewritten (every 25th, plus the ten with the most new wording)', '',
  ]
  const drift = [...rewritten].sort((a, b) => (b.novelty ?? 0) - (a.novelty ?? 0)).slice(0, 10)
  const shown = [...new Set([...rewritten.filter((_, i) => i % 25 === 0), ...drift])]
  for (const r of shown) lines.push(`### #${r.id} ${r.title} — ${r.authors} (${r.type}, new wording ${Math.round((r.novelty ?? 0) * 100)}%)`, '', `**Was** (${r.old.length}): ${cut(r.old)}`, '', `**Now** (${r.next?.length}): ${r.next}`, '')
  lines.push('## Rejected by the checks (left unchanged)', '')
  for (const r of rejected.slice(0, 60)) lines.push(`- #${r.id} ${r.slug}: ${r.why} — ${cut(r.next ?? '', 260)}`)
  fs.writeFileSync(REPORT, `${lines.join('\n')}\n`)
}

async function main() {
  const pg = newPgClient(); await pg.connect()
  try {
    const all = (await pg.query(
      `select b.id::int, b.slug, b.title, b.first_published_year as year, b.description_book as old, b.description_source_type as type,
              coalesce((select string_agg(a.display_name, '; ' order by ba.author_id) from book_authors ba join authors a on a.id = ba.author_id where ba.book_id = b.id), '') as authors
         from books b where b.description_book is not null and b.description_source_type = any($1) order by b.id`, [SOURCE_TYPES],
    )).rows as Row[]
    let candidates = all.filter(r => salesTells(r.old).length > 0)
    console.log(`  ${all.length} Open Library / Google Books descriptions · ${candidates.length} with a sales tell`)
    if (SLUGS) candidates = candidates.filter(r => SLUGS.includes(r.slug))
    const done = readCheckpoint()

    if (!APPLY) {
      // Spread a limited run over the whole id range instead of taking the oldest rows.
      let todo = candidates.filter(r => !done.has(r.id))
      if (LIMIT && todo.length > LIMIT) { const step = todo.length / LIMIT; todo = Array.from({ length: LIMIT }, (_, i) => todo[Math.floor(i * step)]) }
      console.log(`  already in checkpoint: ${done.size} · to rewrite now: ${todo.length} (${OPENAI_FAST} writes, ${OPENAI_STRONG} checks, concurrency ${CONCURRENCY})`)
      if (todo.length) {
        if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY not set')
        const openai = new OpenAI()
        const out = fs.createWriteStream(CHECKPOINT, { flags: 'a' })
        let i = 0, n = 0, cost = 0
        await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
          while (i < todo.length) {
            const r = await rewrite(openai, todo[i++])
            out.write(`${JSON.stringify(r)}\n`)
            if (r.verdict !== 'error') done.set(r.id, r)
            cost += r.cost
            if (++n % 100 === 0) console.log(`    ${n}/${todo.length} · $${cost.toFixed(3)}`)
          }
        }))
        await new Promise(res => out.end(res))
        console.log(`  model cost this run: $${cost.toFixed(3)}`)
      }
      const results = [...done.values()]
      writeReport(results)
      const count = (v: Result['verdict']) => results.filter(r => r.verdict === v).length
      console.log(`  checkpoint ${CHECKPOINT}: rewritten ${count('rewritten')} · wrapper removed ${count('unwrapped')} · not sales copy ${count('not_sales_copy')} · not English ${count('not_english')} · no content ${count('no_content')} · rejected ${count('rejected')}`)
      console.log(`  report → ${REPORT}\n  dry-run — nothing written. Review the report, then re-run with --apply.`)
      return
    }

    // ── apply: only what the checkpoint holds, only where the old text is still in place ──
    const current = new Map(all.map(r => [r.id, r.old]))
    const accepted = [...done.values()].filter(r => (r.verdict === 'rewritten' || r.verdict === 'unwrapped') && r.next && (!SLUGS || SLUGS.includes(r.slug)))
    const stale = accepted.filter(r => current.get(r.id) !== r.old)
    const write = accepted.filter(r => current.get(r.id) === r.old)
    console.log(`  accepted in checkpoint: ${accepted.length} · already applied or text changed since (skipped): ${stale.length} · to write: ${write.length}`)
    if (write.length === 0) return
    await pg.query('BEGIN')
    try {
      let n = 0
      // Rewrites change the provenance stamp; a removed wrapper leaves the literal source text and its stamp.
      for (const [verdict, stamp] of [['rewritten', `, description_source_type = 'llm_grounded_single', ai_drafted = true`], ['unwrapped', '']] as const) {
        const rows = write.filter(r => r.verdict === verdict)
        for (let i = 0; i < rows.length; i += 500) {
          const chunk = rows.slice(i, i + 500)
          const res = await pg.query(
            `update books b set description_book = v.next${stamp}
               from unnest($1::bigint[], $2::text[], $3::text[]) as v(id, old, next)
              where b.id = v.id and b.description_book = v.old and b.description_source_type = any($4)`,
            [chunk.map(r => r.id), chunk.map(r => r.old), chunk.map(r => r.next), SOURCE_TYPES],
          )
          n += res.rowCount ?? 0
        }
        console.log(`  · ${verdict}: ${rows.length}`)
      }
      if (n !== write.length) throw new Error(`expected ${write.length} rows, updated ${n}`)
      await pg.query('COMMIT')
      console.log(`  ✓ ${n} descriptions updated`)
    } catch (e) { await pg.query('ROLLBACK'); throw e }
    await bustChangedPages({ bookSlugs: write.map(r => r.slug), authorSlugs: [] })
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
