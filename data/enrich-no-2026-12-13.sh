#!/usr/bin/env bash
# Scoped enrichment for the Norway 1944 (Beslaglagte bøker, NB) import.
# Run from the repo root, VPN off, not during a deploy. Each step is resumable; re-running is safe.
set -euo pipefail
cd "$(dirname "$0")/.."
run() { echo; echo "▶ $*"; npx tsx --env-file=.env.local "$@"; }
for k in no; do
  B=data/enrich-$k-2026-12-13-book-ids.json
  A=data/enrich-$k-2026-12-13-author-ids.json
  run scripts/enrich-author-bios.ts --ids-file=$A --limit=5000 --apply
  run scripts/enrich-author-bios.ts --ids-file=$A --limit=5000 --photos-only --apply
  run scripts/enrich-gb-harvest.ts --ids-file=$B --apply
  run scripts/enrich-genres-gpt.ts --ids-file=$B --apply
done
# backlog-ordered passes (covers, OL, descriptions); also busts detail-page caches at the end
run scripts/enrich-all.ts --apply
