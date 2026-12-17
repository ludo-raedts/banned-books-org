#!/usr/bin/env bash
# Scoped enrichment for South Africa (Jacobsens' Index 1956-70 + older ZA bans): 2,247 ZA books without a cover.
# Open Library harvest (free, exact-key) then web-search covers (OpenAI web_search + vision check), then a cache bust
# of what changed since this script started. Run from the repo root, VPN off, not during a deploy; resumable.
#   COVER_LIMIT=300 bash data/enrich-za-2026-12-17.sh     # web-search covers (costs OpenAI credits); default 300
#   COVER_LIMIT=0   bash data/enrich-za-2026-12-17.sh     # OL harvest only
set -euo pipefail
cd "$(dirname "$0")/.."
COVER_LIMIT="${COVER_LIMIT:-300}"
START="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
B=data/enrich-za-2026-12-17-book-ids.json
run() { echo; echo "▶ $*"; npx tsx --env-file=.env.local "$@"; }
run scripts/enrich-ol-harvest.ts --ids-file=$B --apply
if [ "$COVER_LIMIT" != "0" ]; then
  run scripts/enrich-covers-websearch.ts --ids-file=$B --limit=$COVER_LIMIT --out=za-2026-12-17 --apply
fi
run scripts/bust-changed-since.ts --since=$START --apply
echo; echo "Done. Report: data/cover-websearch-za-2026-12-17.md (+ montage)."
