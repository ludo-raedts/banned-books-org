# Upstream sources inventory — post-Kasseler-denial

> Compiled 2026-05-20. Owner: Ludo Raedts.

## Why this file exists

Die Kasseler Liste (Roßbach U. Kassel / Gassner UBC; aggregator of 158,266 rows)
denied republication permission on 2026-05-20: their Austrian partner project
(Bachleitner / Vienna, 1750–1848 corpus) granted them "present, not redistribute"
rights only, with a hard 1% reuse cap on the full corpus. The local CSV download
was destroyed at request; **no Kasseler data was ever imported into the database**.

But Kasseler is mostly an aggregator — every row in its `Source` column points to
an underlying upstream. The aggregate metadata about WHICH upstreams Kasseler
cites is itself not their dataset and well below the 1% reuse threshold, so this
inventory (compiled while the local copy still existed) is academically
permissible. Each upstream below has been examined for accessibility
independently of Kasseler.

## Triage table — 23+ distinct upstreams cited by Kasseler

| Upstream | Records in Kasseler | Our status | Accessibility |
|---|---|---|---|
| Opus Dei (2003): Index der verbotenen Bücher (Italian Vatican Index) | 31,874 | not used | ⛔ Restricted — copyrighted modern book |
| Österreichische Listen verbotener Bücher 1750–1848 (Bachleitner/Vienna) | 30,712 | not used | ⛔ Restricted — the reason Kasseler can't redistribute |
| DDR Volksbildung lijsten (Eastern bloc, two related projects) | ~29,500 | ✓ in the register layer since 2026-11-10 (`sbz-1946`: Liste der auszusondernden Literatur 1946 + Nachträge 1947, 1948, 1953; 31,507 entries via polunbi.de) — this is the same list, not a further source | ✓ Official lists (amtliche Werke); transcription by Olaf Simons |
| TDCJ Texas prisons spreadsheet (FOIA) | 10,223 | not used | ✓ Likely accessible — US Public Information Act |
| Texas Civil Rights Project archive | 11,811 | not used (corrected 2026-12-22) | These are Texas **prison** bans 1980–2010 (TCRP 2011 report, Wayback only), not school bans. The 2026-12-14 "covered by Texas Freedom to Read Project" note was wrong: that data is school-district bans. The DB holds 14 prison-scope bans in total |
| bookstoprisoners.net Kansas | 7,431 | not used | ✓ Likely accessible — publicly hosted spreadsheet |
| bookstoprisoners.net Virginia | 4,821 | not used | ✓ Likely accessible |
| Wolfgang Both — Verbannte Bücher Berlin (Nazi-era) | 4,733 | ✓ in use | Already imported (Berlin 1938, +62 DE-1938 bans); checked 2026-12-14 |
| Catholic Church: Index Librorum Prohibitorum Vatican 1948 | 4,330 | ✓ partial via Wiki | ✓ Public-domain by age (75+ yr EU); we have Wiki version |
| Books to prisoners (Feb-2023 linked list) | 3,169 | not used | ✓ Likely accessible |
| Books to Prisoners (additional linked list) | 1,820 | not used | ✓ Likely accessible |
| South Carolina prisons | 1,693 | not used | ✓ Likely accessible — US PIA records |
| California prisons | 1,621 | not used | ✓ Likely accessible — US PIA records |
| NZ Office of Film and Literature Classification | 1,307 | ✓ in use | n/a — already imported via wikipedia-nz |
| Beslaglagte bøker (Norway WW2) | 1,118 | ✓ in use (section II) | Public domain (NB catalogue flag). Imported 2026-12-13: +477 books / +519 bans; sections I and III are author/publisher-level, not imported |
| PEN America banned-books report | 1,114 | ⌛ source registered, unused | ✓ Free public Index of School Book Bans |
| Washington state prisons | 982 | not used | ✓ Likely accessible — US PIA records |
| Livros Proibidos dos Anos da Ditadura 1933–74 (Portugal) | 892 | ✓ in use | Same list as the Brandão import (PT Estado Novo); checked 2026-12-14 |
| bookstoprisoners.net South Carolina (extra file) | 824 | not used | ✓ Likely accessible |
| Karaca, Emin: *Vaaay Kitabin Basina Gelenler!* (Istanbul 2013) | 758 | not used | ⛔ Copyrighted Turkish book; titles citeerbaar individueel |
| ASKI Greek Social History Archives (junta-era) | 729 | not used | ❓ No source URL found 2026-12-14 (searched EN + EL); cannot be assessed until a URL is known |
| Comisión Provincial de la Memoria Córdoba (Argentina junta) | 668 | ✓ in use | Imported (commit 88d34d4, 628 AR bans). Colophon: reproduction permitted non-commercially with citation. ~25 titles missing vs. the catalogue (stage-0 `data/argentina-cordoba-libros-prohibidos-2026-12-14.json`, not imported) |

