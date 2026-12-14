# Bronnenoverzicht — banned-books.org (stand 2026-12-14)

DB: 53.242 bans / 33.043 boeken, 119 landen. Top: US 31.720 · VA (Vaticaan, Index 1877) 5.175 · DE 3.645 · MY 3.104 · FI 1.427 · FR 1.138 · JP 1.297 · PT 915 · AR 642 · HK 638 · RU 565 · NO 528 · BY 421 · DD 225 · NZ 210.
Nog ≤ 10 bans (stand 2026-12-11, vóór de imports van 12-13): NL 7, MX 7, CZ 8, AT 7, UA 5, SE 4, CO 4. NO, JP en FI zijn sindsdien opgelost (zie A).

## A. Binnen (geïmporteerd) — per type

**Primair / officieel register**
- PEN America School Book Ban Index 2021–22 t/m 2024–25 (22.822 bans) — 2025–26 nog niet online (⏳)
- Texas Freedom to Read Project 2025–26 tracker (6.162 bans / 30 districten)
- Florida DOE district removal report 2025–26 (620 rijen, +418 bans); eerdere jaren
- Utah USBE statewide removals (36 titels) + HB 29
- Russia Minjust FSEM (volledig t/m #5523, alleen boeken) — nu #5528
- Malaysia KDN e-PQ / gazette (MY 3.104 bans)
- Légifrance JO (FR arrêtés), Liste Otto (Wikisource), Franse Senaat
- NZ Classification Office, Australian Classification Board (RC), Irish Censorship of Publications (+ Oireachtas)
- Singapore MDDI, Indian Kanoon, NigeriaLII, UK National Archives, FYI.org.nz, Colorado DHE
- Berlin.de Verbannte Bücher (1938), Plano Nacional de Leitura (PT Estado Novo)
- Index Librorum Prohibitorum 1877 (register-laag) · Liste der auszusondernden Literatur 1946–53 (SBZ/DDR, register-laag `sbz-1946`, 31.507 items)
- Alberta school divisions (Edmonton Public + Parkland)
- **Nieuw sinds 2026-12-11:**
  - PEN Belarus extremist #127–154 (+28, BY 421)
  - Japan 1923–45 Home Ministry-verboden, Ōtsuka-catalogus (Nationale Parlementsbibliotheek, NDL) — +1.277 boeken / +1.289 bans
  - Finland 1944–46 Ekholm, *Kielletyt kirjat* (Univ. Jyväskylä) — FI 1.427; 298 rijen nog vastgehouden
  - Noorwegen 1944 *Beslaglagte bøker* (Nasjonalbiblioteket, public domain) — +477 boeken / +519 bans (alleen sectie II, titel-niveau)
  - Wolfgang Both — Verbannte Bücher Berlin: al eerder binnen (Berlin 1938, +62 DE-1938 bans)
  - Livros Proibidos (Brandão, PT Estado Novo): al binnen, dit is dezelfde bron
  - Córdoba APM *Biblioteca de Libros Prohibidos*: al binnen (commit 88d34d4, 628 AR-bans)
  - Texas: Freedom to Read-data > 12.000 bans, dekt wat als "TCRP-archief" stond
  - Ban-context-callouts op boekpagina's voor Finland, Noorwegen, Japan en Belarus (`src/lib/ban-contexts.ts`)

**Secundair / aggregators / NGO's**
- Magnusson Book Censorship Database (EveryLibrary Institute) — +1.260 bans (okt 2026) + 801 uit 2025–26
- ALA OIF (aggregaten, Top 10 — 2025-lijst staat erin)
- Freedom to Read (CA), Index on Censorship, Article 19, PEN International, **PEN Belarus** (extremist #1–126, harmful #1–271), RSF, HRW, Amnesty, IFEX, Forum 18
- USHMM Book Burnings, SAHA (Zuid-Afrika), The Literature Police (apartheid-censor)

**Wikipedia / Wikisource (als lijstbron)**
- List of books banned by governments · HK (en + zh-yue 香港被禁書刊一覽, 669 rijen) · NZ · India · China · Iran · Most challenged (US) · ILP · FSEM · Russian book ban in Ukraine · Singapore · Ireland · FR · per-boek/auteur-artikelen

## B. Afgewezen / onbereikbaar (niet opnieuw onderzoeken)
- Beacon for Freedom of Expression — dood sinds 2026-05-20
- Kasseler Liste — gebruik geweigerd; alleen geciteerde upstreams
- Ukraine Derzhkomteleradio — geen titel-niveau register
- Opus Dei Index 2003, Bachleitner (Wenen 1750–1848), Karaca (Turkije 2013) — auteursrechtelijk, geen bulk

## C. Open kansen (backlog)
| Bron | Omvang | Status |
|---|---|---|
| PEN America 2025–26 titelindex | ~11.982 bans (deels al via Magnusson/Texas/FL) | wacht op publicatie |
| US-gevangenislijsten: TDCJ ~10k, KS 7,4k, VA 4,8k, SC 1,7k, CA 1,6k, WA 1k | ~27k | toegankelijk (public records); Tier 1, nog niet gebouwd |
| DIDOC (Dawit Isaak Database of Censorship) | ~160 | licentie onbekend; outreach 2026-05-25, wacht antwoord |
| Beslaglagte bøker sectie I + III (NO) | ~770 auteurs + 13 uitgevers | auteur-/uitgeversniveau, past niet in titelmodel |
| ASKI (GR junta) | ~0,7k | geen bron-URL gevonden (2026-12-14); inventarisregel onverifieerbaar |
| Córdoba delta | ~25 titels | tov. de 628 bestaande bans ontbreken ~25; marginaal, aparte delta alleen op verzoek |
| Finland 1944–46: vastgehouden rijen | 298 | auteur/match te beoordelen |
| IJF Alberta | ~170 | niet importeerbaar zonder toestemming; permissiemail door Ludo te sturen |
| KDN: Shamsiah Fakeh / Rejimen 10 titels (apr 2026) | 2+ | nog niet op KDN-lijst |
| Airtable-migratie Magnusson | — | nog Google Sheet |

## D. Maandelijkse source-watch (10 bronnen)
PEN · Minjust FSEM · KDN · Utah USBE · ALA · Magnusson · PEN Belarus · HK zh-yue · Alberta · Florida DOE — zie skill `source-watch`.

---

# Prompt voor Mistral (Le Chat — Deep Research)

Plak onderstaande tekst. Vraag Mistral om de output als tabel/CSV met bron-URL per regel.

```
ROLE
You are a research assistant for banned-books.org, a public, open database of
book bans and censorship worldwide (≈53,000 documented bans, 119 countries).
Your job: find NEW, publicly accessible, title-level sources of book bans /
censorship that we do not have yet. Use Deep Research mode, search in the local
language of each country, and cite a URL for every claim.

WHAT COUNTS AS A USABLE SOURCE
- Title-level (specific book titles, ideally with author + year + who banned it),
  not just "a book was banned" or author-level bans.
- Official registers, government gazettes, court rulings, customs/classification
  board decisions, parliamentary records, national-library or university
  archives, NGO databases (PEN centres, Index on Censorship, Article 19, etc.),
  and well-sourced Wikipedia lists with footnotes.
- Books only (no films, music, periodicals, websites).
- Prefer sources that are downloadable or scrapeable (CSV, PDF, HTML table,
  API) and whose licence allows reuse with attribution. Flag licence/copyright
  status explicitly (open / attribution / restricted / unknown).

WHAT WE ALREADY HAVE — do NOT report these
US schools & libraries (PEN America 2021–25, Texas FTRP, Florida DOE, Utah USBE,
ALA, Magnusson/EveryLibrary), Vatican (Index 1877), Malaysia (KDN gazette), Germany
(Nazi-era Berlin 1938 list, SBZ/GDR 1946–53 list), France (Liste Otto, Légifrance
arrêtés), Portugal Estado Novo, Argentina junta (APM Córdoba), Japan 1923–45 (NDL), Finland 1944–46, Norway 1944 (Beslaglagte bøker), Hong Kong (zh-yue Wikipedia),
Russia (FSEM), Belarus (PEN Belarus), New Zealand, Australia (RC), Ireland (1929
Act), India, Singapore, Index Librorum Prohibitorum, South Africa (SAHA), the
Wikipedia "List of books banned by governments".
Already rejected/dead: Beacon for Freedom of Expression, Kasseler Liste,
Ukraine import-permit register, Opus Dei Index 2003, Bachleitner Vienna list.

PRIORITY GAPS (we have ≤ 10 documented bans each)
Netherlands, Mexico, Czech Republic/Czechoslovakia, Austria,
Ukraine, Sweden, Colombia, Denmark, Belgium, Switzerland, Greece,
Spain (Franco era; we only have ~42), Italy (fascist era), Poland (communist
era), Hungary, Romania, Bulgaria, Yugoslavia successor states, Baltic states,
Turkey, Egypt, Saudi Arabia/Gulf states, Pakistan, Bangladesh, Sri Lanka,
Indonesia, Thailand, Vietnam, South Korea, North Korea, Kenya, Uganda, Tanzania,
Zimbabwe, Nigeria, Brazil (military dictatorship 1964–85), Chile (Pinochet),
Cuba, Venezuela, Peru, Uruguay.

ALSO INVESTIGATE
1. Historical dictatorship / occupation-era banned-book lists (Franco Spain,
   fascist Italy, Nazi-occupied Netherlands/Norway/Denmark/Belgium/Czech lands,
   Greek junta, Brazilian and Chilean juntas, Eastern-bloc national lists,
   Apartheid-era South Africa beyond SAHA).
2. Current national registers: customs bans, publication-board decisions,
   obscenity/blasphemy court cases that name specific books (Indonesia, Pakistan,
   Egypt, Turkey, Kenya, Nigeria, Sri Lanka, Bangladesh, Gulf states).
3. Non-US school/library challenge databases: Canada (CFE/CFLA Canadian Library
   Challenges Database, Alberta, Quebec, Ontario), UK, Australia, New Zealand.
4. US sources we have NOT used: state prison-system banned-publication lists
   (Texas TDCJ, Kansas, Virginia, South Carolina, California, Washington, Florida,
   North Carolina), Books to Prisoners lists, state department-of-corrections
   FOIA releases, military base/DoDEA libraries, public-library board minutes.
5. Academic datasets and DOI-registered corpora of censored books (Zenodo, Harvard
   Dataverse, national libraries' Linked Open Data, Wikidata properties such as
   "banned in" / "significant event: book ban").
6. Recently added official lists (2025–2026) that update continuously.

OUTPUT FORMAT (strict)
Return a table, one row per source, sorted by (estimated title count × ease of
access) descending:
| # | Source name | URL | Country | Period covered | Est. number of titles |
| Type (official/NGO/academic/Wikipedia/press) | Format (CSV/PDF/HTML/API) |
| Licence/reuse status | Language | Why it is not in the "already have" list | Confidence (high/med/low) |

Then add:
- Top 10 recommended sources with a 2-sentence rationale each.
- Sources you found but could not verify (say why).
- Any sources that look like they overlap with the "already have" list.

RULES
- Every row needs a working URL you actually visited. No invented sources, no
  guessed URLs. If you cannot verify, put it in the "unverified" list.
- Do not reproduce copyrighted book text or long quotes; metadata only.
- State dates (today is 2026-12-14) and note whether a source is still updated.
- If a source is behind a login or paywall, say so; do not try to bypass it.
```

## Tips
- Draai de prompt desgewenst per regio (Europa dictaturen / Azië / Afrika / Latijns-Amerika / VS-gevangenissen) voor diepere resultaten.
- Resultaten niet blind importeren: eerst door `/import-source` (match-before-create, dry-run, integrity audit). Licentie altijd eerst controleren.
