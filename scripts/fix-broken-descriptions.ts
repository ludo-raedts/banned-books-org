/**
 * Mechanical repair of broken characters and markup in books.description_book (no AI).
 * Dry-run default: writes data/broken-descriptions-preview.md and changes nothing.
 *   pnpm tsx --env-file=.env.local scripts/fix-broken-descriptions.ts [--apply]
 */
import { writeFileSync } from 'node:fs'
import { adminClient } from '../src/lib/supabase'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const CP1252: Record<number, string> = { 0x80: '€', 0x85: '…', 0x8c: 'Œ', 0x91: '‘', 0x92: '’', 0x93: '“', 0x94: '”', 0x95: '•', 0x96: '–', 0x97: '—', 0x99: '™', 0x9c: 'œ' }
const ENTITIES: Record<string, string> = { amp: '&', quot: '"', nbsp: ' ', rsquo: '’', '#39': "'", '#8217': '’' }
const BROKEN = /\b[A-Za-z]{2,} (?:s|ll|re|ve) (?=[a-z])|\b[A-Za-z]*n t (?=[a-z])|[\u0080-\u009f]|\uFFFD|[a-z]\?s |&(?:amp|quot|#\d+|nbsp|rsquo);|<\/?(?:br|p|i|b|em|strong)\b|\]\(http|\*\*|\[\d\]:\s*http/

const isEnglish = (t: string) => (t.match(/\b(the|and|with|her|his)\b/gi)?.length ?? 0) >= 2

function repair(input: string): string {
  let t = input.replace(/\r\n/g, '\n')
  // Open Library appends link lists after a rule or a "[source]" marker.
  t = t.replace(/\n-{4,}[\s\S]*$/, '')
  t = t.replace(/\(\[?source\]?(?:\[\d+\]|\([^)]*\))\)/gi, '').replace(/^\s*\[\d+\]:\s*\S+.*$/gm, '')
  t = t.replace(/\[([^\]]+)\](?:\(https?:[^)]*\)|\[\d+\])/g, '$1').replace(/\*\*+/g, '')
  t = t.replace(/<br\s*\/?>|<\/p>/gi, '\n').replace(/<\/?(?:p|i|b|em|strong)\b[^>]*>/gi, '')
  t = t.replace(/&(amp|quot|nbsp|rsquo|#39|#8217);/g, (_, e) => ENTITIES[e])
  t = t.replace(/[\u0080-\u009f]/g, c => CP1252[c.charCodeAt(0)] ?? '')
  t = t.replace(/([A-Za-z])[?\uFFFD](?=s\b)/g, '$1’')
  // Only in English prose: in French or Spanish the same gap is a lost accented
  // letter ("se ve", "pa s"), which an apostrophe would turn into nonsense.
  if (isEnglish(t)) {
    t = t.replace(/\b([A-Za-z]{2,}) s (?=[a-z])/g, '$1’s ')
      .replace(/\b(I|you|You|we|We|they|They|who|Who|he|He|she|She|there|There) (ll|re|ve) (?=[a-z])/g, '$1’$2 ')
      .replace(/\b([A-Za-z]*n) t (?=[a-z])/g, '$1’t ')
  }
  return t.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
}

async function main() {
  const db = adminClient()
  const rows: { id: number; slug: string; description_book: string }[] = []
  for (let last = 0; ;) {
    const { data, error } = await db.from('books').select('id,slug,description_book').not('description_book', 'is', null).gt('id', last).order('id').limit(1000)
    if (error) throw error
    if (!data.length) break
    rows.push(...data); last = data[data.length - 1].id
  }
  const changes = rows.filter(r => BROKEN.test(r.description_book)).map(r => ({ ...r, next: repair(r.description_book) })).filter(r => r.next !== r.description_book)
  // Held back: a person should look before these are written.
  const held = changes.filter(c => c.next.length < 80 || c.next.length < c.description_book.length * 0.7 || BROKEN.test(c.next))
  const safe = changes.filter(c => !held.includes(c))

  // Show each differing stretch with a little context, not the whole blurb.
  const diff = (a: string, b: string) => {
    let s = 0; while (s < a.length && a[s] === b[s]) s++
    let e = 0; while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++
    const cut = (x: string) => JSON.stringify(x.slice(Math.max(0, s - 40), Math.min(x.length - e + 40, s + 260)))
    return `- voor (${a.length}): ${cut(a)}\n- na (${b.length}): ${cut(b)}`
  }
  const block = (c: (typeof changes)[number]) => `### ${c.slug}\n${diff(c.description_book, c.next)}\n`
  writeFileSync('data/broken-descriptions-preview.md', [`# Proefrun kapotte beschrijvingen`, '', `${safe.length} klaar om te repareren, ${held.length} apart gehouden. Getoond: het stuk van het eerste tot het laatste verschil (ingekort).`, '', `## Apart gehouden (${held.length})`, '', ...held.map(block), `## Klaar (${safe.length})`, '', ...safe.map(block)].join('\n'))
  console.log(`${rows.length} read, ${safe.length} safe, ${held.length} held`)
  if (!isApply()) return console.log('dry-run: nothing written')

  writeFileSync(`data/broken-descriptions-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(safe.map(c => ({ id: c.id, slug: c.slug, description_book: c.description_book }))))
  const done: string[] = []
  for (const c of safe) {
    const r = await db.from('books').update({ description_book: c.next }).eq('id', c.id).eq('description_book', c.description_book).select('id')
    if (r.error) throw r.error
    if (r.data.length === 1) done.push(c.slug)
  }
  console.log('written', done.length)
  await bustPaths(done.map(s => '/books/' + s))
}
main().catch(e => { console.error(e); process.exit(1) })