Plus implicit: **Beacon for Freedom of Expression** (search.beaconforfreedom.org)
— Michelle Tisdel / Norwegian Library, 2003-present. Mentioned in fewer-than-top-25
Kasseler rows but per McDonald's note at theliteraturepolice.com, Beacon holds
**~14,500 South African records** alone and is the upstream behind ~half of
Kasseler's SA section. Globally probably 50,000+ records.
**STATUS: DEAD (verified 2026-05-20).** `search.beaconforfreedom.org` returns
`ECONNREFUSED`; the apex `beaconforfreedom.org` 301-redirects to an unrelated
sushi-restaurant site, indicating the domain lapsed and was re-registered.
Wayback snapshots may exist but cannot be scraped programmatically — and
licensing would still need to be sorted with the original rights-holders even
if archived data were recoverable. **Do not re-investigate.**

## Per-source action notes

### Tier 1 — likely accessible, high payoff

**Beacon for Freedom of Expression** — `search.beaconforfreedom.org` — **DEAD as of 2026-05-20**
- Norwegian Library project, Michelle Tisdel, 2003-(presumed dead)
- Cross-jurisdictional, 50,000+ records estimated globally
- McDonald (Literature Police): "neither complete nor especially reliable" — quality caveat
- Verification 2026-05-20: search subdomain `ECONNREFUSED`; apex domain redirects to a sushi restaurant (domain lapsed and re-sold)
- Status: **dead — do not re-investigate**. Any recovery would require scraping Wayback snapshots + locating original rights-holders for licensing — disproportionate effort vs. building US prison / PEN America paths.

**PEN America Index of School Book Bans** — `pen.org/banned-books`
- US K-12 school book challenges + removals; published quarterly
- Already registered in [src/lib/imports/source-registry.ts](../src/lib/imports/source-registry.ts) as `pen_america`, tier='high-volume', never productively used
- Likely 5,000+ US school-removal records since 2021
- Status: **infrastructure ready, importer not built**
- Next: Build `scripts/import-pen-america-csv.ts` that loads their public dataset; dedup against existing 4,000+ US bans

**US prison-system FOIA spreadsheets** — `bookstoprisoners.net` + state DOC reports
- Multiple state DOCs (TX, KS, VA, CA, SC, WA, NC) with public-records-based banned-books lists
- TDCJ alone: 22,000+ records (per Kasseler tally)
- All US-public-records-based → Public-Information-Act protected; redistribution generally OK with attribution
- Status: **not yet investigated**
- Next: Inventory the actual URLs at bookstoprisoners.net + each state DOC; build a per-state CSV importer

### Tier 2 — likely restricted but worth verifying

**Wolfgang Both — Verbannte Bücher Berlin** — `berlin.de/geschichte/nationalsozialismus/verbannte-buecher/`
- Nazi-era + DDR-era prohibited literature database
- 4,700+ records in Kasseler's sample
- Berliner Senat-funded; needs explicit licensing check
- Both is acknowledged advisor on McDonald's Literature Police project — same network, possibly receptive
- Next: WebFetch site + send Wolfgang Both an inquiry email

