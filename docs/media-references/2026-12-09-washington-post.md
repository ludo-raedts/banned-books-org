# Evidence record — The Washington Post, 2026-12-09

Registry id: `2026-12-09-washington-post` (`src/lib/media-references.ts`).
Status: **verified** independent editorial backlink. This repository is public: no article text, PDF or screenshots are kept here.

## Reference

- Publication: The Washington Post (opinion)
- Title: *On ‘Shakespeare’s novels’ and teaching literary classics*
- Author: Ross Clark
- Published: 2026-12-09. Verified: 2026-12-17.
- Canonical URL: https://www.washingtonpost.com/opinions/2026/12/09/shakespeare-gaffe-by-lucy-powell-teaching-literary-classics/
- Access: paywalled (the site owner bought access). Automated requests to washingtonpost.com hit a firewall/paywall; that does not weaken the verification below.

## What was verified

| Item | Value |
|---|---|
| Anchor text | `12,117 books` |
| Destination | https://www.banned-books.org/scope/school |
| Placement | Main article body (not reader comments) |
| PDF page | 2 of 2 |
| Paid placement | None known |
| Press-release syndication | No |

Surrounding sentence (paraphrase): PEN America lists 12,117 books it says were banned, restricted or challenged in U.S. schools. The link sits on that figure.

## Evidence files (private, not in git)

| File | SHA-256 |
|---|---|
| `Opinion _ Shakespeare gaffe by Lucy Powell and the teaching of literary classics - The Washington Post.pdf` (2 pages, purchased copy) | `59af391a21c8c43459b70c2d9534ae52f5ebcf4a7b66c99dad03b99b2ee2c18a` |

- Original: the owner's `~/Downloads`. Working copy for this project: `private/media-evidence/2026-12-09-washington-post.pdf` (`/private/` is gitignored and not served; `next.config.ts` documents that it sits outside `public/` on purpose). The hash of the working copy was re-computed on 2026-12-17 and matches.
- **Not yet archived:** the Vercel Analytics screenshot (not supplied). Add it to the same private folder, plus an off-machine copy of both files (e.g. the owner's private drive).
- Purchasing access does not grant republication rights. Never put the PDF or the article text in the repo, `public/`, a public bucket or a download endpoint.

## Method

1. A browser-based agent with authenticated access to the article found the hyperlink.
2. The saved PDF was inspected independently (PyMuPDF, embedded link annotations): on page 2 the text `12,117 books` carries a link annotation to the URL below.
3. In this session the PDF's SHA-256 was recomputed and matched, and the page-2 text extraction (`pdftotext`) shows the same wrapped URL. The annotation object itself was not re-extracted here (PyMuPDF/pypdf are not installed locally); step 2 is the source for that.

### URL Defense wrapper

The embedded link is `https://urldefense.com/v3/__https:/www.banned-books.org/scope/school__;!!<token>$`. urldefense.com is a corporate e-mail security rewriter (Proofpoint); the saved PDF therefore carries the rewritten form (presumably the owner's or a reader tool's link scanner; not established). The original destination is encoded between `__` and `__;`: `https://www.banned-books.org/scope/school`. The token after `;!!` is opaque and is not recorded here.

## Attribution caveat (internal)

The article text attributes the figure of 12,117 books to **PEN America**; the hyperlink on it points to **banned-books.org**. The catalogue aggregates several sources and separates banned, restricted and challenged records, so its figures are not interchangeable with PEN America's. Therefore do not claim:

- that the article names Banned Books in its text;
- that The Washington Post or Ross Clark endorses the project or its editorial position, or that there is any partnership;
- that 12,117 is exclusively PEN America records, or that the article validates the dataset.

The verified claim is: *the article links to the catalogue's school-censorship page through an editorial hyperlink.* The public site says exactly that, and nothing about the discrepancy.

## Referral traffic — snapshot, not a lifetime total

Vercel Analytics, filter `washingtonpost.com`, 30 days ending 2026-12-17 (figures supplied by the owner, not re-queried):

- Visitors 18, pageviews 20, bounce rate 50%.
- `/scope/school`: 17 visitors. `/most-banned-authors`: 1 visitor (a discovery signal only; not proof of a second backlink).
- About 15 visitors on 2026-12-09, three on 2026-12-10.

Own first-party analytics (`pageviews`, read-only query 2026-12-17): 14 rows with `referrer_host` matching `washingtonpost`, 13 on 2026-12-09 and 1 on 2026-12-10, all on `/books/<id>` pages. This table only records book and author pages, not `/scope/*`, so it cannot confirm the landing page; those rows are visitors who clicked on to book pages, or whose first-party referrer was attributed that way. No `referrer_path` exists for them (the column only started on 2026-12-16), so the article URL cannot be seen in our data.

## Historical data check (read-only, 2026-12-17)

- `/scope/school` today: 12,115 distinct books (`mv_book_scope_counts`, scope `school`), 31,161 ban rows, of which 31,047 (99.6%) are US. The figure is distinct books, not ban records.
- Rows with `created_at` after 2026-12-09 in that scope: 17 ban rows covering 12 books. This is a bound on, not a reconstruction of, the 2026-12-09 value: `created_at` is when a row was inserted, not when a book first entered the scope, and rows may also have been merged or removed since.
- **Not established:** that the page displayed exactly 12,117 on 2026-12-09. No historical snapshot, export or backup of that value was found in the repository or database. The 12,117 in the article is PEN America's own figure as stated by the author; our number is close but a match must not be assumed. Nothing was changed to align the two.
- **Not established:** whether the figure at the time included non-US or non-PEN records. Today's scope includes non-US rows (CA 57, GB 29, TZ 15, others) and is not PEN-only. Sources per row were not analysed.
- Additional referral traffic since the snapshot: not measurable beyond the above.
- Google Search Console link discovery: not checked. The Search Console API does not expose the Links report; check it in the web UI (Links → External links → Top linking sites) and note the result below.

| Date | GSC Links report shows washingtonpost.com? |
|---|---|
| _to do_ | _unchecked_ |
