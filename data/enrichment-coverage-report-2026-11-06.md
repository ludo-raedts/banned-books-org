# Enrichment coverage report — 2026-11-06

Catalogue: **24586 books** (8246 non-English originals).
Before: 2026-11-06T11:22:20.102Z · After: 2026-11-06T23:03:55.901Z

| Dimension | Before | After | Δ rows | Before % | After % | Remaining gap |
|---|---:|---:|---:|---:|---:|---:|
| ISBN13 | 13395 | 13459 | +64 | 54.5% | 54.7% | 11127 |
| Cover | 13722 | 13780 | +58 | 55.8% | 56.0% | 10806 |
| Description | 13272 | 13299 | +27 | 54.0% | 54.1% | 11287 |
| Native title (non-EN) | 840 | 840 | +0 | 10.2% | 10.2% | 7406 |

_CourtListener: live render-time feed (`src/lib/courtlistener.ts`), not a per-book column — excluded from coverage by design._

## Confidence audit & rollback

Threshold 0.5 · applied=true.
Reverted **0** low-confidence/invalid writes (native-title 0, cover 0, isbn 0).

## Run

Started 2026-11-06T11:22:14.703Z. Sources launched concurrently (process-isolated — a quota stop or crash in one never aborts the others):

- **OL harvest (cover/year/isbn, exact-key, free)** — pid 1491, log `/Users/ludoraedts/projects/banned-books-org/data/enrich-run/20261106T112214703Z/ol-harvest.log`
- **GB harvest (orphan isbn/cover, daily-cap-aware)** — pid 1497, log `/Users/ludoraedts/projects/banned-books-org/data/enrich-run/20261106T112214703Z/gb-harvest.log`
- **Native titles (Wikidata, non-English)** — pid 1498, log `/Users/ludoraedts/projects/banned-books-org/data/enrich-run/20261106T112214703Z/native-titles.log`
- **Kobo ebook links (Rakuten Product Search)** — pid 1499, log `/Users/ludoraedts/projects/banned-books-org/data/enrich-run/20261106T112214703Z/kobo-links.log`
