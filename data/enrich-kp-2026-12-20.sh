#!/usr/bin/env bash
# Scoped enrichment for the North Korea set of 2026-12-20: 4 books, 6 authors.
# Run from the repo root, VPN off, not during a deploy and not while the global enrich-all is running. Every step is resumable.
#   bash data/enrich-kp-2026-12-20.sh                  # everything, incl. web-search covers for the 4 books (OpenAI web_search + vision; a few cents)
#   COVER_LIMIT=0 bash data/enrich-kp-2026-12-20.sh    # skip the paid cover search
# Left out on purpose:
#   - the two "— All works" rows (40563 Im Hwa, 40564 Yi Tae-jun): no edition to find a cover/ISBN for;
#   - authors James Pearson (35115; very common name) and the Wonsan poets Kang Hong-un, So Chang-hun, Yi Jong-min,
#     No Yang-gun (35107–35110; obscure, rough romanisation) — namesake risk for bios/photos. Do those by hand if wanted.
# Check afterwards: "Proof of the Man" must get the Morimura NOVEL (人間の証明, 1976), not the 1977 film poster;
# "Mokmin simseo" has many editions/translations — any cover should be of this work, not a study guide.
set -euo pipefail
cd "$(dirname "$0")/.."
COVER_LIMIT="${COVER_LIMIT:-4}"
START="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
B=data/enrich-kp-2026-12-20-book-ids.json
A=data/enrich-kp-2026-12-20-author-ids.json
run() { echo; echo "▶ $*"; npx tsx --env-file=.env.local "$@"; }
run scripts/enrich-author-bios.ts --ids-file=$A --limit=100 --apply
run scripts/enrich-author-bios.ts --ids-file=$A --limit=100 --photos-only --apply
run scripts/enrich-ol-harvest.ts --ids-file=$B --apply
run scripts/enrich-gb-harvest.ts --ids-file=$B --apply
run scripts/enrich-genres-gpt.ts --ids-file=$B --apply
if [ "$COVER_LIMIT" != "0" ]; then
  run scripts/enrich-covers-websearch.ts --ids-file=$B --limit=$COVER_LIMIT --out=kp-2026-12-20 --apply
fi
run scripts/bust-changed-since.ts --since=$START --apply
echo; echo "Done. Report: data/cover-websearch-kp-2026-12-20.md (+ montage). Descriptions (enrich-descriptions-v2 has no id scope) were NOT run."
