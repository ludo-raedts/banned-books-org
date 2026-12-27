/** One-off: append the sourced controversy paragraph to J.K. Rowling's bio (approved by the site owner 2026-12-27). Dry-run default; --apply writes. */
import { writeFileSync } from 'node:fs'
import { adminClient } from '../src/lib/supabase'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

const ADD = "Since 2019 Rowling has faced backlash for her views on transgender people. In a 2020 blog post she wrote that she wants trans women to be safe, but does not want to make natal girls and women less safe. Some have responded with boycotts: in June 2025 the Booksmith, a San Francisco bookstore, said it would stop selling her titles, and in 2026 the actor Nicola Coughlan said she would boycott HBO's Harry Potter series. These are choices by a shop and by individuals, not bans. (Sources for this paragraph: NBC News, June 2025; Deadline, November 2026.)"

async function main() {
  const db = adminClient()
  const { data, error } = await db.from('authors').select('id,slug,bio,bio_source_type,bio_source_url').eq('slug', 'j-k-rowling').single()
  if (error) throw error
  if (data.bio.includes('faced backlash')) return console.log('already present')
  const bio = `${data.bio.trim()}\n\n${ADD}`
  console.log(isApply() ? 'APPLY' : 'DRY-RUN', data.bio.length, '->', bio.length)
  if (!isApply()) return
  writeFileSync('data/rowling-bio-backup-2026-12-27.json', JSON.stringify(data, null, 2))
  const r = await db.from('authors').update({ bio }).eq('id', data.id).select('id')
  if (r.error) throw r.error
  console.log('rows written', r.data.length)
  await bustPaths(['/authors/j-k-rowling', '/books/harry-potter-series', '/books/harry-potter-philosophers-stone'])
}
main().catch(e => { console.error(e); process.exit(1) })
