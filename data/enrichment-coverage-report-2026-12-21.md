# Enrichment coverage report — 2026-12-21

Catalogue: **37021 books** (13043 non-English originals).
Before: 2026-12-20T10:36:44.320Z · After: 2026-12-21T08:41:26.625Z

| Dimension | Before | After | Δ rows | Before % | After % | Remaining gap |
|---|---:|---:|---:|---:|---:|---:|
| ISBN13 | 14042 | 14554 | +512 | 38.0% | 39.3% | 22467 |
| Cover | 17223 | 17331 | +108 | 46.7% | 46.8% | 19690 |
| Description | 13366 | 13647 | +281 | 36.2% | 36.9% | 23374 |
| Native title (non-EN) | 908 | 919 | +11 | 7.1% | 7.0% | 12124 |

_CourtListener: live render-time feed (`src/lib/courtlistener.ts`), not a per-book column — excluded from coverage by design._

## Confidence audit & rollback

Threshold 0.5 · applied=true.
Reverted **35** low-confidence/invalid writes (native-title 0, cover 0, isbn 0).

## Run

Started 2026-12-20T10:36:43.068Z. Sources launched concurrently (process-isolated — a quota stop or crash in one never aborts the others):

- **OL harvest (cover/year/isbn, exact-key, free)** — pid 61841, log `/Users/ludoraedts/projects/banned-books-org/data/enrich-run/20261220T103643067Z/ol-harvest.log`
- **GB harvest (orphan isbn/cover, daily-cap-aware)** — pid 61842, log `/Users/ludoraedts/projects/banned-books-org/data/enrich-run/20261220T103643067Z/gb-harvest.log`
- **Native titles (Wikidata, non-English)** — pid 61843, log `/Users/ludoraedts/projects/banned-books-org/data/enrich-run/20261220T103643067Z/native-titles.log`
- **Kobo ebook links (Rakuten Product Search)** — pid 61844, log `/Users/ludoraedts/projects/banned-books-org/data/enrich-run/20261220T103643067Z/kobo-links.log`
