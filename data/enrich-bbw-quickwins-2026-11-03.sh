#!/usr/bin/env bash
# Scoped enrichment for the 2026-11-03 post-BBW import (64 books, 43 authors).
# Run from the repo root, VPN off, after the Google Books quota reset (~09:00 CEST),
# not during a deploy. Each step is resumable; re-running is safe.
set -euo pipefail
cd "$(dirname "$0")/.."
B=data/bbw-quickwins-2026-11-03-book-ids.json
A=data/bbw-quickwins-2026-11-03-author-ids.json
run() { echo; echo "▶ $*"; npx tsx --env-file=.env.local "$@"; }

# authors
run scripts/enrich-author-bios.ts --ids-file=$A --limit=1000 --apply
run scripts/enrich-author-bios.ts --ids-file=$A --limit=1000 --photos-only --apply

# books (id-scoped)
run scripts/enrich-gb-harvest.ts --ids-file=$B --apply
run scripts/enrich-genres-gpt.ts --ids-file=$B --apply

# backlog-ordered passes (covers, OL, descriptions) — enrich-all picks up the rest
run scripts/enrich-all.ts --apply
