#!/usr/bin/env bash
# Scoped enrichment for South Africa: every ZA book that still has no cover (2,159 on 2026-12-21;
# 724 have an ISBN/work id, 1,435 are keyless pulp/Index titles). South African Index books are old
# pulp, so --no-isbn is used on the Google Books step: covers + language only, NO ISBN written
# (generic titles like "Sheba" / "The Other Woman" attached other books' ISBNs before, which then
# poisoned cover/description/bookshop data; see data/wrong-keys-backup-2026-12-21.json).
# enrich-ol-harvest is bounded by src/lib/enrich/pub-year-guard.ts (ZA ceiling = ban year + 10).
# Run from the repo root, VPN off, not during a deploy, not while enrich-all runs. Every step is resumable.
#   bash data/enrich-za-2026-12-21.sh                     # free steps: OL harvest + Google Books (budget 900/day)
#   GB_BUDGET=500 bash data/enrich-za-2026-12-21.sh       # smaller Google Books budget
#   COVER_LIMIT=60 bash data/enrich-za-2026-12-21.sh      # also OpenAI web-search covers for 60 books (costs credits)
# Google Books allows ~1,000 queries/day: re-run on the next days to work through the 1,435 keyless books
# (books GB has no data for are remembered and skipped). Check a sample of covers/years by eye afterwards
# (namesake risk), e.g. ORDER BY random() LIMIT 30 on books with first_published_year/cover set today.
# Descriptions are NOT run: enrich-descriptions-websearch needs ISBNs and has no id scope.
set -euo pipefail
cd "$(dirname "$0")/.."
GB_BUDGET="${GB_BUDGET:-900}"
COVER_LIMIT="${COVER_LIMIT:-0}"
START="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
B=data/enrich-za-2026-12-21-book-ids.json
run() { echo; echo "▶ $*"; npx tsx --env-file=.env.local "$@"; }
run scripts/enrich-ol-harvest.ts --ids-file=$B --apply
run scripts/enrich-gb-harvest.ts --ids-file=$B --no-isbn --budget=$GB_BUDGET --apply
if [ "$COVER_LIMIT" != "0" ]; then
  run scripts/enrich-covers-websearch.ts --ids-file=$B --limit=$COVER_LIMIT --out=za-2026-12-21 --apply
fi
run scripts/bust-changed-since.ts --since=$START --apply
echo; echo "Done. Re-run tomorrow for the next Google Books batch. Descriptions were NOT run."
