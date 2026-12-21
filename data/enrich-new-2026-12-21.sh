#!/usr/bin/env bash
# Scoped enrichment for everything imported since 2026-12-19: 239 books, 209 authors
# (AF, TJ, KW, EG, MM, VN, KH, KZ, IR, TR, KP, CN, ID, PS, IL and 112 Czechoslovak 'vanished books').
# Run from the repo root, VPN off, not during a deploy, not while the global enrich-all runs. Every step is resumable.
#   bash data/enrich-new-2026-12-21.sh                  # free steps (OL + Google Books + genres + bios), no paid cover search
#   COVER_LIMIT=60 bash data/enrich-new-2026-12-21.sh   # also the OpenAI web-search covers for the first 60 books
# Namesake risk: the Czech titles are obscure; check covers/bios by eye afterwards, do not bulk-trust them.
set -euo pipefail
cd "$(dirname "$0")/.."
COVER_LIMIT="${COVER_LIMIT:-0}"
START="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
B=data/enrich-new-2026-12-21-book-ids.json
A=data/enrich-new-2026-12-21-author-ids.json
run() { echo; echo "▶ $*"; npx tsx --env-file=.env.local "$@"; }
run scripts/enrich-ol-harvest.ts --ids-file=$B --apply
run scripts/enrich-gb-harvest.ts --ids-file=$B --apply
run scripts/enrich-genres-gpt.ts --ids-file=$B --apply
run scripts/enrich-author-bios.ts --ids-file=$A --limit=300 --apply
run scripts/enrich-author-bios.ts --ids-file=$A --limit=300 --photos-only --apply
if [ "$COVER_LIMIT" != "0" ]; then
  run scripts/enrich-covers-websearch.ts --ids-file=$B --limit=$COVER_LIMIT --out=new-2026-12-21 --apply
fi
run scripts/bust-changed-since.ts --since=$START --apply
echo; echo "Done. Descriptions (enrich-descriptions-v2 has no id scope) were NOT run."
