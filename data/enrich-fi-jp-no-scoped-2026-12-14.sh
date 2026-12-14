#!/usr/bin/env bash
# Scoped enrichment round for Finland 1944-46, Japan 1923-45 and Norway 1944 (replaces the global enrich-all, which spent
# hours in the Gutenberg step on the old backlog). Already done earlier: author bios/photos, GB harvest, genres.
# Here: Open Library harvest (cover/year/isbn, exact-key) + web-search covers (OpenAI web_search + vision check) for these books only,
# then a targeted cache bust of everything that changed since the Finland/Japan run started.
# Run from the repo root, VPN off, not during a deploy. Every step is resumable; re-running is safe.
#   COVER_LIMIT=300 bash data/enrich-fi-jp-no-scoped-2026-12-14.sh      # web-search covers: books per country (costs OpenAI credits)
#   COVER_LIMIT=0   bash data/enrich-fi-jp-no-scoped-2026-12-14.sh      # skip the paid cover search
set -euo pipefail
cd "$(dirname "$0")/.."
COVER_LIMIT="${COVER_LIMIT:-300}"
SINCE="${SINCE:-2026-12-13T14:00:00Z}"
run() { echo; echo "▶ $*"; npx tsx --env-file=.env.local "$@"; }
for k in fi jp no; do
  B=data/enrich-$k-2026-12-13-book-ids.json
  run scripts/enrich-ol-harvest.ts --ids-file=$B --apply
  if [ "$COVER_LIMIT" != "0" ]; then
    run scripts/enrich-covers-websearch.ts --ids-file=$B --limit=$COVER_LIMIT --out=$k-2026-12-14 --apply
  fi
done
run scripts/bust-changed-since.ts --since=$SINCE --apply
echo; echo "Done. Global backlog (archive.org IDs, bookshop probe, descriptions v2, GPT steps) was NOT run: use"
echo "  nohup npx tsx --env-file=.env.local scripts/enrich-all.ts --apply --no-gutenberg &   # when no deploy is running"
