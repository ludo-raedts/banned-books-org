#!/usr/bin/env tsx
// Fix OCR digit-for-letter errors in author names from the Finland 1944–46
// import (Ekholm PDF): "0." for "O.", "1." for "I." in initials.
// Found 2026-12-13 via a `display_name ~ '\d'` sweep (28 hits; these 12 are the
// OCR ones — the rest are legit "50 Cent", "1st Baron", or title-in-author junk).
//
//  - RENAME: no correct twin exists → fix display_name + slug, keep old slug as alias.
//  - MERGE : the correct-spelling twin already exists (the PDF has both forms) →
//            re-point book_authors to it, alias the old slug, delete the typo row.
//
//   npx tsx --env-file=.env.local scripts/fix-finland-ocr-author-names.ts          # dry-run
//   npx tsx --env-file=.env.local scripts/fix-finland-ocr-author-names.ts --apply
import { adminClient } from '../src/lib/supabase'
import { slugify } from '../src/lib/imports/slugify'
import { isApply } from './lib/cli'

const WRITE = isApply()
const RENAMES: Record<number, string> = {
  27979: 'Karl I. Albrecht', 27985: 'O. Andersson', 28051: 'James O. Curwood',
  28330: 'O. Korpijaakko', 28415: 'O. Louhivuori', 28435: 'O. Mantere',
  28512: 'O. Paavolainen', 28582: 'O. Relander', 28616: 'O. Nuorto',
}
const MERGES: { drop: number; keep: number }[] = [
  { drop: 28140, keep: 28141 }, // J.0. Hannula  → J.O. Hannula
  { drop: 28224, keep: 28223 }, // 0.V. Itkonen  → O.V. Itkonen
  { drop: 28525, keep: 28526 }, // Eino 1. Parmanen → Eino I. Parmanen
]

async function main() {
  const sb = adminClient()
  console.log(`Mode: ${WRITE ? 'WRITE' : 'DRY-RUN'}\n`)

  for (const [idS, name] of Object.entries(RENAMES)) {
    const id = Number(idS)
    const { data: a } = await sb.from('authors').select('id,slug,display_name').eq('id', id).maybeSingle()
    if (!a) { console.log(`#${id} gone — skip`); continue }
    if (!/\d/.test(a.display_name)) { console.log(`#${id} already fixed (${a.display_name}) — skip`); continue }
    const slug = slugify(name)
    const { data: clash } = await sb.from('authors').select('id').eq('slug', slug).neq('id', id)
    if (clash?.length) { console.log(`#${id} slug ${slug} CLASH — skip`); continue }
    console.log(`#${id} RENAME "${a.display_name}" → "${name}"  (${a.slug} → ${slug})`)
    if (WRITE) {
      const { error } = await sb.from('authors').update({ display_name: name, slug }).eq('id', id)
      if (error) { console.log(`  ✗ ${error.message}`); continue }
      await sb.from('author_slug_aliases').upsert({ slug: a.slug, author_id: id, source: 'rename' }, { onConflict: 'slug' })
    }
  }

  for (const m of MERGES) {
    const { data: drop } = await sb.from('authors').select('id,slug,display_name').eq('id', m.drop).maybeSingle()
    const { data: keep } = await sb.from('authors').select('id,display_name').eq('id', m.keep).maybeSingle()
    if (!drop) { console.log(`#${m.drop} gone — skip`); continue }
    if (!keep) { console.log(`KEEP #${m.keep} missing — skip`); continue }
    const { data: dl } = await sb.from('book_authors').select('book_id').eq('author_id', m.drop)
    const { data: kl } = await sb.from('book_authors').select('book_id').eq('author_id', m.keep)
    const have = new Set((kl ?? []).map(r => r.book_id))
    console.log(`#${m.drop} MERGE "${drop.display_name}" → #${m.keep} "${keep.display_name}" (${(dl ?? []).length} book link(s))`)
    if (!WRITE) continue
    for (const l of dl ?? []) {
      if (have.has(l.book_id)) await sb.from('book_authors').delete().eq('author_id', m.drop).eq('book_id', l.book_id)
      else {
        const { error } = await sb.from('book_authors').update({ author_id: m.keep }).eq('author_id', m.drop).eq('book_id', l.book_id)
        if (error) console.log(`  ✗ ${error.message}`)
      }
    }
    await sb.from('author_slug_aliases').upsert({ slug: drop.slug, author_id: m.keep, source: 'merge' }, { onConflict: 'slug' })
    const { error } = await sb.from('authors').delete().eq('id', m.drop)
    if (error) console.log(`  ✗ delete: ${error.message}`)
  }
  console.log(WRITE ? '\nApplied.' : '\nDry-run — re-run with --apply.')
}
main().catch(e => { console.error(e); process.exit(1) })
