# Media & citation references

Source of truth: `src/lib/media-references.ts` (typed registry). Evidence per entry: `docs/media-references/<id>.md`. Public render: `/press#media-references` and, for one featured independent entry, a single line in the homepage hero.

This repository is public. Keep here: facts, URLs, hashes, method. Keep out: purchased or copyrighted article text/PDFs, screenshots of paywalled pages, analytics exports, private e-mail. Evidence files go in `private/media-evidence/` (gitignored, not served) plus an off-machine copy.

## Adding an entry

1. Verify against the page itself (see below). A referring hostname is a discovery signal, never proof.
2. Save evidence privately, record the SHA-256 in `docs/media-references/<id>.md`.
3. Add one object to `MEDIA_REFERENCES`. Set `verification_status: 'verified'` only with evidence; set `public: true` only deliberately. `featured: true` allows at most the homepage line (independent types only).
4. `pnpm vitest run src/lib/__tests__/media-references.test.ts`, check `/press` locally. Commit; push per the batching rule (app-code change).

Reference types: independent editorial backlink · independent media mention · academic citation · institutional reference · dataset citation · press release syndication · community/social reference. They are never merged: a distributed press release is not independent coverage and renders in its own group.

Wording rule for `public_summary`: say what the page verifiably does ("links to the catalogue", "cites the dataset"). Never "endorses", "trusted by", "partner", and no schema.org `sameAs`/review/award markup for third parties.

## Monitoring (no paid tools, no extra API cost)

Weekly, ~10 minutes, fits the Monday routine:

1. `/admin/stats` referrers — new hosts and the referring-page paths (stored since 2026-12-16 for hosts where `shouldStoreReferrerPath()` allows). Triage new hosts: editorial / academic / forum / bot.
2. Vercel Analytics referrers — filter by new hostnames; note landing pages. Spikes on one day usually mean an article.
3. Google Search Console web UI → Links → External links → Top linking sites. (The API has no Links report, so this stays manual; monthly is enough.) Bing Webmaster Tools "Inbound links" likewise.
4. Wikimedia `exturlusage` and a few exact searches (`"banned-books.org"`, `"Banned Books" archive`, the Zenodo DOI and concept DOI) — see `project_backlink_discovery_sources` notes; Scholar/OpenAlex/Crossref "cites" for the DOI.
5. Unlinked mentions: search the brand name plus distinctive figures; log as `independent_media_mention` only after reading the page.

Promotion path: candidate → `pending` entry (public: false) → verified with evidence → `public: true`. Disputed or unverifiable stay unlisted. Cloudflare analytics is for bot/traffic context only; it never verifies a reference.
