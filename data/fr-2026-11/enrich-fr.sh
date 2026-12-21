#!/usr/bin/env bash
# Scoped enrichment for the 27 FR books imported 2026-11-12 (24 have author "Unknown" #4391 -> title-only
# matches are namesake-prone; the pipelines' author gates will skip most, that is intended).
# Run from repo root, VPN off, not during a deploy. Resumable; re-running is safe.
set -euo pipefail
cd "$(dirname "$0")/../.."
B=data/fr-2026-11/new-book-ids.json
A=data/fr-2026-11/author-ids.json
run() { echo; echo "▶ $*"; npx tsx --env-file=.env.local "$@"; }

run scripts/enrich-gb-harvest.ts --ids-file=$B --apply --no-isbn --budget=200
run scripts/enrich-descriptions-v2.ts --ids-file=$B --apply
run scripts/enrich-author-bios.ts --ids-file=$A --limit=50 --apply
run scripts/enrich-author-bios.ts --ids-file=$A --limit=50 --photos-only --apply

cat > scripts/_tmp_bust_fr.ts <<'TS'
import { readFileSync } from 'node:fs'
import { adminClient } from '../src/lib/supabase'
import { bustChangedPages } from './lib/revalidate'
;(async () => {
  const sb = adminClient()
  const bi: number[] = JSON.parse(readFileSync('data/fr-2026-11/new-book-ids.json', 'utf8'))
  const ai: number[] = JSON.parse(readFileSync('data/fr-2026-11/author-ids.json', 'utf8'))
  const b = await sb.from('books').select('slug').in('id', bi)
  const a = await sb.from('authors').select('slug').in('id', ai)
  if (b.error || a.error) throw b.error ?? a.error
  await bustChangedPages({ bookSlugs: (b.data ?? []).map(x => x.slug as string), authorSlugs: (a.data ?? []).map(x => x.slug as string) })
})()
TS
npx tsx --env-file=.env.local scripts/_tmp_bust_fr.ts
rm -f scripts/_tmp_bust_fr.ts
echo; echo "Klaar. Check de nieuwe beschrijvingen/bio's op namesakes (bijv. 'Maîtresse', 'Stupre')."
