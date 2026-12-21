# Enrichment coverage report — 2026-11-24

Catalogue: **29852 books** (12409 non-English originals).
Before: 2026-11-23T09:40:27.256Z · After: 2026-11-24T07:57:23.931Z

| Dimension | Before | After | Δ rows | Before % | After % | Remaining gap |
|---|---:|---:|---:|---:|---:|---:|
| ISBN13 | 13659 | 13694 | +35 | 45.8% | 45.9% | 16158 |
| Cover | 15781 | 15909 | +128 | 52.9% | 53.3% | 13943 |
| Description | 13367 | 13377 | +10 | 44.8% | 44.8% | 16475 |
| Native title (non-EN) | 889 | 900 | +11 | 7.2% | 7.3% | 11509 |

_CourtListener: live render-time feed (`src/lib/courtlistener.ts`), not a per-book column — excluded from coverage by design._

## Run

Started 2026-11-23T09:40:26.332Z. Sources launched concurrently (process-isolated — a quota stop or crash in one never aborts the others):

- **OL harvest (cover/year/isbn, exact-key, free)** — pid 2779, log `/Users/ludoraedts/projects/banned-books-org/data/enrich-run/20261123T094026332Z/ol-harvest.log`
- **GB harvest (orphan isbn/cover, daily-cap-aware)** — pid 2780, log `/Users/ludoraedts/projects/banned-books-org/data/enrich-run/20261123T094026332Z/gb-harvest.log`
- **Native titles (Wikidata, non-English)** — pid 2781, log `/Users/ludoraedts/projects/banned-books-org/data/enrich-run/20261123T094026332Z/native-titles.log`
- **Kobo ebook links (Rakuten Product Search)** — pid 2782, log `/Users/ludoraedts/projects/banned-books-org/data/enrich-run/20261123T094026332Z/kobo-links.log`
