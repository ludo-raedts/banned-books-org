#!/bin/sh
# Scoped enrichment for the Turkey import of 2027-01-02. Run from the repo root.
T="npx tsx --env-file=.env.local"
B=data/turkey-2027-new-book-ids.json
A=data/turkey-2027-author-ids.json
$T scripts/enrich-gb-harvest.ts --ids-file=$B --apply
$T scripts/enrich-ol-harvest.ts --ids-file=$B --apply
for id in $(python3 -I -c 'import json;print(*json.load(open("data/turkey-2027-new-book-ids.json")))'); do $T scripts/enrich-covers-v2.ts --book-id=$id --apply; done
$T scripts/enrich-descriptions-v2.ts --ids-file=$B --allow-llm --apply
$T scripts/enrich-genres-gpt.ts --ids-file=$B --apply
$T scripts/enrich-author-bios.ts --ids-file=$A --limit=1000 --apply
$T scripts/enrich-author-bios.ts --ids-file=$A --limit=1000 --photos-only --apply
$T scripts/bust-changed-since.ts --since=2027-01-02T00:00:00Z --apply
echo DONE