**Beslaglagte bøker (Norway)** — Nasjonalbiblioteket
- WW2-era seized books from German occupation
- 1,100+ records in Kasseler
- Norwegian government / national library; likely permissive but needs check

**DIDOC — Dawit Isaak Database of Censorship** — `didoc.dh.gu.se`
- Pilot academic database, Omeka-S + Linked Open Data; ~160 curated titles (from ~1,200 in the wider Dawit Isaak-biblioteket collection in Malmö)
- Partners: GRIDH (U. Gothenburg), Lund University, Swedish PEN, Svenska Akademien, Crafoord-stiftelsen
- Event-model fields (ban type / reason / location) align cleanly with our `reasons` / `scopes` schema
- Paper: DHNB, https://journals.uio.no/dhnbpub/article/view/13025
- Per-record permalinks exist (`/item/<id>`); Omeka-S default exposes `/api/items` (JSON-LD) — not verified open yet
- License: **not stated on site** — must be clarified before any ingest
- **Outreach sent 2026-05-25** to dawitisaakbiblioteket@malmo.se (+ cc GRIDH) — asking license, access modality, attribution model, scope exclusions
- Status: **awaiting reply** — re-poke after 2026-06-08 if no response

**ASKI** (Greece junta), **Memoria Provincial Córdoba** (Argentina junta), **Livros Proibidos** (Portugal)
- All academic / human-rights-archive bodies
- Each ~700–900 records — bounded, useful Latin-script corpus for jurisdictions where we have ~zero

### Tier 3 — restricted, off-limits for bulk

**Opus Dei Italian Index 2003**, **Bachleitner Vienna 1750–1848**, **Karaca Turkey 2013**
- All copyrighted academic/commercial publications
- Individual titles citeerbaar via standard academic attribution; bulk reuse out of scope

## Three concrete next-step paths

1. ~~**Beacon poll**~~ — done 2026-05-20: dead domain, scrubbed.
2. **PEN America activate** (~2 hrs). Infrastructure in place; build CSV loader; dry-run against existing US bans. Note: also a back-fill candidate — the 552 books seeded by `scripts/add-pen-america-books.ts` (Apr 2026) appear to lack proper `ban_sources` provenance; an activation pass can both add new records and back-fill provenance on the existing seed set.
3. **Kasseler-as-index** (per-lookup). For specific titles we want to identify upstream for, lookup via Kasseler's web UI (well under 1%). Don't ingest from Kasseler; ingest from the upstream they cite.

## Discarded paths (from session ending 2026-05-20)

- **Direct Kasseler bulk-ingest** — denied by Gassner.
- ~~**Russia via Wikipedia bulk parser**~~ — initial route was dropped because `Censorship_in_Russia` has no wikitable. **Superseded 2026-05-28** by direct ingest of the Минюст RSS feed at https://minjust.gov.ru/ru/subscription/rss/extremist_materials/ (Federal List of Extremist Materials, 5,467 items, ~498 book-like). 46 recent (≥2022) Минюст entries + 9 hand-curated article cases imported via [scripts/import-russia-bans.ts](../scripts/import-russia-bans.ts); RU bans 34 → 88. Remaining Минюст backlog (~440 items, mostly Jehovah's-Witnesses 2020 mass-bans + older religious tracts) intentionally deferred to keep the dataset balanced toward the journalistic 2022-2026 narrative. Cyrillic→slug transliteration uses an inline BGN/PCGN map in the importer.
- **Australia / South Africa via dedicated Wikipedia list pages** — both redirect to sections within `List_of_books_banned_by_governments`, which we already imported (May 14).
- **France via Legifrance pipeline (Cloudflare-bypass)** — superseded by ChatGPT-discovery workflow used 2026-05-19; 31 arrêtés already in DB via [scripts/import-legifrance-json.ts](../scripts/import-legifrance-json.ts).

## Investigated — infeasible at title level (2026-06)

