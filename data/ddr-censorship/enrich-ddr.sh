#!/usr/bin/env bash
# Scoped enrichment for the 2026-11-12 GDR censorship import (59 books, ~55 authors).
# Run from the repo root, VPN off, NOT during a deploy, and AFTER the Google Books
# daily quota reset (09:00 CEST) — run it BEFORE the Index-1877 cover pass so this
# small batch gets the quota first. Resumable; re-running is safe.
# OpenAI use is small: genres (59 books), the author-bio check and the year check (~$1).
set -euo pipefail
cd "$(dirname "$0")/../.."
B=data/ddr-censorship/new-book-ids.json
A=data/ddr-censorship/author-ids.json
run() { echo; echo "▶ $*"; npx tsx --env-file=.env.local "$@"; }

# authors: Wikipedia bios + photos, then the LLM check that nulls namesake bios
run scripts/enrich-author-bios.ts --ids-file=$A --limit=1000 --apply
run scripts/enrich-author-bios.ts --ids-file=$A --limit=1000 --photos-only --apply
SLUGS=$(npx tsx --env-file=.env.local -e "import {newPgClient} from './src/lib/wikipedia/importer';(async()=>{const pg=newPgClient();await pg.connect();const ids=JSON.parse(require('fs').readFileSync('$A','utf8'));const r=await pg.query('select slug from authors where id=any(\$1) and bio is not null',[ids]);console.log(r.rows.map(x=>x.slug).join(','));await pg.end()})()")
[ -n "$SLUGS" ] && run scripts/remediate-author-bios.ts --slugs="$SLUGS" --apply

# books (id-scoped): ISBN/cover/description from Google Books, years from Open Library
run scripts/enrich-gb-harvest.ts --ids-file=$B --apply
run scripts/enrich-ol-harvest.ts --ids-file=$B --apply
run scripts/enrich-descriptions-v2.ts --ids-file=$B --apply
run scripts/enrich-genres-gpt.ts --ids-file=$B --apply
run scripts/verify-years-llm.ts --ids-file=$B --apply

# refresh the pages of these books and authors (Vercel + Cloudflare)
cat > scripts/_tmp_bust_ddr.ts <<'TS'
import { readFileSync } from 'node:fs'
import { adminClient } from '../src/lib/supabase'
import { bustChangedPages } from './lib/revalidate'
;(async () => {
  const sb = adminClient()
  const bi: number[] = JSON.parse(readFileSync('data/ddr-censorship/new-book-ids.json', 'utf8'))
  const ai: number[] = JSON.parse(readFileSync('data/ddr-censorship/author-ids.json', 'utf8'))
  const b = await sb.from('books').select('slug').in('id', bi)
  const a = await sb.from('authors').select('slug').in('id', ai)
  if (b.error || a.error) throw b.error ?? a.error
  await bustChangedPages({ bookSlugs: (b.data ?? []).map(x => x.slug as string), authorSlugs: (a.data ?? []).map(x => x.slug as string) })
})()
TS
npx tsx --env-file=.env.local scripts/_tmp_bust_ddr.ts
rm -f scripts/_tmp_bust_ddr.ts
echo; echo "Done. Eyeball the new author photos (a wrong-subject photo is the usual failure)."
