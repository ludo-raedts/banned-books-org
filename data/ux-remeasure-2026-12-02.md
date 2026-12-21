# UX re-measurement, 2 Dec 2026

Read-only run on the production `pageviews` table (no writes, no `--apply`). **This is an indication, not proof**: different period, different traffic mix, small counts for most entry types.

## Method
- Source: `pageviews` (one row per tracked view; `visitor_hash` is salted per day, so a *visit* = visitor-day). Entry page = first view of the visitor-day; "sees 1 page" = visitor-day with exactly 1 row.
- Baseline window 28 Oct–10 Nov 2026 (14 d); new window 18 Nov–1 Dec 2026 (14 d). Google referrers excluded (reel tail and bot inflation; see `scripts/audit-traffic-quality.ts`).
- **Validation on the baseline:** my method gives exactly 33,182 pageviews (= briefing). With "search engines only" (Bing, DDG, Brave, Yahoo, Ecosia, Yandex, Qwant) I get book 2,152 / 74% / 2.1, home 440, country 538. The briefing's counts (book 2,254, home 820, country 566, author 256, search 124, year 53) are matched much better by **"any non-Google referrer"** (book 2,248 / 74% / 2.1; country 565; author 251; search 116; year 53; home 948 vs 820, the only visible gap). So the briefing evidently counted all non-Google referrer hosts, not only search engines. Below I use that definition as the main one (comparable to the briefing); the strict search-engine version is given as a check.
- Routes: `/search` is stored without its query string, and `#author-books` is a URL fragment; neither can be seen in `pageviews` (details in section 2).

## 1. Baseline vs new, by entry type (non-Google referrers)

| Entry type | Visits base | Visits new | % single-page base | % single-page new | Δ pp | Pages/visit base | Pages/visit new |
|---|---|---|---|---|---|---|---|
| Book page | 2,248 | 2,524 | 74% | 77% | **+3 (worse)** | 2.1 | 1.9 |
| Home | 948 | 640 | 45% | 41% | **-4 (better)** | 4.9 | 3.8 |
| Country page | 565 | 587 | 41% | 44% | +3 (slightly worse) | 6.0 | 3.4 |
| Author page | 251 | 224 | 57% | 58% | +1 (same) | 2.5 | 2.1 |
| Search page | 116 | 210 | 43% | 40% | -3 (same/better) | 4.8 | 3.0 |
| Year page | 53 | 55 | 66% | 55% | -11 (better, n<100) | 2.9 | 3.0 |
| Reason page | 50 | 36 | 46% | 56% | +10 (worse, n<100) | 4.7 | 3.0 |

Strict search-engine-only check: book 74%→77% (2,152→2,351 visits), home 37%→41%, country 41%→43%, author 57%→58%, search 44%→40%, year 65%→54% (51/54 visits), reason 47%→55%. Same direction everywhere.

Caveats on counts: year (53/55), reason (50/36), essay and "other" are **below 100 visits**; differences of a few points are noise (a swing of ±10 pp on n≈50 is not significant). Book, home, country, author, search are in the hundreds; differences of ±3 pp (book, country, search, author) are inside normal fluctuation as well (roughly ±2–4 pp for n≈250–2,500).

**Reading:** the main measure for book pages did **not** improve (74% → 77% single-page; pages/visit 2.1 → 1.9). Home is somewhat better (-4 pp). Country, author, search: no clear change. Pages per visit fell on nearly every type (country 6.0 → 3.4, home 4.9 → 3.8, search 4.8 → 3.0), but the baseline still had the reel tail (users arriving from the reel browse more, hence the long visits), so that drop is probably mostly mix, not a worse UX. The book-page redesign therefore shows **no measurable improvement in the single-page share**.

## 2. Use of the new routes

| Indicator | Baseline | New |
|---|---|---|
| Visitor-days with a book view that saw ≥2 pages (all referrers) | 52.8% (2,763 / 5,231) | 35.8% (2,751 / 7,676) |
| Visits ENTERING on a book page, ≥2 pages, **non-Google** only | 26.2% | 22.5% |
| Visits ENTERING on a book page, ≥2 pages, all referrers incl. Google | 27.8% | 14.4% |
| Visits entering on a country/reason page that later view `/search` | 4.9% (55 / 1,117) | **17.1% (177 / 1,033)** |
| `/search` pageviews (total, per day) | 2,954 (211/d) | 2,347 (168/d) |
| `/banned-books/[year]` pageviews | 1,291 | 137 |