- **Ukraine — Derzhkomteleradio import-permit register** (comin.kmu.gov.ua). Law signed 30 Dec 2016, tightened to a near-total ban on Russian/Belarusian publications 19 Jun 2022. The committee denies import permits **case-by-case and publishes no public, per-title enumerated register**, so there is no scrapeable title-level source to adapt. Documented denials in press/Wikipedia are author/category-level (Dugin, Limonov, Glazyev; "two Akunin novels"; "bogatyr" children's books) and don't meet the title-specific bar. **Removed the "planned" entry from the public /sources page** (it was the only planned orphan and implied future work that isn't achievable). Capture notable individual UA cases from press/Wikipedia instead.

## Known but unprocessed (candidates for a future title-level pass)

- **GDR / East Germany (DD)** — the German Democratic Republic ran extensive literary censorship via the Hauptverwaltung Verlage und Buchhandel (HV; print-permit / "Druckgenehmigung" system). Scholarship (e.g. the "Zensur in der DDR" literature, the Stasi/HV archives at the Bundesarchiv) documents many specific denied or suppressed titles. (2026-11-12: 9 DD records for 1956–1981, next to 156 from the 1946–1953 removal lists. Checked: no title-level list or database of refused/banned GDR titles is online. Bundesarchiv DR 1 print-permit files are per-title files, mostly of APPROVED books, partly digitised on archivportal-d.de; the Archiv unterdrückter Literatur in der DDR (Geipel/Walther, ~100 authors) is unpublished manuscripts, not bans. Route = hand-curated batch from Barck/Langermann/Lokatis, "Jedes Buch ein Abenteuer" (1997, open access at zeitgeschichte-digital.de) and bpb essays.) We held 8 DD records when this was written; a dedicated pass against the academic literature could yield a substantial title-level batch. Not yet attempted.

## Status update 2026-12-14

Beyond Kasseler's upstreams, imported since 2026-12-11: PEN Belarus extremist #127–154; Japan 1923–45 (NDL, Ōtsuka catalogue); Finland 1944–46 (Ekholm, Jyväskylä). IJF Alberta data is not importable without permission. DIDOC still awaits a reply (mail of 2026-05-25). Before building a stage-0 for any ❓ row, query `ban_sources` for the source name first (several rows here were stale).

## Status update 2026-12-22 — upstream terms verified at the source

Each upstream below was checked on its own site (not via Kasseler). kasselerliste.com
itself states no licence or reuse terms for its data; the 2026-05-20 e-mail remains
the governing condition. Its public page `/the-list/` names its sources, so this
inventory does not depend on any Kasseler export.

**Share of Kasseler by status (158,266 rows, 297 distinct source strings):**
~44k already in our DB or register layer from the upstream itself (SBZ/DDR lists,
Both/Berlin, Index, NZ, Norway, Portugal, Córdoba, PEN); ~65k closed (Opus Dei,
Bachleitner, AustLit, Karaca, Pınar, Bordini/Brazil, Kasseler's own "individual
research"); ~47k US prison lists (we hold 14 prison-scope bans); ~2k small tail.

| Upstream | Verified 2026-12-22 | Verdict |
|---|---|---|
| California CDCR Centralized List of Disapproved Publications | 5,060 entries, HTML + PDF, revised 12/2026; conditions of use: site information is public domain unless marked. Title, author, publisher, reason; no ban dates | ✓ importable — best prison pilot |
| Michigan DOC restricted publications | PDF, dated 1-12-2026; title, author, format, ISBN, date added, rejection code | ✓ facts usable; bare site copyright notice |
| Washington DOC (400-RE003) | ~1,040 rows, ~65% books, rolling window 2024–26; long free-text reasons (paraphrase, do not copy) | ✓ facts usable |
| Pennsylvania DOC denial listing | ~1,250 rows xlsx, no author column, mixes permitted/denied; footer "all rights reserved" | ⚠ weak data |
| Marshall Project prison banned-books CSV | 55,278 rows, 18 states, last modified 2023-02; no licence on the data, house policy elsewhere is CC BY-NC-ND; 58% of rows lack an author | ⛔ until permission (or rebuild from state originals) |
| Books to Prisoners per-state lists | 28 states, raw FOIA PDFs, mostly 2019–2023, no terms; "latest" files are often partial slices | discovery index only |
| Texas TDCJ | no list online; public-records request only | ⌛ FOIA route |
| Bachleitner, Zensur in Österreich | search UI only, no export, no licence; ~52,000 titles per FWF report; also covers 1848–1918 | ⛔ permission needed |
| Habsburg *Catalogus librorum prohibitorum* (printed) | 1762 (Wienbibliothek) and 1774 (HLB Fulda) scans carry Public Domain Mark; 1776 (BSB) is NoC-NC | ✓ own transcription possible (register layer) |
| librosprohibidos.cl (Chile) | 215 book pages + 106-p. final report with table; no licence statement; state-funded (Fondo del Libro 2019) | ✓ imported 2026-12-22 (owner decision): facts only, own wording, per-title link and credit; +89 books / +102 bans, 102 rows held (`data/chile-librosprohibidos-held-2026-12-22.json`). Asking the authors for permission is still open |
| Libros que muerden (La Grieta, AR) | no online catalogue; physical collection ~200 titles; print book (Pesclevi, Biblioteca Nacional) | ⛔ nothing to import |
| Brazil DCDP | no open full list; Reimão 2014 article (CC BY-NC) has 18 titles; a 205-title 1976 Justice Ministry list sits in the ASI/UnB archive | lead only |
| AustLit "Banned in Australia" | subscription database | ⛔ |
| ASKI (Greece) | one 5-page partial list online, CC BY-NC 4.0, Greek authors only. The full 12 May 1967 annex (~400 titles) is not online; the "760 titles" index is from 1969, not 1967 | hand-curate at most |
| Info-Türk banned books | 69 titles, static HTML, no ban dates or authority | leads only |
| Pınar, Zensurgeschichte der Türkei | Vienna dissertation (2013), free PDF but all rights reserved | cite single titles only |
| Eva Tas Foundation (NL 1943) | domain no longer resolves; no digitised occupation-era list found (NIOD 249-0115 is archival) | archive visit only |

### Habsburg Catalogus 1774 — pilot (2026-12-22)

- Use the Wienbibliothek copy of the same 1774 edition (urn:nbn:at:AT-WBR-45513, Public Domain
  Mark 1.0, IIIF). The HLB Fulda copy also carries the mark, but fuldig.hs-fulda.de/robots.txt
  disallows all automated agents and the site shows a bot check: do not harvest it.
- Europeana also lists Wienbibliothek copies of the 1762 and 1768 editions under the Public Domain
  Mark (record level only, not opened) — candidates for dating a title's first appearance.
- Sample stage-0: `data/at-catalogus-1774/`. No database writes.
- Full transcription and import dry-run (2026-12-22): 355 pages, 4,718 rows (3,940 books, 83
  periodicals, 2 whole-category bans, 691 cross-references). The dry-run would add 3,563 register
  entries and holds 464 rows flagged for review. Random page checks: every entry present, about
  two word errors per page, mostly Fraktur proper names or silently modernised spelling.
- Imported 2026-12-22 as register list `at-1774` (3,563 entries; register total 39,760 → 43,323).
  Open: the 464 held rows, and linking entries to books we already hold.
- Matches hand-checked (2026-12-22): 200 register entries are 182 books we already
  hold (`data/at-catalogus-1774/matches-2026-12-22.json`, plan in `matches-plan.md`).
- Applied 2026-12-22: 182 undated AT bans (AT 7 → 189 bans, 6 → 188 books; all bans 57,553 →
  57,735), 200 register entries linked, `at-1774` further titles 3,490 → 3,290. Integrity audit
  exit 0. 4 doubtful pairs are listed in the matches file and left out.
