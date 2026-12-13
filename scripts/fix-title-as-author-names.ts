#!/usr/bin/env tsx
// Clean up "title/catalogue-note as author" rows found 2026-12-13 in a
// `display_name ~ '\d'` sweep. Hand-reviewed, one book each.
//  RENAME  strip the catalogue noise, keep the real name (alias keeps old slug)
//  MERGE   fold into an existing correct author (alias keeps old slug)
//  UNLINK  junk is an extra co-author on a book that has real authors → delete it
//  ANON    no real author recoverable → relink book to placeholder "Anonymous" #33
// Left alone on purpose: HK collective authors (90後…, 60名…, 42名…, 2014年…,
// 22 Hongkongers), 50 Cent, "1st Baron", and #24189 "Exxopi0 Paria" (unresolvable OCR).
//
//   npx tsx --env-file=.env.local scripts/fix-title-as-author-names.ts [--apply]
import { adminClient } from '../src/lib/supabase'
import { slugifyMaybeCyrillic as slugify } from '../src/lib/imports/transliterate-cyrillic' // plain slugify() returns '' for Cyrillic
import { isApply } from './lib/cli'

const WRITE = isApply()
const ANON = 33
type Act =
  | { id: number; do: 'rename'; name: string }
  | { id: number; do: 'merge'; into: number }
  | { id: number; do: 'unlink' }
  | { id: number; do: 'anon' }
const ACTS: Act[] = [
  { id: 8881, do: 'rename', name: 'Sergei Vereskov' },
  { id: 12347, do: 'rename', name: 'Скимена Кинга' },
  { id: 12415, do: 'rename', name: 'А.С. Кылавуз' },
  { id: 14056, do: 'merge', into: 17525 }, // Nick Carter (series house name)
  { id: 8809, do: 'unlink' },              // Wiking keeps Nash + Spezzano
  { id: 7354, do: 'anon' },                // Chinese Almanac
  { id: 9473, do: 'anon' },                // journal issue (also scope-flag)
  { id: 16571, do: 'anon' },               // Das Drama von Köpenick (series note)
]

async function relink(sb: ReturnType<typeof adminClient>, from: number, to: number) {
  const { data: dl } = await sb.from('book_authors').select('book_id').eq('author_id', from)
  const { data: kl } = await sb.from('book_authors').select('book_id').eq('author_id', to)
  const have = new Set((kl ?? []).map(r => r.book_id))
  for (const l of dl ?? []) {
    if (have.has(l.book_id)) await sb.from('book_authors').delete().eq('author_id', from).eq('book_id', l.book_id)
    else {
      const { error } = await sb.from('book_authors').update({ author_id: to }).eq('author_id', from).eq('book_id', l.book_id)
      if (error) console.log(`  ✗ ${error.message}`)
    }
  }
}

async function main() {
  const sb = adminClient()
  console.log(`Mode: ${WRITE ? 'WRITE' : 'DRY-RUN'}\n`)
  for (const a of ACTS) {
    const { data: au } = await sb.from('authors').select('id,slug,display_name').eq('id', a.id).maybeSingle()
    if (!au) { console.log(`#${a.id} gone — skip`); continue }
    const { count } = await sb.from('book_authors').select('*', { count: 'exact', head: true }).eq('author_id', a.id)
    console.log(`#${a.id} "${au.display_name}" (${count} link) → ${a.do}${'name' in a ? ' "' + a.name + '"' : ''}${'into' in a ? ' #' + a.into : ''}`)
    if (a.do === 'unlink') {
      const { data: all } = await sb.from('book_authors').select('book_id').eq('author_id', a.id)
      for (const l of all ?? []) {
        const { count: others } = await sb.from('book_authors').select('*', { count: 'exact', head: true }).eq('book_id', l.book_id).neq('author_id', a.id)
        if (!others) { console.log(`  ✗ book ${l.book_id} has no other author — refusing`); return }
      }
    }
    if (!WRITE) continue
    if (a.do === 'rename') {
      const slug = slugify(a.name)
      const { data: clash } = await sb.from('authors').select('id').eq('slug', slug).neq('id', a.id)
      if (clash?.length) { console.log('  slug clash — skip'); continue }
      const { error } = await sb.from('authors').update({ display_name: a.name, slug }).eq('id', a.id)
      if (error) { console.log(`  ✗ ${error.message}`); continue }
      await sb.from('author_slug_aliases').upsert({ slug: au.slug, author_id: a.id, source: 'rename' }, { onConflict: 'slug' })
    } else {
      const to = a.do === 'merge' ? a.into : a.do === 'anon' ? ANON : null
      if (to) await relink(sb, a.id, to)
      else await sb.from('book_authors').delete().eq('author_id', a.id)
      if (a.do === 'merge') await sb.from('author_slug_aliases').upsert({ slug: au.slug, author_id: a.into, source: 'merge' }, { onConflict: 'slug' })
      const { error } = await sb.from('authors').delete().eq('id', a.id)
      if (error) console.log(`  ✗ delete: ${error.message}`)
    }
  }
  console.log(WRITE ? '\nApplied.' : '\nDry-run — re-run with --apply.')
}
main().catch(e => { console.error(e); process.exit(1) })
