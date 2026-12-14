#!/usr/bin/env bash
# Scoped enrichment for the Blum/Glavlit (Soviet Union) import: 409 books, 299 authors.
# Run from the repo root, VPN off, not during a deploy and not while the global enrich-all is running. Every step is resumable.
#   COVER_LIMIT=150 bash data/enrich-su-2026-12-14.sh     # web-search covers (OpenAI web_search + vision; costs credits)
#   COVER_LIMIT=0   bash data/enrich-su-2026-12-14.sh     # skip the paid cover search
# Expectation: most are rare 1920s-30s Russian titles, so OL/Google Books yield is low; the author bios/photos are the most useful part.
set -euo pipefail
cd "$(dirname "$0")/.."
COVER_LIMIT="${COVER_LIMIT:-150}"
SINCE="${SINCE:-2026-12-14T00:00:00Z}"
B=data/enrich-su-2026-12-14-book-ids.json
A=data/enrich-su-2026-12-14-author-ids.json
run() { echo; echo "▶ $*"; npx tsx --env-file=.env.local "$@"; }
run scripts/enrich-author-bios.ts --ids-file=$A --limit=5000 --apply
run scripts/enrich-author-bios.ts --ids-file=$A --limit=5000 --photos-only --apply
run scripts/enrich-ol-harvest.ts --ids-file=$B --apply
run scripts/enrich-gb-harvest.ts --ids-file=$B --apply
run scripts/enrich-genres-gpt.ts --ids-file=$B --apply
if [ "$COVER_LIMIT" != "0" ]; then
  run scripts/enrich-covers-websearch.ts --ids-file=$B --country=SU --lang=ru --limit=$COVER_LIMIT --out=su-2026-12-14 --apply
fi
run scripts/bust-changed-since.ts --since=$SINCE --apply
echo; echo "Done. Descriptions (enrich-descriptions-v2 has no id scope) and the global backlog were NOT run."