- **Book page click-through did not rise**; it fell (all variants). The all-referrer number is distorted: the new window has ~2,500 more visitor-days entering via (largely Google/bot-like) single-view book landings, in line with the burst pattern found on 13–15 Nov, so the non-Google row (26.2% → 22.5%) is the reliable one, and it is slightly down.
- **Year chips → search route: plausible, not provable.** The share of country/reason-page visits that continue to `/search` grew from 4.9% to 17.1%, consistent with the year chips now linking to `/search?country=..&year=..` (step 9, 11 Nov). Year-hub pageviews fell from 1,291 to 137, which fits the chips no longer pointing there (the baseline figure was probably also inflated by bots/reel traffic; it does not mean the year hubs lost real visitors; organic year-page entries stayed 53 → 55). **But** the tracking code only stores `/search` without `?country=`/`?year=` (`TRACKED_PATH_RE` in `src/app/api/pageview/route.ts`), so I **cannot** count `?year=` searches or country+year combinations directly. If you want that, the beacon needs the query string (or a derived flag such as `has_year`), which is a code change I did not make.
- **Author pages `#author-books`:** URL fragments are never sent to the server, so there is nothing to count in `pageviews`. Proxy: author-entry visits that continue to a book (not computed separately); author single-page share is unchanged (57% → 58%).
- Search entry visits rose from 116 to 210 (+81%) and their pages/visit are 3.0, but the search page may now also be fed by the new homepage search field and the chip route; I did not split this.

## 3. Donations: Ludo must read these himself
I have **no access** to Vercel Analytics or Stripe, and I did not compute any views→clicks rate.
- **Vercel Analytics → Events**, window 18 Nov–1 Dec: `Support Card Viewed` and `Support Clicked`, per campaign `card-book`, `card-essay`, `card-corner` (desktop corner card). For comparison the old slide-in: `Support Ask Shown` / `Support Clicked`, campaign `eoy2026` (earlier period; pick a comparable length).
- **Stripe → Payments**: number (and total) of successful payments in 18 Nov–1 Dec (and the 14 days before as reference). Note the full Stripe pay route was never tested end-to-end by the expert.

## 4. Honest caveats
- Different period: 28 Oct–10 Nov vs 18 Nov–1 Dec (late Nov: Black Friday/Christmas season, Christmas hub launched ~25 Nov, homepage Christmas callout). Seasonal and referrer mix changes are not controlled.
- The baseline contained the **tail of the Instagram reel** (long, multi-page visits: home 4.9 and country 6.0 pages/visit), so the drop in pages/visit is partly reel-effect rather than UX.
- Small counts: year, reason, essay (<100 visits); treat their differences as noise.
- Non-Google referrers include social, other sites and possibly spoofed referrers: `referrer_host` is client-supplied (`document.referrer`). The baseline apparently used the same definition (see Method), but "search engine only" is a stricter subset and gives the same conclusions.
- Many of the UX changes (book page layout, dataset card, answer section, tidier bans table) apply from **10–11 Nov**, so they were live for the entire new window; some other book pages only refreshed on their 7-day ISR cycle (all done by 18 Nov, so the window is clean). The country+year route (step 9), search page (step 7) and donation cards also started 11 Nov. The hero resizing and nav fix (11–12 Nov) also fall in the "before" side of the new window; I could not separate their effects.
- `visitor_hash` is per-day salted: a person returning on another day counts as a new visit; per-IP+UA hashing also merges people behind one NAT/UA.
- Pageview rows older than 90 days are cleaned up (`cleanup-pageviews`); the baseline window was still available, so the comparison is on the same raw table.

## 5. Bottom line
- Book pages (main measure): 74% → 77% single-page: **no improvement**, slightly worse (within normal fluctuation).
- Home: 45% → 41%: slightly better. Country 41% → 44%, author 57% → 58%, search 43% → 40%: about the same. Year (66% → 55%) and reason (46% → 56%): too few visits (<100) to conclude.
- Hub→search continuation rose 4.9% → 17.1%, consistent with the new year-chip route, but `?year=` cannot be measured with the current tracking.
- Donation effect: read in Vercel Analytics and Stripe (section 3).
