# Scripts — catalogus & gids

> Doel: **"ik wil X (importeren, verrijken, opschonen, controleren) → welk script?"**
> beantwoorden zonder door alle ~100 scripts te zoeken.
>
> - Alle data-schrijvende scripts draaien standaard **dry-run**; schrijven gebeurt
>   met `--apply` (canoniek; helper: `scripts/lib/cli.ts` — `--write` werkt in de
>   gemigreerde oudere scripts nog als alias).
> - Aanroep: `pnpm tsx --env-file=.env.local scripts/<naam>.ts [...]`
>   (Python: `_parse_apm_pdf.py`; `.tsx`: zie het script zelf).
> - Lees altijd de header-comment van een script vóór je het draait.

## Naamgevingsconventies (snel herkennen wat een script doet)
- `_audit_*` / `audit-*` — **read-only**: detecteert/meet, schrijft niets naar de DB,
  produceert vaak een worklist (JSON/markdown/CSV).
- `_apply_*` / `apply-*` — past het verdict/worklist van de bijbehorende audit toe (**schrijft**).
- `_detect_*` / `_scope_*` / `_measure_*` / `_peek_*` / `_sample_*` — verkennend/meten, read-only.
- `_fix_*` / `_improve_*` / `cleanup-*` / `clean-*` — gerichte data-correctie.
- `import-*` / `add-*` — nieuwe data binnenhalen.
- `merge-*` — duplicaten samenvoegen.
- `enrich-*` — bestaande records met extra velden vullen.
- Leidende `_` = doorgaans **one-off / wegwerp** (specifieke batch of meting), niet herbruikbaar.
- `_tmp_*` = scratch/prototype — wordt **niet** in deze catalogus opgenomen (genegeerd door de freshness-check).

## Uitstroom: `scripts/archive/`
Afgeronde one-offs blijven niet in `scripts/` liggen: zodra het werk gedaan én
geverifieerd is, verhuist het script naar `scripts/archive/` (git bewaart de
historie; gearchiveerde `_`-scripts worden bij archivering alsnog gecommit als
audit-trail). De archiefmap valt buiten de freshness-check en buiten deze
catalogus — wat daar staat is referentiemateriaal, geen gereedschap. Kopieer
gerust een gearchiveerd script als sjabloon voor een nieuwe one-off, maar draai
ze niet opnieuw zonder de header te lezen (sommige waren destructief en
eenmalig, bv. `_apply_csam_block.ts`).

> **Catalogus actueel houden:** `scripts/audit-scripts-catalog.ts` flag't elk script dat
> hier niet genoemd wordt. Het draait automatisch als slotboodschap van `enrich-all.ts`, of los:
> `npx tsx scripts/audit-scripts-catalog.ts`. Voeg een nieuw script toe aan de juiste sectie hieronder.

## Families (sprong naar sectie)
1. [Import](#1-import) · 2. [Dedup-detectie](#2-dedup-detectie-vinden) · 3. [Merge](#3-merge-samenvoegen)
4. [Enrichment](#4-enrichment) · 5. [Audit & detectie](#5-audit--detectie-read-only)
6. [Cleanup & fixes](#6-cleanup--fixes) · 7. [Descriptions kwaliteit](#7-descriptions-kwaliteit-pijplijn)
8. [Review-queue](#8-review-queue) · 9. [Datasets & build](#9-datasets--build)
10. [SEO / GSC](#10-seo--gsc) · 11. [Overig / infra](#11-overig--infra)

---

## 1. Import

### Nieuwe bron gevonden? — zeg `/import-source <URL of bestand>`
De project-skill `.claude/skills/import-source/SKILL.md` draait Stap 0–5
hieronder end-to-end, met twee stopmomenten (apply-goedkeuring + needs_review).
De standaardprompt hieronder blijft als fallback voor sessies zonder de skill;
hij dwingt hergebruik af: geen nieuwe machinerie voor dingen die al bestaan.

```text
Ik heb een nieuwe bron met verboden/gecensureerde boeken: <URL of bestand + korte omschrijving>.

Volg exact de standaard werkwijze in scripts/README.md §1 (Stap 0–5). Bouw GEEN nieuwe
machinerie die al bestaat; hergebruik:

- Stap 0 — normaliseer de bron naar data/<bron>-<datum>.json (één rij per boek ×
  jurisdictie × ban-event). Template: scripts/build-portugal-estado-novo-stage0.ts.
- Stap 1 — kies het import-template uit de tabel in §1 (add-ala-2025 / import-africa /
  import-nipissing / import-pen; nieuwste voorbeelden: import-berlin-verbannte.ts en
  import-portugal-estado-novo.ts). Een nieuw script is hooguit een dunne lezer die naar de
  gedeelde commit-lib voert: commitParsedRow / commitNewBanForBook
  (src/lib/imports/review-commit.ts) — nooit een eigen INSERT-implementatie.
- Stap 2 (VERPLICHT) — match-before-create via matchExistingBook
  (src/lib/imports/verifier.ts); lever title_english_meaningful aan bij anderstalige
  titels. Ambigue matches: vasthouden als needs_review in het eigen seed/log-bestand
  (Berlin-patroon) en per stuk resolven — nooit blind creëren.
- Herbruikbaar, NIET zelf herschrijven: slugify (src/lib/imports/slugify.ts),
  taal/script-detectie (src/lib/imports/language-inference.ts), auteursnaam-
  canonicalisatie (src/lib/imports/canonicalise-author-name.ts), newPgClient
  (src/lib/wikipedia/importer.ts), isApply/flagValue (scripts/lib/cli.ts).
- Scope-gate — alleen boeken; periodieken/films/audio/pamfletten importeren we niet
  (criteria: src/lib/imports/extraction-prompt.ts). Twijfelgeval = uitzoeken, niet
  importeren.
- Stap 3 — read-only telling vóór → dry-run → --apply → telling ná; rapporteer exacte
  rij-aantallen.
- Stap 4 — draai daarna _audit_cross_script_dupes.ts, _audit_spanish_edition_dupes.ts,
  _audit_cross_language_dupes.ts en audit-integrity.ts; fold bevestigde dupes via de
  merge-scripts (§3).
- Verrijking — enrich-all.ts --apply (§4) voor covers/descriptions/native titles; PT-regel:
  first_published_year alleen zetten als de bron 'm echt geeft, anders NULL + verify-tool.
- Stap 5 — commit + push met de exacte counts; documenteer het nieuwe script in
  scripts/README.md §1.
```

### Standaard werkwijze voor een nieuwe bron — LEES DIT EERST
Eén vaste route, zodat niet elke bron zijn eigen script + werkwijze krijgt.

**Stap 0 — Breng de bron naar een gestructureerd databestand.** Zet 'm om naar
`data/<bron>-<datum>.json` (of CSV). Eén rij per **boek × jurisdictie × ban-event**.
Normaliseer naar: `title`, `authors`, `country_code`, `year` (= **ban**-jaar, niet
pub-jaar), `scope_slug`, `action_type` (`banned`/`restricted`/`challenged`),
`reason_slug`, `source_url`, `source_name`. Heb je voor een **anderstalige editie**
de Engelse werktitel? Zet die in `title_english_meaningful` — dát is het
cross-language match-signaal (zie stap 2).

**Stap 1 — Kies de route (géén nieuw script tenzij nodig).**

| Je bron is… | Template |
|---|---|
| bans op boeken die **al** in de DB staan, geen nieuwe boeken | `add-ala-2025.ts` |
| government/national bans (JSON, batch-brede bron) | `import-africa-criminalization-bans.ts` |
| school/library **challenges** (per-entry scope/action/reasons/regio/instituut) | `import-nipissing-challenges.ts` |
| groot, consistent CSV-catalogus (per-district) | `import-pen.ts` |

De LLM-queue is **verwijderd** (2026-07-02; zie §8). De herbruikbare kern
is de gedeelde commit-lib **`commitParsedRow` / `commitNewBanForBook`**
(`src/lib/imports/review-commit.ts`); een nieuw script is een dunne lezer die je
databestand naar die functies voert — niet een eigen INSERT-implementatie.

**Stap 2 — Match-before-create (VERPLICHT, dedup-veiligheid).** `commitParsedRow`
INSERT *blind* een nieuw boek; de dedup is de verantwoordelijkheid van het
aanroepende script. Vóór elke create: zoek een bestaand boek (exacte slug →
pg_trgm-fuzzy → **Engelse-titel-slug** voor anderstalige edities — exact de tiers in
`verifier.ts` `matchBook`). Match → voeg de ban toe aan het bestaande boek
(`commitNewBanForBook`); geen match → create. Dit stopt de cross-language dupe-klasse
aan de bron.

**Stap 3 — Dry-run → tel → apply → tel.** Read-only telling vóór; dry-run; dan
`--apply` (via `isApply()` uit `scripts/lib/cli.ts`); dan read-only telling erna.
Rapporteer exacte rij-aantallen (CLAUDE.md-regel).

**Stap 4 — Verplichte dubbelen-sweep ná de import.** Draai
`_audit_cross_script_dupes.ts` (auteurs) + `_audit_spanish_edition_dupes.ts` +
`_audit_cross_language_dupes.ts` (boeken) en fold bevestigde hits via de
merge-scripts (§2/§3). Staand vangnet voor wat door stap 2 glipt — m.n.
CSV-bronnen die geen Engelse titel meeleveren.

**Stap 5 — Commit + push** met de exacte counts in de message.

**Stap 6 — Cache na een import.** `books/[slug]` en `authors/[slug]` draaien
op een 7-daags ISR-venster en lezen hun "related books" / "related authors" uit
Data-Cache-entries met dezelfde 7 dagen. De enrich-all end-of-run-bust
(`scripts/lib/revalidate.ts`) of `scripts/bust-changed-since.ts` ververst alleen
de **gewijzigde** pagina's; de relatie-blokken van *andere* pagina's lopen binnen
7 dagen vanzelf bij. **Bust niet meer de tags `book-relations` /
`author-relations`**: elke boek- en auteurspagina draagt die tags, dus dat
herschrijft de hele cache (kost evenveel als een deploy).

### Gedeelde commit-lib — `src/lib/imports/`
- **`commitParsedRow` / `commitNewBanForBook`** (`review-commit.ts`) — de herbruikbare,
  transactionele INSERT-plek die directe scripts horen aan te roepen (stap 1).
  **Doet zelf GEEN match-before-create** — dat hoort in de caller (stap 2).
- **`matchExistingBook`** (`verifier.ts`) — dé matcher (exacte slug → Engelse-titel-slug →
  fuzzy), incl. de cross-language tier. Elke importer hoort hierdoorheen.
- **`gate.ts` + `extraction-prompt.ts`** — de books-only scope-doctrine (wat is géén boek).
- **`llm-extraction.ts`** — gedeelde Gemini/GPT-clients (hergebruikt door
  `enrich-descriptions-consensus.ts`). De LLM-queue er omheen is verwijderd (§8).

### One-off import-scripts
Elk bestaat omdat de generieke importer iets níet kan (hardcoded `scope='government'`
+ `action_type='banned'` + één reason + één batch-brede bron).

| Script | Bron | Wanneer / waarom | Flag |
|---|---|---|---|
| `import-africa-criminalization-bans.ts` | `data/africa-criminalization-bans.json` | "Brave" variant: gebruikt gedeelde commit-lib, idempotent op (book_id, country, year, scope). **Template voor JSON-imports.** | `--apply` |
| `import-pen.ts` | `data/pen-2024-25.csv` | Per-district granulariteit; exact-slug + pg_trgm fuzzy match; OpenLibrary lookup voor nieuwe boeken. Sleutel = boek × staat × district × jaar | `--apply` (`--limit=N`) |
| `build-magnusson-stage0.ts` + `import-magnusson-delta.ts` | Magnusson Book Censorship Database xlsx (gitignored `data/magnusson/`) | **Delta-import van PEN's upstream:** stage-0 houdt alleen banned/restricted (geen retained/pending challenges, geen weeded, geen series-placeholders); importer skipt alles wat al per boek × staat × district in de DB staat, `matchExistingBook` + auteurscheck + auteur-beperkte fuzzy-laag, needs_review-verdicts via `--resolutions=`. Eerste run 2026-10-10: +476 boeken, +1.260 bans (incl. 381 US Naval Academy-verwijderingen 2025) | `--apply` (`--resolutions=`, `--limit=N`) |
| `build-magnusson-airtable-stage0.ts` | Magnusson **Airtable**-export (één rij per `*Ban ID`, locatie "District \| ST") | Zelfde Stage0Row → `import-magnusson-delta.ts`. Neemt "Weeded/Deselected" mee als banned wanneer de rij een wet/criterium noemt (Lamar CISD HB 900); strip `(No Last Name)`/`(Org)`, PEN-initialen, placeholders, essay-titels tussen aanhalingstekens. 2026-10-19 "Bans-For Kelly" (2025-26): +142 boeken, +801 bans | stage-0 (`--in=`, `--date=`) |
| `build-txftrp-stage0.ts` → `import-magnusson-delta.ts` | Texas Freedom to Read Project 2025–26 removal tracker (publieke Google Sheet; gitignored `data/txftrp/`) | PEN-feeder zoals Magnusson → zelfde delta-importer met `--out-dir=data/txftrp --batch-source-name/--batch-source-url/--row-source-name/--batch-label` (defaults = Magnusson). Stage-0: PEN Status wint ("Banned by Restriction" → restricted), MARC-ruis (levensjaren, "edited by", sentence case) weg, auteur-onbekend-rijen geskipt; Spaanse edities via `--resolutions` naar het Engelse werk. Per-rij bron = district-PDF. 2026-11-03: +3.590 boeken, +6.162 bans (netto na opschoning) (217 rijen needs_review). **Gooi `data/txftrp/match-cache.json` weg vóór een volgende run**; bij PEN 2025–26 ontdubbelt dezelfde district-check | `--apply` |
| `import-singapore-wiki.ts` | EN Wikipedia (JSON) | Eenvoudige government-bans met per-entry status/jaar/reason; één batch-brede Wikipedia-bron | `--apply` |
| `import-nipissing-challenges.ts` | Freedom to Read CA (JSON) | **Template voor school/library challenges:** per-entry scope, action_type, meerdere reasons, regio, instituut + per-entry bron | `--apply` (`--input=`) |
| `add-ala-2025.ts` | ALA-lijst (hardcoded slugs) | Voegt **alleen bans** toe aan bestaande boeken — geen boek-creatie. Template voor "bestaande boeken aanvullen" | `--apply` |
| `add-bulk-books.ts` | inline lijst | Bulk nieuwe boeken + OpenLibrary cover-fetch, direct via `adminClient()` | n.v.t. |
| `import-russia-bans.ts` | `data/russia-articles-batch1.json` + `data/russia-minjust-batch1.json` | RU: hand-curated onafhankelijke-pers cases + Минюст Federal List of Extremist Materials; alles `country='RU'`/`scope='government'`; dedup op (book_slug, year_started); minjust-rijen auto-`needs_review` | `--apply` (`--only=articles\|minjust`) |
| `import-berlin-verbannte.ts` | `data/berlin-verbannte-1938-*.json` (Berlin.de CC-BY, Nazi 1938-lijst) | DE `government`/`banned`/`historical`-bans, `warning_level=none` (censuur-slachtoffers, als Liste Otto). **Match-before-create via `matchExistingBook` (cross-language tier), niet de queue.** Houdt intra-batch slug-collisies (zelfde titel, andere auteur) + ambigue generieke bestaande-matches vast als needs_review. Idempotent/resumebaar | `--apply` (`--limit=N`) |
| `import-portugal-estado-novo.ts` | `data/portugal-estado-novo-<date>.json` (José Brandão "Livros Proibidos", ~900 titels; seed gebouwd door `build-portugal-estado-novo-stage0.ts`) | PT Estado-Novo `government`-bans. **AUTHOR-VERIFIED match-before-create** (PT-slug → EN-slug via `title_english_meaningful` → `authorsAgree()`) — het strengste dedup-voorbeeld. `first_published_year` blijft NULL tot PORBASE-verificatie (`verify-portugal-years-porbase.ts`, §6). Uitgevoerd 2026-06-28 | `--apply` |
| `import-finland-1944.ts` | `data/finland-1944-46-<date>.json` (Kai Ekholm "Kielletyt kirjat 1944–1946", JYX open access, Liite 5; seed gebouwd door `build-finland-1944-stage0.ts` uit de PDF) | FI `public_library`-withdrawals 1944–46 (action `banned`; `removed` is door `bans_action_type_check` niet toegestaan). Author-verified match-before-create zoals PT; **houdt vast** (needs_review-bestand) rijen zonder/gedeeltelijke auteur, corporate auteurs en auteurs die al in de DB staan (vertaalde edities: Hitler, Remarque…). Tijdschriften/reglementen/jaargangen via `skip_reason`. Ban-jaar = 1944 (campagnestart; bron geeft geen jaar per titel). Uitgevoerd 2026-12-11: +1.391 boeken, +1.392 bans; daarna 40 vastgehouden rijen met de hand beoordeeld via `resolve-finland-held.ts` (+27 boeken, +33 bans: 27 nieuw, 6 samengevoegd met bestaande boeken; 298 rijen blijven bewust vastgehouden) | `--apply` |
| `import-ireland-censorship.ts` | `data/ireland-censorship-<date>.json` (Censorship of Publications Board; ~60 gedateerde titels uit de Ó Drisceoil-catalogus via Notre Dame + Wikipedia; seed gebouwd door `build-ireland-censorship-stage0.ts`) | IE `government`/`historical`-bans (Ierse boek-verboden vervallen na 12 jaar → `historical`; reason `obscenity` = statutaire grond). Berlin-patroon + **extra guard: match-hit die al een IE-ban heeft → SKIP** (geen tweede, jaar-conflicterende ban). Uitgevoerd 2026-08-04 (IE 39 → 98 distinct books) | `--apply` |

| `backfill-utah-statewide-bans.ts` | Utah USBE-lijst (HB 29 / §53G-10-103) | Titels die uit ÁLLE Utah public schools moeten; bans op bestaande boeken, `scope_id=4`, regio Utah. **Idempotent — bij een nieuwe USBE-lijst zet je de regel in `ROWS` en draai je 'm opnieuw**, niet een nieuw script. Sheet ophalen via `…/_layouts/15/download.aspx?share=<token>` (de gewone share-link geeft een HTML-shell). Uitgevoerd 2026-07-11 (36 titels), 2026-08-25 (37e: Push) | `--apply` |
| `_import_fsem_delta_2026_08_25.ts` | minjust FSEM entries #5500–5509 (inline, uit `/source-watch`) | One-off voor de maandelijkse FSEM-aanwas: 2 publicaties geïmporteerd (1 nieuw boek + 1 ban-only op bestaand werk #17105), 8 audio/muziek-entries buiten de books-only scope gelaten. Dunne lezer op de gedeelde commit-lib; sjabloon voor een volgende kleine FSEM-delta | `--apply` |
| `build-fldoe-stage0.ts` → `import-magnusson-delta.ts` | Florida DOE §1006.28(2) district removal report (PDF per school year; gitignored `data/fldoe/`) | HB 1069-meldplicht: elk district meldt wat het na een bezwaar verwijderde. fldoe.org (Akamai) weigert curl → pdf via de browser opslaan, dan `pdftotext -layout`. Stage-0 zet districtnamen gelijk aan de PEN-namen (`DISTRICT_NAMES`); zelfde delta-importer met `--out-dir=data/fldoe` + eigen batch-bron. 2026-11-09 (2025–26): +89 boeken, +418 bans (202 rijen stonden er al via PEN/Magnusson); ban-context `florida-hb1069-2025-26` | `--apply` |
| `_import_bbw_quickwins_2026_11_03.ts` | `data/bbw-quickwins-2026-11-03.json` (stage-0, hand-gebouwd na de post-BBW bronnenscan) | Multi-bron delta: PEN Belarus (extremist #106–126, harmful #242–271), zh-yue Wikipedia 香港被禁書刊一覽 (HK 2020–26), Alberta school-verwijderingen (Edmonton Public Schools-lijst 14 apr 2026 + Parkland SD) en minjust FSEM #5523. Native-title lookup → `matchExistingBook` → auteurscheck (namesake-HOLD), `book_id`-pins voor handmatig bevestigde serie/volume-matches, `force_create` voor beoordeelde naamgenoten; zet region/institution na de commit-lib. Idempotent. Uitgevoerd 2026-11-03: +64 boeken, +96 bans (BY +46, HK +11, CA +38, RU +1) | `--apply` |
| `import-ddr-censorship.ts` | `data/ddr-censorship-2026-11-12.json` (hand-gecureerd; bronnen + letterlijke citaten per rij, leesbaar in `data/ddr-censorship-sources-2026-11-12.md`) | DDR-censuurgevallen 1953–1989 (geweigerde Druckgenehmigung, vernietigde oplage, gestopte levering, auteur beboet voor westerse uitgave; 'restricted' = schrappingen/vertraging). Match → auteurscheck → attach/create, daarna extra bronnen koppelen + `year_ended`. Geen titellijst online: hoofdbron Barck/Langermann/Lokatis 1997 (open access). Niet de SBZ-lijsten 1946–53 (= register `sbz-1946`). Uitgevoerd 2026-11-12: +59 boeken, +61 bans | `--apply` |
| `import-palestine-authorities-2026-12.ts` | ingebakken in het script; onderzoek in `data/source-research/palestine-book-bans-primary-source-research-2026-12-19.md` | Palestijnse autoriteiten (PA + Hamas-Gaza), titelgebonden: 5 bestaande PS-bans gecorrigeerd (datum/gebied/uitvoerder/bronnen) + Oslo II (Said, ar) nieuw. Vastgehouden: Forbidden Pleasure, Darb al-Sadeqin. Israëlische militaire lijsten (B’Tselem 1989) en Brits Mandaat = aparte batches. Uitgevoerd 2026-12-19: +1 boek, +1 ban | `--apply` |
| `import-israel-military-censorship-2026-12.ts` | ingebakken; bron Al-Haq nov. 1986 (Reagan Library-bestand p. 82) + B’Tselem 1990/91 p. 130 | Israëlische militaire censuur West Bank, juni 1986 (Military Order 101, amendments 70–76): 2 bestaande B’Tselem-bans (Hareven #3578, Weizman #3579) naar 1986 + editiescope, 3 nieuw (An Arab in Israel, Daboia Operation, Palestinian Encyclopedia). Vastgehouden: Begin *The Revolt* (geen jaar), twee Index-1980-items (bron niet te verifiëren). De volledige B’Tselem-lijst 1989 is Hebreeuws proza → apart project. Uitgevoerd 2026-12-19: +3 boeken, +3 bans | `--apply` |
| `import-mandate-palestine-1946.ts` | ingebakken; bronnen NYT 14 jun 1946 (coveringpalestine.org) + JTA 16 jun 1946 | Brits Mandaat Palestina: importverbod juni 1946 op 4 boeken van Pierre van Paassen (country PS, actor = Mandaat-censor; geen apart Mandaat-land in `countries`). Vastgehouden (pamfletten/geen auteur): Goldstein *Prepare the Way*, Zvi-pamflet, *Mufti Over the Middle East*. Uitgevoerd 2026-12-19: +4 boeken, +4 bans | `--apply` |
| `import-fr-jorf-denials.ts` | `data/fr-denials/stage0-2026-11-12.json` (uit de DILA open-data-dump van het Journal officiel; letterlijke arrêté-tekst per rij) | Franse ministeriële verboden 1990–2026 waarvan het arrêté de boektitel noemt (art. 14 wet 1949 = verkoop aan minderjarigen → `restricted`; buitenlandse publicaties → `banned`). Latere arrêtés (≥1993) zijn geanonimiseerd ("d'un ouvrage") en niet importeerbaar; tijdschriften/intrekkingen uitgesloten. Onbekende auteur → nooit auto-attach (HOLD). Uitgevoerd 2026-11-12: +27 boeken, +28 bans (incl. 1 extra bron bij bestaande Rosenberg-ban) | `--apply` |
| `import-nz-oflc-matches.ts` | `data/nz-oflc/stage0-confirmed-2026-11-19.json` (vastgepinde book_ids; reviewlijst `data/nz-oflc/review-matches-2026-11-19.md`) | NZ Classification Office-register ("Books banned in Aotearoa" PDF, 1.282 titels, GEEN auteurkolom → titel-only import onveilig, ook gevoelige 'Objectionable'-titels). Alleen attach van 4 door de eigenaar bevestigde matches aan bestaande boeken (IPT 1972–1992). Uitgevoerd 2026-11-19: +4 bans, 0 nieuwe boeken | `--apply` |
| `build-russia-fsem-stage0.ts` → `import-russia-fsem-full.ts` | officiële minjust-export `exportfsm.csv` (volledige FSEM, #1–#5523) → `data/russia-fsem-<datum>.json` | Volledige FSEM, books-only. Stage-0: regel-laag op het materiaal-type ("Книга…" / "Видеоролик…"; brochures = geen boek, ≥49 p. = twijfel) + de gedeelde books-only gate (`extractWithOpenAI`, gecachet in `data/source-research/russia-fsem-llm-cache.jsonl`, ~$0,21 voor de hele lijst); labels book/not-book/doubtful/excluded + rapport `russia-fsem-labels-<datum>.md`. Importer: skip entries die al op een RU-ban staan, groepeer per getranslitereerde titel × auteur, attach alleen bij auteur-compatibele exacte slug-hit, HOLD bij editie-/naamgenoot-/Latijnse-auteur-hits; editor-besluiten in `RESOLVED`. Auteurs: Cyrillisch in name_native, BGN/PCGN display_name, gate-`name_english` nooit geschreven. Uitgevoerd 2026-11-09: 497 boek-entries (404 al aanwezig) → +51 boeken, +88 RU-bans; 108 twijfel niet geïmporteerd. Herdraaibaar voor volgende deltas (idempotent) | `--fetch`/`--llm`/`--pilot=N`; importer `--apply` |
| `build-sbz-register-stage0.ts` → `import-sbz-register.ts` → `import-sbz-register-matches.ts` | SBZ "Liste der auszusondernden Literatur" 1946 + Nachträge 1947/48/53 (polunbi.de-transcriptie Olaf Simons, via Wayback; gitignored `data/sbz/raw/`) | **REGISTER-laag** (`register_lists`/`register_entries`, migratie 20261110100000): zeer grote historische lijsten als lean entries — géén boek/auteur-rijen, geen enrichment; pagina's `/registers/[slug]/[letter]`. Telling staat naast distinct-books, nooit erin opgeteld. Stage-0 parseert `<p class="lit">`-regels (book/blanket/group/periodical/xref/rescission). Tier (a): exacte titel-slug + auteur-check (incl. lev≤1-varianten) → DD-ban via `commitNewBanForBook` + `matched_book_id`. Read-only overlap: `_audit_sbz_register_overlap.ts`. Uitgevoerd 2026-11-10: 34.437 register-rijen (31.412 boeken), +156 DD-bans. Template voor de volgende grote lijst | `--apply` |
| `build-turkey-2027-stage0.py` → `import-turkey-2027.ts` | Turkish Publishers Association reports 2013–2025 + Susma24 → `data/turkey-bans-2027-01-02.json` (held rows in `-held.json`) | TR court bans, prison refusals and Law 1117 restrictions; match-before-create + author check, existing TR ban within a year only gets extra sources. Run 2027-01-02: +156 books, +192 bans | `--apply` |
| `import-turkey-muzir-gazette.ts` | Resmî Gazete notices of the Law 1117 board 2018–2025 (inline) | Adds the gazette as source to existing TR `restricted` bans and sets the notice date; creates no books. Run 2027-01-02: 29 notices, 50 ban links | `--apply` |
| `import-manual-sets.ts` | `data/manual-sets-2026-12-19-{asia,mena}.json` (hand-gecureerd: AAN/Amu TV Afghanistan, Asia-Plus Tadzjikistan, RFA/DVB Myanmar, RFA China/Vietnam, Cambodia Daily; AFTE Egypte, ArabLit Koeweit, CHRI Iran 2019) | Generalisatie van `import-ddr-censorship.ts`: rijen dragen eigen `country_code`, elke bron een kort letterlijk fragment (vooraf tegen de ruwe paginatekst gecontroleerd). Treffer met al een ban in dat land → SKIP; auteur-mismatch → HOLD; rijen zonder auteur wachten in `data/manual-sets-2026-12-19-held-no-author.json` (commit-lib eist een auteur). Optionele rijvelden: `title_native`, `is_blanket_works` (auteursniveau-rij "<Auteur> — All works"), `book_id` (pin). **Noord-Korea** (`data/manual-sets-2026-12-20-kp.json`, 2026-12-20): geen titellijst beschikbaar (alles wat de staat niet uitgeeft is verboden), dus alleen titel-/oeuvregebonden handelingen uit wetenschap, VN/overheid en RFA — Eunghyang 1946, Mokmin simseo 1967, Im Hwa + Yi Tae-jun (alle werken, 1953), North Korea Confidential 2017, Puyi 2012, Morimura 2014: +6 boeken, +7 bans (KP 6 → 13). Afgevallen sporen + bevindingen over de drie bestaande bronloze KP-rijen (Bijbel-jaar 1948, twee overlopersmemoires) in `data/manual-sets-2026-12-20-kp-held.json` **Chili** (`data/chile-librosprohibidos-2026-12-22.json`, librosprohibidos.cl, alleen feiten, eigen beschrijvingen; vastgehouden in `…-held-2026-12-22.json`; 2026-12-22): +89 boeken, +102 bans (CL 17 → 119) | `<seed>... --apply` |
| `ocr-hungary-mek.py` → `build-hungary-mek-stage0.ts` → `import-hungary-mek-register.ts` | MEK (OSZK) scans of the Hungarian Prime Minister's Press Department lists I–IV 1945–46 (`data/source-research/hungary-mek/*.pdf`, gitignored-size; `nem jogvédett`); lists I (16202) and IV (16258) re-OCR'd with tesseract-hun (`<id>.ocr.txt`), II/III use the MEK text layer → `data/hu-mek/stage0-<datum>.json` | Denazificatie-register `hu-1945` (framing denazification, nooit bij de bans): 3.812 boeken + 393 periodieken, zonder pamfletten/beschadigde OCR. Entries tonen een melding dat I/IV machine-gelezen zijn. Tier-(a)-koppeling aan bestaande boeken: `import-hungary-mek-register-matches.ts` (slug + achternaam; 7 gekoppeld) | `--apply` |
| `fetch-habsburg-catalogus-pages.py` → `transcribe-habsburg-catalogus-llm.ts` + `ocr-habsburg-catalogus.py` → `build-habsburg-catalogus-stage0.ts` → `import-habsburg-catalogus-register.ts` (**geïmporteerd 2026-12-22**) | Habsburgse *Catalogus librorum prohibitorum* 1774 → REGISTERlaag (`at-1774`), eigen transcriptie van de PDM-scan van de Wienbibliothek (IIIF `/i3f/v20/1444087/`; **niet** de Fulda-kopie — robots.txt verbiedt alles — en nooit Bachleitner/Kasseler). Ruwe scans/tekst gitignored in `data/source-research/habsburg-catalogus-1774/` → `data/at-catalogus-1774/stage0-<datum>.json`. Vision-model = primaire tekst, tesseract = controle (jaartallen, verzonnen/ontbrekende tekst); tesseract alleen is te slecht. Geen banjaar per titel: `ban_year` NULL, nooit "verboden in 1774". Stand 2026-12-22: 355 pagina's, 4.718 regels (3.940 boeken, 83 periodieken, 2 totaalverboden, 691 verwijzingen); importer neemt 3.563 mee en houdt 464 gemarkeerde regels achter (`--include-flagged` neemt ze wel). Koppeling met `books` doet de importer niet; `_audit_habsburg_catalogus_match.ts` (read-only) geeft alleen 10 strikte treffers. Met de hand gecontroleerd: 200 entries = 182 bestaande boeken (`data/at-catalogus-1774/matches-<datum>.json`); `import-habsburg-catalogus-register-matches.ts` (dry-run → `matches-plan.md`, `--apply` geeft per boek een ongedateerde AT-ban, idempotent op de bron-URL) is **toegepast 2026-12-22**: 182 AT-bans, 200 entries gekoppeld | `--apply`: 1 lijst + 3.563 entries (`entry_count` 3.492 = boeken + totaalverboden). Sleutel = scanpagina + positie, dus tekstcorrecties en vrijgegeven rijen werken bij i.p.v. te dupliceren |
| `build-index-1938-stage0.ts` → `clean-index-1938-llm.ts` → `import-index-1938.ts` | Index Librorum Prohibitorum, editie 1938 (archive.org `index-librorum-prohibitorum-1938`, publiek domein; gitignored `data/index-1938/`) | Alleen werken met uitsluitend decreten 1877–1938 (oudere zitten al in de 1877-import). Stage-0 parseert `Achternaam, Voornaam. Titel. Decr. …`; LLM-opschoning (gpt-6-luna, ~$0,02); importer: auteur = gedrukte naam (LLM-naam alleen als hij met dezelfde letters begint), parser- en LLM-jaar moeten kloppen, elke titel door `matchExistingBook` + auteur-gelijkenis (hits → `overlap-decisions-<datum>.json`: skip/attach/new). Uitgevoerd 2026-11-12: +381 boeken, +7 'alle werken', +234 auteurs, +389 VA-bans; 63 rijen vast (zie `data/index-1938/import-plan-*.md`) | `--apply` |

**Vuistregel:** JSON met standaard government-bans → `import-africa` als template ·
school/library challenges → `import-nipissing` · bans bij bestaande boeken → `add-ala-2025`.

---

## 2. Dedup-detectie (vinden)
Detectie en wijziging zijn gescheiden: `_audit_*` is read-only en levert een worklist
die een merge-script daarna inleest.

| Script | Doet |
|---|---|
| `_audit_paren_suffix_dupes.ts` | "Titel (suffix)"-dubbele boeken → `data/paren-suffix-dupes.json` (input voor `merge-paren-suffix-dupes.ts`) |
| `_audit_same_author_title_dupes.ts` | Same-author boek-dupes met genormaliseerd-identieke titel (`&`↔`and`, interpunctie, hoofdletters, diacritics, unicode-bewust) → `data/same-author-title-dupes.json` (exact, merge-ready voor `merge-paren-suffix-dupes.ts`) + `.md` met een NEAR-tier (subtitle/serie, review-only). Sluit placeholder-auteurs (Anonymous/Various/…) uit. Ving de "Pride: …& Community" vs "…and Community"-klasse die paren-suffix miste |
| `_audit_split_authors.ts` | **Staande** detector voor de "Lastname, Firstname."-catalogus-split (parser-bug `src/lib/wikipedia/parser.ts:567`, gefixt 2026-05-18). Draait live op de DB: single-token auteursnamen (optioneel met bron-punt) → clusters = boeken met ≥2 fragmenten; boeken met precies één fragment gaan in een zwakke tweede bucket (mononiemen als "Homer"/"Colette" wonen daar ook). Merk per rij: `SHARED` (book_count>1 → **unlink** van dit boek, nooit hernoemen) vs `EXCLUSIVE` (book_count=1 → veilig hernoemen). `--md` schrijft het review-document. Bestand was tot 2026-08-24 wel gecatalogiseerd maar nooit gecommit; `data/hk-split-authors-review.md` is de bevroren 2026-05 snapshot, `data/split-authors-review-<datum>.md` de actuele run |
| `_audit_volume_dupes.ts` | Same-author **reeks-deel**-dupes: zelfde reeksnaam + zelfde deelnummer, anders geschreven ("Attack on Titan 10" / ", Vol 10" / ". 10" — de TXFTRP-import maakte er tot 3 per manga-deel). Andere tekst ná het nummer (ondertitel, "Part 1/2", "(Spanish Edition)") → FLAGGED, nooit gepaard. `--ids-file=` scoopt op een import. → `data/volume-dupes.json` voor `merge-paren-suffix-dupes.ts --file=` |
| `_audit_honorific_author_dupes.ts` | Honorific-twin auteurs (Ustaz/Haji-prefix) → input voor `merge-honorific-author-dupes.ts` |
| `_audit_mojibake_authors.ts` | U+FFFD-corrupte auteursnamen (draai vóór nieuwe KDN-batch) |
| `_audit_truncated_titles.ts` | **Staande** detector voor afgekapte/generieke import-titels → `data/truncated-titles-audit.md`. Vijf buckets: TRUNCATED (dangling lidwoord/voorzetsel-staart of hangende interpunctie — "On the" #13397, de Berlin-1938 "… Frankfurt a"-klasse), ELLIPSIS ("…"-staart, review), INVERTED ("Week, The", de-inversie-kandidaten), PERIODICAL (Publisher/Printer-clausule met magazine/newspaper/issue-dated markers of issue-shaped titel — out-of-scope, delete-precedent `archive/delete-kdn-periodicals.ts`), GENERIC (één-woord-titel zonder ISBN/OL/desc-corroboratie, review-only). Corroboratie-gate onderdrukt de "Carry On"-klasse; CJK-romanisatie en Duitse scheidbare werkwoorden zijn uitgezonderd. Draai na elke import uit fixed-width/gazette-bronnen. Herstel via geguarde one-off (sjabloon `archive/_fix_truncated_generic_titles.ts`): titelwijziging = altijd `book_slug_aliases`-rij voor de oude slug |
| `_audit_cross_script_dupes.ts` | Cross-script auteur-twins: niet-Latijnse auteur die een bestaande Latijnse auteur dubbelt (name_english-match of identieke bio) → fold via `merge-cross-language-dupes.ts`. Draai ná elke vreemdtalige ban-import (FSEM/KDN/Iran). Under-count: name_english is schaars |
| `_audit_spanish_edition_dupes.ts` | **Latin-script** cross-language boek-dupes die `_audit_cross_script_dupes` mist: een vertaalde editie (Spaans/Frans-getiteld) van een werk dat al onder de Engelse titel staat. Gate = Spaanse titel + `original_language='en'` (de importer stempelt de taal van het Engelse *werk*) + zelfde-auteur Engelse rij → input voor de curated lijst in `merge-spanish-edition-dupes.ts`. Heuristiek over-telt (genuine `es/fr/it`-werken); handmatig filteren |
| `_audit_cross_language_dupes.ts` | **Staande, taal-agnostische** same-work-different-language boek-dupe-detector (auteur-sibling-methode) — vangt wat token-detectors structureel missen ("cook book"≠"cookbook", "Mon Combat"≠"Mein Kampf") en wat `_audit_spanish_edition_dupes` (alleen Spaans) niet dekt. Paart elk foreign/NULL-taal boek met same-author EN/NULL-boeken; signalen: genormaliseerde + **spatieloze** titel-gelijkheid, near-identical spelling (edit ≤2, volume/sequel-guards), `title_english_meaningful`-match (ook tem↔tem), `first_published_year`±2 → drie buckets in `data/cross-language-dupes-review-<datum>.md`: STRONG (merge-kandidaat), WEAK (review), WARNING (zelfde onderwerp, ánder werk — titel citeert andermans complete werktitel, de Mein-Kampf-kritieken-klasse: nooit mergen). Bevestigde paren gaan per case in `merge-cross-language-dupes.ts` |
| `check-dupes.ts` | Ad-hoc: print info voor een **hardcoded** sluglijst om te beoordelen óf het dupes zijn. Schrijft niets |

> Detectoren **vinden**, merge-scripts **voeren uit**. Draai altijd eerst de audit.

> **Ingest-doctrine — vreemdtalige imports.** Een one-off importer matcht op
> titel-slug + pg_trgm en mint daardoor een **nieuwe** boekrij voor een vertaalde
> editie (de Spaanse titel matcht de Engelse canonical niet) — de bron van de
> cross-language dupe-klasse. De gedeelde LLM-pipeline (`src/lib/imports/verifier.ts`)
> vangt dit nu af via een cross-language tier op `title_english_meaningful`, maar
> CSV-one-offs (`import-pen.ts`) hebben dat signaal niet. **Verplicht na élke
> import met mogelijk vreemdtalige titels:** draai `_audit_cross_script_dupes.ts`
> (auteurs) én `_audit_spanish_edition_dupes.ts` + `_audit_cross_language_dupes.ts`
> (boeken), en fold de bevestigde hits via de bijbehorende merge-scripts. Dit is
> het staande vangnet, niet optioneel.
>
> **Automatisch vangnet (sinds 2026-07-01):** de boek-editie-variant draait nu ook
> als drift-metric `cross-language-edition-dupes` in `audit-integrity.ts` (baseline
> 12 = ruisvloer van genuine `es/fr`-werken bij tweetalige auteurs). Draait
> standalone én aan het eind van `enrich-all`, dus een import die de klasse
> herintroduceert WARN't vanzelf — ook als het bespoke script vergat te matchen.
> De handmatige `_audit_*`-run blijft de fijnmazige lijst voor het curated mergen.

---

## 3. Merge (samenvoegen)
**Doctrine** (referentie: `merge-paren-suffix-dupes.ts`; zie memory "Merge order: DELETE
dupe before enrich on unique fields"): KEEP = canoniek, DROP = duplicaat. Per paar:
1. Verrijk KEEP's NULL-velden uit DROP (KEEP-set wint).
2. Migreer bans + reason/source-links (of `book_authors` + author-FK's bij auteur-merge).
3. DELETE DROP — CASCADE ruimt de rest op. Idempotent: DROP al weg = no-op.

### Boek-merges
| Script | Scope | Bijzonder | Flag |
|---|---|---|---|
| `merge-paren-suffix-dupes.ts` | **Generiek, data-gedreven** | Leest paren uit `data/paren-suffix-dupes.json` (`--file=` override). **Referentie-implementatie — start hier.** | `--apply` |

Afgeronde hardcoded boek-merges (orwell-1984, iran-duplicates) staan in `scripts/archive/` als sjabloon.

### Ban-merges (dezelfde boek, dubbele ban-rij)
Twee `bans`-rijen op één boek die hetzelfde event zijn, niet twee boeken. Doctrine: KEEP behoudt de canonieke institution-string; union van `ban_source_links` + `ban_reason_links` (on conflict do nothing), enrich KEEP's NULL-velden, DELETE DROP. KEEP's UNIQUE-key (`bans_unique_per_scope`) wordt nooit gemuteerd → geen conflict.
| Script | Scope | Bijzonder | Flag |
|---|---|---|---|
| `merge-institution-variant-dupes.ts` | **Generiek, data-gedreven** | Dedupt op genormaliseerde institution-**core** (`normalizeInstitution`: strip filler public/school(s)/district/isd) binnen jaar±1. KEEP = langste institution-string. Veiligheidsrail: clusters met jaar-spanning >1 worden **geflagd, niet gemerged**. **Start hier voor institution-spellingsvarianten.** | `--apply` |

Afgeronde hardcoded ban-merges (multiyear-pen: doorlopende PEN-ban over meerdere
jaarindexen; marlon-bundo-broward: sjabloon voor één-paar ban-merge) staan in `scripts/archive/`.

### Auteur-merges
| Script | Scope | Bijzonder | Flag |
|---|---|---|---|
| `merge-honorific-author-dupes.ts` | Hardcoded paren | Maleisisch import-artefact. Migreert `book_authors` + author-FK-tabellen | `--write` |
| `merge-cross-language-dupes.ts` | Hardcoded paren (auteur + evt. boek) | **Cross-script dupes** uit vreemdtalige ban-imports. Foreign DROP levert ALLEEN ban + URL-alias + taal-neutrale velden (datums/land/IDs); nooit name/title/`original_language`/description (= vertaling, niet het origineel). Boek mee-mergen alléén als het dezelfde *work* is. Input: `_audit_cross_script_dupes.ts` | `--apply` |

Afgeronde één-paar auteur-merges staan in `scripts/archive/`: `merge-vs-naipaul-authors.ts`
(V. S. Naipaul-dubbel, introduceerde óók `author_slug_aliases` + de alias-fallback op de
author-pagina, sjabloon voor "merge + dropped-slug-redirect") en
`merge-various-placeholder-authors.ts` (aggregaat-placeholder "Various" #7243 → "Various
Authors" #455; sjabloon voor placeholder-merges die bewust géén persoons-identiteitsvelden
meekopiëren).

**Vuistregel:** generieke boek-dupes → vul `data/paren-suffix-dupes.json` + draai
`merge-paren-suffix-dupes.ts` · eenmalig bijzonder geval → kopieer het dichtstbijzijnde
hardcoded sjabloon uit `scripts/archive/` · auteur-dupes → `merge-honorific-author-dupes.ts`.

> ⚠️ `books.isbn13 UNIQUE` (e.a.): verwijder DROP vóór KEEP enrich't op een uniek veld.

---

## 4. Enrichment
Vullen van ontbrekende velden op bestaande records. **Veel `-gpt`/`-v2`-varianten — let op deprecaties.**

### Parallelle verrijking (zit in `enrich-all.ts`)
De orkestratie is **niet** een los script maar **Fase 1 van `enrich-all.ts`**:
het draait de drie disjuncte gratis-harvesters (`enrich-ol-harvest`,
`enrich-gb-harvest`, `enrich-native-titles`) **gelijktijdig** als losse
processen, daarna sequentieel de rest (covers-v2, gutenberg, archive,
descriptions, GPT), en sluit af met de confidence-auditor + before/after-rapport.
Procesisolatie = gratis graceful per-bron-skip: een quota-stop (gb 429 →
`GbQuotaError`) of crash in één bron breekt de andere twee niet af. Elke bron is
al skip-cached (only-when-NULL + `*_checked_at`) en checkpoint-baar (cursor) →
een onderbreking herverwerkt nooit een afgeronde rij. nohup-veilig:
`nohup npx tsx --env-file=.env.local scripts/enrich-all.ts --apply &`.
CourtListener doet **niet** mee: dat is een render-time live feed
(`src/lib/courtlistener.ts`), geen per-boek-kolom.

| Script | Doet |
|---|---|
| `enrich-all.ts` | **Master-pipeline.** Fase 1 = parallelle gratis-harvest (ol/gb/native-titles concurrent — verving de oude sequentiële `enrich-isbn` + covers-continuous first-pass), Fase 2 = sequentieel covers-v2 + gutenberg + archive + descriptions-v2 + GPT. Wrapt alles in een before/after coverage-snapshot + confidence-rollback. Flags: `--apply`, `--free-only`, `--no-gutenberg`, `--no-archive`, `--gpt-limit=N`, `--native-limit=N`, `--threshold=`, `--heartbeat=N` (statusregel elke N s in het hoofdlog — Fase 1 toont de laatste logregel per nog-lopende harvester, Fase 2 een levensteken met verstreken tijd; default 60) |
| `enrich-status.sh` | **Read-only status-check** van een lopende (of laatste) `enrich-all`-run vanuit een tweede terminal: draait-hij-nog + per-harvester laatste logregel + tail van `data/enrich-all.log`. `-f [sec]` = live verversen |
| `enrich-coverage-snapshot.ts` | Read-only coverage-meting (isbn13 / cover / description / native-title-non-EN) via `count(head:true)` (1000-row-cap-veilig). `--snapshot=<path>` schrijft JSON. Exporteert `captureCoverage()` (gebruikt door enrich-all) |
| `enrich-coverage-report.ts` | Rendert het before/after-rapport (`data/enrichment-coverage-report-<date>.md`) uit twee snapshots + de run-manifest + `confidence.json` |
| ~~`enrich.ts`~~ | **Gearchiveerd** (`scripts/archive/enrich.ts`, 2026-07-01) — de oude seed-achtige enrichment-harness, volledig vervangen door `enrich-all.ts` + de `enrich-*` component-scripts |
| **Descriptions** | |
| `enrich-descriptions-v2.ts` | 2e-generatie CLI — **voorkeur voor nieuwe runs**. v1 (`enrich-descriptions.ts`) is verwijderd 2026-06-11; `/api/admin/enrich/run` draait in-process op v2 |
| `enrich-descriptions-continuous.ts` | Continu missende `description_book` vullen; tracking in `description_search_attempts` |
| `enrich-descriptions-gpt.ts` | GPT-fallback voor wat OL/Google Books niet vond |
| `enrich-ban-descriptions-gpt.ts` | GPT: concrete `description_ban` per boek |
| `enrich-censorship-context-gpt.ts` | GPT: `censorship_context` waar die ontbreekt |
| `verify-censorship-context.ts` | **Bronverificatie van `censorship_context`** (de AI-geschreven censuurgeschiedenis). Per boek: beweringen uit de oude tekst → OpenAI `web_search` (URL telt alleen als de tool hem teruggaf en hij niet op de weigerlijst staat) → pagina zélf ophalen (HTML, PDF via `pdftotext`, `--firecrawl` voor botwalls) → citaat alleen geaccepteerd als het **letterlijk op de pagina staat** → herschrijving uit alleen die citaten → code-toets (elk getal in het citaat, elke naam op de pagina, geen relatieve tijd) + entailment-check + vergelijking met ban-rijen en `description_ban` (tegenspraak = afwijzing). Deterministische poorten in `src/lib/censorship-context-verify.ts` (+ vitest). Zonder `--apply`: alleen JSONL-checkpoint + reviewrapport in `data/`. `--apply`: goedgekeurd → nieuwe tekst + `censorship_context_sources` + status `source_verified` (oude tekst naar `censorship_context_unsourced`); afgewezen → alleen `checked_at` + `check_note`. `--with-ban-text` neemt ook de beweringen uit de verborgen bantekst (`description_ban`) mee en pakt boeken met bantekst maar zonder geschiedenis: er komt per boek één tekst met bron, opgeslagen als geschiedenis. `--from-sources`: heeft de eigen tekst niets controleerbaars, dan wordt er niet gevalideerd maar uit gevonden passages geschreven (zoekronde krijgt alleen de landen uit de ban-rijen mee, geen jaren of redenlabels; zelfde poorten en status). `--hold=slug,…` houdt bij `--apply` tegen wat de review afkeurde; `--recheck` neemt ook teksten met een eerder oordeel. Stand 2026-11-11: 145 gepubliceerd (top 300 op bezoek afgerond); tegenspraken met ban-rijen staan in `data/ban-row-conflict-leads-2026-11-11.md`, bij de review 1 op ~25 goedkeuringen onjuist of onduidelijk → **nooit `--apply` zonder het rapport te lezen**. Flags: `--ids-file=` (volgorde blijft; `data/censorship-context-worklist.json` = op bezoek gesorteerd), `--slugs=`, `--limit=`, `--concurrency=`, `--out=<tag>`, `--firecrawl`, `--report-only`. Gemeten 2026-11-11: 10/30 gepubliceerd, 18 goedkeuringen met de hand nagelopen zonder fout, ~$0,045/boek. **Altijd eerst dry-run + rapport-review**; staart (registerrijen) levert ~0 op |
| `verify-ban-text-records.ts` | **Recordcontrole van `description_ban`** (alleen dry-run, triage): gratis voorfilter in code (elk getal, elke datum, elke naam en elke reden moet in de eigen ban-rijen/notities staan) + beweringencontrole met klein model. Toetst aan ónze records, niet aan de buitenwereld. Gemeten op 200 teksten: ~10% komt erdoor en dat zijn herhalingen van een notitie die de pagina al toont; ~de helft daarvan beweert een "official reason" op basis van alleen een redenlabel. Besluit 2026-11-11: recordteksten worden niet gepubliceerd; veelbezochte boeken gaan via `verify-censorship-context.ts --with-ban-text`. `--models=fast,strong`, `--ids-file=data/ban-text-worklist.json` |
| `enrich-descriptions-consensus.ts` | Recovery via **cross-model consensus** (GPT-4o-mini + Gemini-2.5-flash + judge) voor boeken die de v2-ladder niet kon gronden maar de modellen wél kennen; schrijft `description_source_type='ai_consensus'` (eigen tier, geen geciteerde bron). UNKNOWN/onenigheid → rij blijft onaangeroerd. Valideer eerst met `validate-consensus-descriptions.ts` |
| `enrich-descriptions-websearch.ts` | **Web-gesourcete descriptions** voor rijen waar de v2-ladder leeg op liep. `--mode=altisbn`: GB/OL **per ISBN** (incl. het nooit eerder geprobeerde `bookshop_isbn13`); guard-rejects verklikken foute Bookshop-deeplinks. `--mode=search`: Gemini-grounded site-zoektocht (hergebruikt `gemini-cover-search`) → `extract-description-from-page` (JSON-LD/og/meta; Firecrawl-fallback bij botwalls — bookshop.org & goodreads 403'en plain fetches). Alles door gpt-4o-mini judge+groom (nooit letterlijke marketing-copy); schrijft `llm_grounded_single` + canonieke bron-URL, status `default`. Flags: `--mode=`, `--lang=`, `--limit=`, `--slugs=`, `--apply`. Rapport + JSONL-checkpoint in `data/` = resumebaar. **Altijd eerst dry-run + report-review** |
| **Covers** | |
| `enrich-covers-continuous.ts` | Continu missende covers; tracking in `cover_search_attempts` |
| `enrich-covers-v2.ts` | Re-try van eerder gefaalde cover-searches (ladder incl. taal-gematchte Wikipedia-stap `wikipedia_lang` met auteur- en adaptatie-guards; heropent boeken met non-EN `original_language` die die stap nog niet probeerden) |
| `enrich-covers-websearch.ts` | **Websearch-covers** voor boeken die de GB/OL/wiki-ladder mist (generalisatie van de HK/KDN Gemini-pilot, git 329b635): Gemini-grounded site-zoektocht → og:image-extractie (zuinige Firecrawl-fallback bij botwalls) → fnac-search-fallback (PT) → mirror naar `book-covers`-bucket → vision-verificatie per kandidaat. Flags: `--country=XX`/`--slugs=`/`--book-id=`, `--lang=` (batch-taal bij NULL `original_language`), `--limit=`, `--apply` (schrijft alléén `looks_right`). Rapport + montage-HTML in `data/`, JSONL-checkpoint = resumebaar. **Altijd eerst dry-run + montage-review** |
| `enrich-russia-recognizable.ts` | → `scripts/archive/` (afgeronde FSEM-subset pass) |
| **Auteurs** | |
| `enrich-author-bios.ts` | Bios via Wikipedia (incl. `--photos-only`) |
| `enrich-author-ol.ts` | **Long-tail bio/birth-year/death-year via OpenLibrary Authors API** voor auteurs die Wikipedia miste. Exact-key: leidt de OL-author-id af uit de work-records van de eigen boeken (naam-search + gedeelde-titel-fallback). Vult ook `name_native` uit een niet-Latijns `alternate_name`. Foto's blijven bij v2; sticky via `ol_checked_at`. Draai ná enrich-author-bios.ts |
| `enrich-author-photos-v2.ts` | 2e-pass foto's voor auteurs zonder Wikipedia-hit |
| `enrich-kobo-links-site.ts` | **Tier 2** na `enrich-kobo-links.ts`: lost de sticky-missers op via Kobo-site-zoek (Firecrawl-scrape; Rakuten-feed mist agency-priced Big-5 ebooks = juist de beroemde titels). Zelfde guards (`scripts/lib/kobo-match.ts`), ban-count-volgorde, 1 scrape/boek — draai voor de top, niet de hele tail | apply |
| `enrich-kobo-links.ts` | Vul `books.kobo_url` (kaal Kobo-product-URL, affiliate-wrap gebeurt render-side) via Rakuten Product Search API (mid=37589); keyword = hoofdtitel + auteur-achternaam, title-token-guard ≥60%; sticky via `kobo_checked_at` + `--stale-before`. Vereist `RAKUTEN_CLIENT_ID/SECRET/SID` in .env.local | apply |
| `enrich-author-links.ts` | Vul `authors.wikidata_id/website_url/social_links` uit Wikidata (P856 site, P2002/P2003/P2013 social, P214 VIAF); namesake-gated op `birth_year` (P31=Q5 + P569-jaar). Drijft de Person `sameAs` (entity-authority) + zichtbaar link-rijtje in de hero. Sticky via `links_checked_at`; top-N op bans via `--candidates` |
| `enrich-author-native-names.ts` | **`authors.name_native` (+ `original_language`/`wikidata_id` waar NULL) uit Wikidata** voor auteurs met een niet-Latijns-schrift-naam ("Mo Yan" → 莫言) — hero-h2 + Person `alternateName`, spiegel van `enrich-native-titles`. Namesake-gates ruimer dan enrich-author-links omdat veel dissidente auteurs geen `birth_year` hebben: stored-qid \| P569-jaar \| P800-werk-labelmatch \| reverse-P50-werkzoek. Naam uit P1559 (Latijnse P1559 = Wikidata-fout, genegeerd) → label via P103/P1412→P424 → boek-taal → `--lang=xx`-fallback (alleen ná de entity-eigen taal); zh-spaties/interpunctie getrimd; Latijnse uitkomst = review-only (kolom-doctrine). Scope verplicht: `--country=XX` of `--author-ids=`. Schrijft `data/author-native-names-<date>.md` | apply |
| **Titels (meertalig)** | |
| `enrich-original-language.ts` | Backfill van `books.original_language` (Wikidata/heuristiek); review-uitvoer gaat door `apply-original-language-fixes.ts` | apply |
| `apply-original-language-fixes.ts` | Past de geverifieerde verdicts van de original-language review toe | apply |
| `apply-manual-native-titles.ts` | Past hand-gecureerde `title_native`-correcties toe (kleine curated lijst, buiten de Wikidata-pipeline om) | apply |
| `enrich-native-titles.ts` | **`title_native` + `title_native_script` voor anderstalige boeken die onder hun Engelse/vertaalde titel staan** (bv. "Doctor Zhivago" → "Доктор Живаго"). Bron Wikidata (CC-0): `wbsearchentities` (titel + zonder leidend lidwoord) → hard-gate op P31=written-work **én** P50-auteur-match (incl. aliassen/pseudoniemen); P364 wordt NIET als gate gebruikt (vaak leeg). Native titel uit `P1476@origlang` of label. Raakt `title`/`slug` nooit; niet-Latijnse transliteratie blijft NULL (review-gated, vlag in reviewbestand). Idempotent (`.is title_native null`-guard). **Sticky miss-stempel** `native_title_checked_at` (cf. `isbn_checked_at`): bij `--apply` worden hits én definitieve misses (no-search-hit / no-confirmed-work-match) gestempeld; kandidaten-query slaat rijen over die < `--recheck-days` (default 90) geleden gecheckt zijn, transient search-errors blijven ongestempeld, `--book-ids` omzeilt het venster. Ranking op `distinct_countries`. Schrijft `data/native-title-enrichment-<date>.{json,md}`. `--limit` / `--offset` / `--lang=xx` / `--book-ids=` / `--recheck-days=N` / `--apply` | apply |
| **Identifiers / overig** | |
| `enrich-isbn.ts` | Missende `isbn13` via OpenLibrary + Google Books |
| `enrich-orphan-years.ts` | Verifieert "placeholder-year" wezen (Class C: `first_published_year` == vroegste ban-jaar, geen isbn13/work_id — importer heeft het jaar vermoedelijk op het ban-jaar gedefault) tegen OL's work-level `first_publish_year`. Dubbele guard (auteur-overlap **én** bidirectionele titel-match) vóór accept; bij match backfill van work_id + isbn13 (UNIQUE-safe) en confirmed/corrected jaar. Geen match = onaangeroerd op de watchlist (`data/placeholder-year-review-2026-06-29.md`). Her-draaibaar na imports die jaren op ban-jaar defaulten. `--limit` / `--apply` | apply |
| `enrich-gb-harvest.ts` | **Gebundelde Google-Books harvester**, **wezen-only** (geen isbn13 én geen work_id): één GB-call per boek vult isbn13 + cover_url + original_language via title-search (de enige route voor sleutelloze boeken). GB is ~1.000 queries/dag. Logt year/categories/pages/publisher naar `data/gb-harvest-proposals.jsonl` (niet geschreven). Resumebaar; draait via launchd |
| `enrich-ol-harvest.ts` | **Exact-key OL harvester** (gratis tegenhanger van gb-harvest, géén dagcap): voor *keybare* boeken (work_id óf isbn13) haalt het cover, `first_published_year` (uit work `first_publish_date` — de enige bron hiervoor) en sibling-ISBN direct uit het OL-record, zónder fuzzy title-search. Title-agreement guard weert vervuilde keys. Disjunct van gb-harvest → mag gelijktijdig draaien. Resumebaar via `data/ol-harvest-cursor.json` |
| `enrich-archive-org.ts` | archive.org identifiers via Advanced Search API |
| `enrich-gutenberg.ts` | Project Gutenberg IDs via Gutendex |
| `enrich-genres-gpt.ts` | GPT genre-enrichment (lege `genres`) |
| `enrich-genres-retry-gpt.ts` | Retry-pass voor wat gpt-4o-mini niet plaatste |
| `enrich-reasons.ts` | Vult ban-reasons voor rijen zonder bruikbare reason (GPT-4o-mini): alleen-'other' **én** (sinds 2026-09-03) rijen met géén enkele reason-link; rijen met een specifieke reason blijven ongemoeid. Vocabulaire komt uit de `reasons`-tabel (nooit hardcoded — 'blasphemy' stond wél in de prompt maar niet in de DB en verdween stil). Kandidaat-ids worden in SQL bepaald (PostgREST kan geen NOT EXISTS), dus een run laadt alleen wat hij classificeert. Flags: `--class=untagged\|other\|both`, `--book-ids=` / `--ids-file=`, `--limit=N`, `--report=<pad>` (classificeert álle kandidaten + JSON-tweeling), `--grounded-only` (schrijft alléén redenen die de ban-beschrijving zélf noemt, met lexicale verifier op de STATED-regel), `--apply-from=<json>` (schrijft de reviewde beslissingen verbatim, met exact-state guard) |
| `enrich-pending-non-latin.ts` | Backfill non-Latin review-queue items (Model 3 title-velden) |
| `generate-discussion-questions.ts` | Reading-Club discussievragen, **alleen-lege-rijen** vulling (Claude Opus/gpt-4o). ⚠ Voedt de LLM enkel `{title, author}` → geen grounding, hallucinatie-risico (thema's/personen/gebeurtenissen). Gebruik voor *nieuwe* boeken liever `regenerate-discussion-questions-grounded.ts` |
| `regenerate-discussion-questions-grounded.ts` | **Voorkeur** voor reading-club-vragen. Twee modi: `--export` dumpt een gronding-worklist (description_book + auteur-bio + echte ban-records) naar `data/_rc_questions_grounding.json`; `--apply` schrijft hand-geauthorde Engelse vragen uit `data/rc-questions-authored.json` weg mét validatie (telcheck 5–15, Engels-heuristiek, dubbele-vraag-guard) en emit een before/after review (`data/rc-questions-review.md`). Vragen worden gegrond in eigen content geschreven, nooit door een onbewaakt zwakker model. Alle 110 bestaande sets hier 2026-06-15 mee herschreven. `--only=<source>` beperkt tot één track |
| `update-ban-descriptions.ts` | Voegt/updates ban-descriptions voor goed-gedocumenteerde bans |
| **Awards** | |
| `enrich-awards.ts` | Vult de `awards` JSONB op authors (Nobel, author-level via api.nobelprize.org CC0) en books (Pulitzer Fiction/Novel, work-level via Wikidata SPARQL Q833633/Q1155483). Re-fetcht beide bronnen elke run; idempotent (zelfde `(award,category)`-key wordt vervangen, rest blijft). Hand-geverifieerde excludes ingebakken (Faulkner-"A Fable"-collision id 1286, Maus special citation). Matching = genormaliseerd titel+auteur (geen ISBN op Wikidata). Dry-run default; `--apply`. Zie `data/award-overlap.md` + migratie 20260613100000. Re-run wanneer nieuwe award-winnende boeken zijn toegevoegd |

> Voorkeur descriptions = `-v2` / `-continuous`. `-gpt` zijn fallbacks. Let op de DEPRECATED-marker.

---

## 5. Audit & detectie (read-only)
Schrijven **niets** naar de DB; produceren een rapport/worklist. (Dedup-audits staan in §2.)

| Script | Controleert |
|---|---|
| `audit-integrity.ts` | **Staande integriteits-toets** — consolideert de goedkope SQL/regex-detectoren tot één herhaalbare check. Invarianten (image-host, mojibake, boek-zonder-auteur, onmogelijke jaren) → drempel 0, **exit 1** bij overtreding (cron/CI-gate). Drift-metrics (non-person, gedeelde-cover/desc-contaminatie, slug-drift, wezen, cover/description-coverage, landendekking) → vergeleken met `data/integrity-baseline.json`. Vervangt `audit-db.ts` en `check-coverage.ts` (verwijderd 2026-06-11: beide braken op de Supabase 1000-row cap) en `_audit_site_health.ts`. Flags: `--json`, `--verbose`, `--update-baseline`. Dure audits (perceptual-hash, LLM) blijven los — zie footer van het script. |
| `audit-search-same-ban.ts` | **Read-only regressiecheck:** /search past ban-niveau-filters (land, jaar, scope, status, reden) toe op ÉÉN ban-rij, niet op losse boekensets. |
| `audit-traffic-quality.ts` | **Read-only:** verkeerskwaliteit uit de ruwe `pageviews` (laatste N dagen, default 14); ontmaskert bots die `document.referrer` vervalsen. Zie `docs/traffic-spike-2026-11-13.md`. |
| `score-data-quality.ts` | Data-quality classifier over de catalogus |
| `audit-enrichment-confidence.ts` | **Post-batch confidence + auto-rollback** voor een `enrich-all.ts`-run (laatste fase) (read-only; `--apply` reverteert, CSV-backup vooraf). Native-titels: scoort elke geschreven proposal uit de review-JSON op namesake/leidend-lidwoord-risico (−0.5 geen auteur-gate, −0.2 leidend lidwoord) en reverteert <`--threshold` (default 0.5) — reverteert alléén rijen waarvan `title_native` nog gelijk is aan de proposal (nooit een latere handmatige edit). ISBN/cover: structurele her-verificatie van de this-run writes (`--since=<ISO>`) op host-allowlist + dup-collision. ISBN/cover-semantiek zit al hard-gated vóór de write, dus de echte rollback-waarde zit bij native-titels |
| `audit-scripts-catalog.ts` | Freshness-check van déze catalogus: flag't scripts die niet in `README.md` staan (draait ook als slot van `enrich-all.ts`) |
| `audit-botd-week.ts` | Pre-flight voor de komende week book-of-the-day picks: data-gaten (cover/description/bio/foto) per pick + auteur — drijft de wekelijkse `/botd-week` skill |
| `_audit_index_1877_ocr_names.ts` | **Read-only:** kandidaat-OCR-fouten in auteursnamen en titels van de Index 1877-import (naast de 1938-Index gelegd, onbekende naam, alfabetische volgorde, woordsignalen). Schrijft `data/index-1877/ocr-candidates.json`. Titelsignalen hebben een zeer lage trefkans; namen altijd op de paginascan controleren |
| `archive/_fix_index_1877_split_rows_2026_12.ts` | Eenmalig: banjaren, -acties, titels en auteurs in de Index 1877-import die de paginascan tegenspreekt (verschoven rijen, verkeerde jaartallen, Guerrazzi-dubbel, Conring). Toegepast 2026-12-23; lijst in `data/index-1877-split-rows-2026-12-23.md`. Niet opnieuw draaien |
| `archive/_fix_index_1877_restrictions_2026_12.ts` | Eenmalig: beperkingen ("Donec corrig.", "Nisi …", accolade-decreten) in de Index 1877-import die als gewoon verbod staan, plus 2 verkeerde jaar/actie (79 bans). Toegepast 2026-12-23; lijst in `data/index-1877-restrictions-2026-12-23.md`. Niet opnieuw draaien |
| `archive/_fix_index_1877_three_findings_2026_12.ts` | Eenmalig: drie losse fouten uit de Index 1877-import (toegestaan boek als verbod, Ferus-uitzondering, verkeerde auteur Cadana/Caccini). Toegepast 2026-12-23; lijst in `data/index-1877-three-findings-2026-12-23.md`. Niet opnieuw draaien |
| `archive/_fix_index_1877_clement_2026_12.ts` | Eenmalig: "App. Ind. Trid." in de Index 1877-import staat op 1564, maar is de Index van Clemens VIII (685 bans → 1596), plus 4 latere decreten (689 bans bijgewerkt). Toegepast 2026-12-23; lijst in `data/index-1877-clement-1596-2026-12-23.md`. Niet opnieuw draaien |
| `archive/_fix_index_1877_all_works_authors_2026_12.ts` | Eenmalig: "All works"-records uit de Index 1877-import onder de verkeerde auteur (23 hernoemen, 3 verplaatsen, 1 splitsen, 1 samenvoegen, 1 verwijderen), op de scan gelezen. Toegepast 2026-12-24 (niet opnieuw draaien); lijst in `data/index-1877-all-works-authors-2026-12-23.md`. |
| `archive/_fix_index_1877_missing_authors_2026_12.ts` | Eenmalig: eersteklas-auteurs die de Index 1877-import oversloeg (vooral accolades onder één "1. Cl."), op de scan gelezen: +358 boeken, +359 bans, +338 auteurs, plus enkele herstellingen aan bestaande records. Toegepast 2026-12-24 (niet opnieuw draaien). Lijst in `data/index-1877-missing-authors-2026-12-24.md`, invoer in de `.json` ernaast. |
| `archive/_fix_index_1877_record_errors_2026_12.ts` | Eenmalig: fouten in de Index 1877-import die bij de ontbrekende auteurs opvielen (jaartallen, samengevoegde en verkeerd gelezen namen, dubbele records, `is_blanket_works` op 14 oude "All works"-records). Toegepast 2026-12-24 (niet opnieuw draaien). Lijst in `data/index-1877-record-errors-2026-12-24.md`, backup `data/index-1877-record-errors-backup-2026-12-24.json`. |
| `botd-claim-check.ts` | Read-only claim-check door een tweede LLM (OPENAI_STRONG) op hand-geschreven bios/boekbeschrijvingen tegen de geciteerde bron + onze ban-records; exit 1 bij gevlagde claims — stap 3b van `/botd-week` |
| `_audit_original_language_english.ts` | Canonieke detector voor boeken met `original_language='en'` die vermoedelijk anderstalig origineel zijn (backfill-review; zie `enrich-original-language.ts`) |
| `check-no-desc.ts` | Snelle description-coverage check |
| **Jaren** | |
| `audit-publication-years.ts` | `first_published_year` vs OpenLibrary → review-artifact |
| `audit-impossible-years.ts` | Onmogelijke/verdachte publicatiejaren |
| `audit-author-years.ts` | Onmogelijke birth/death years |
| `verify-years-llm.ts` | LLM-cascade die `first_published_year` verifieert/backfillt voor rijen die OpenLibrary niet kon bevestigen (vervolg op `audit-publication-years.ts`); cache in `data/year-llm-verification.json(l)` (lokaal, niet gecommit) |
| `resolve-proposed-years.ts` | Vervolg op `verify-years-llm.ts`: lost de "unsure"-rijen (zonder OL work-id) op met de OpenLibrary API als derde signaal → `data/resolve-proposed-years.*` |
| **Auteurs** | |
| `audit-non-person-authors.ts` | Author-rijen die geen persoon zijn (uitgevers/comités/…) |
| `_audit_author_bio_contamination.ts` | Classificeert author-bios op contaminatie door `enrich-author-bios.ts` (verkeerd Wikipedia-artikel geaccepteerd: boek/film/band/andere persoon) → `data/author-bio-contamination-audit.md`; apply-zijde: `remediate-author-bios.ts` |
| **Covers** | |
| `audit-covers-for-placeholders.ts` | Google Books "image not available" placeholders |
| `_audit_google_covers.ts` | Degenererende horizontale Google-cover-strips |
| `audit-study-guide-covers.ts` | SparkNotes/CliffsNotes-covers (zie memory study-guide audit) |
| `audit-covers-vision.ts` | Vision-audit + auto-remediatie van title-search-gecontamineerde Google-covers (verkeerd boek / interieurpagina) → `data/cover-vision-audit.*`; recovery-zijde: `recover-nulled-covers.ts` |
| `audit-author-photos-vision.ts` | Vision-audit van auteursfoto's (gpt-4o-mini): portrait / unsure / era_mismatch / not_a_person / unreadable. Herkent geen personen, alleen of het een persoon is en of het tijdperk past. Reviewlijst `data/author-photo-vision-<datum>.md`, JSONL-checkpoint; `--apply` wist alleen not_a_person (+ photo_v2_checked_at). `--ids-file=` voor één importbatch | `--apply` |
| `audit-author-identity.ts` | Read-only: noemt elke bron van een auteur wel díe auteur? Vergelijkt de naam met de Open Library-pagina achter de foto (sterk), de opgeslagen OL/Wikidata-ID's, de Wikipedia-bio-titel en de bestandsnaam van de foto (alleen hint). 2026-10-20: 14 foto's van een andere persoon (bv. Nancy Farmer = Elizabeth Wein), ID's vrijwel schoon | read-only (`--ids-file=`, `--tag=`) |
| `verify-author-photos.ts` | Her-verifieert foto's in de reviewlijst met de strenge foto-regel van enrich-author-bios (eigen Wikipedia-pagina, titel noemt de auteur). Geverifieerd → Good; andere foto op de eigen pagina → Replace (alleen bij 'schone' titel); geen bron → Wrong, tenzij de bestandsnaam de auteur noemt (→ mens). `--from=` hergebruikt resultaten | `--apply` |
| `publish-photo-review-queue.ts` | Bouwt de reviewlijst voor `/admin/authors/photo-review` uit vision-audit-checkpoints (era_mismatch/unsure/unreadable/kunst) → privé storage `admin-data/photo-review.json`; eerdere Good/Wrong-beslissingen blijven bewaard | `--apply` (`--in=a.jsonl,b.jsonl`) |
| `_montage_google_covers.ts` | Visuele preview-montage van Google-covers → `public/cover-montage.html` (altijd checken vóór cover-fixes appliën) |
| `_audit_shared_enrichment.ts` | "Most-popular hit"-contaminatie: covers én descriptions die een titel-search op het verkeerde boek plakte → `data/shared-cover-audit.md`, `data/shared-description-audit.md`, `public/shared-cover-suspects.html` (bron-guard zit in `src/lib/enrich/title-match.ts`) |
| `_audit_ol_title_mismatch.ts` | Sibling van `_audit_shared_enrichment`: vangt het geval waar één boek's `openlibrary_work_id` naar een ánder werk wijst zónder dat een sibling de asset deelt (groepering mist het). Twee-tier (token-overlap + OL-auteur) onderscheidt CONFIRMED van LIKELY_TRANSLATION → `data/ol-title-mismatch-audit.md` |
| `_audit_ol_contamination.ts` | "Poisoned guard"-incident (2026-06-04): herpast de gecorrigeerde OL-guard op elke opgeslagen `openlibrary`-description en bucketet afwijzingen per binding (isbn / work_id / search) → `data/ol-contamination-audit.md`. Read-only. |
| `_audit_wrong_book_blurbs.ts` | Blurbs/banteksten over een **ander boek**: andere auteursnaam in auteursrol, afwijkend jaartal, vreemde openingstitel, genre-botsing → `data/wrong-blurb-candidates.json`. Lage precisie (sterk ~38%, zwak ~10%): alleen werklijst voor handwerk. Read-only. |
| `_audit_ban_record_errors.ts` | Foutpatronen in `bans`-rijen: verbod vóór publicatie, dubbele rijen, tekst zegt "niet verboden", winkelverwijdering als `banned`, ander land in beschrijving, jaar-ophopingen. Kandidaten, geen vonnissen. `--json=`. Read-only. |
| `remediate-ol-contamination.ts` | Schoont de bevestigde "poisoned guard"-contaminatie op: nullt+flagt OL-descriptions die de gecorrigeerde guard afwijst **én** search-bound zijn of een blurb delen over inconsistente titels. Back-upt origineel naar CSV; `--apply` schrijft. (LLM-follow-up `_audit_llm_ol_contamination.ts` → archief: 0 besmet.) |
| **Slugs** | |
| `audit-slugs.ts` | Bestaande slugs vs huidige `slugify()` |
| `filter-nfd-subset.ts` | Filtert slug-audit naar de NFD-bug subset |
| **Descriptions / context** | |
| `_audit_ungrounded_descriptions.ts` | Ongegronde ai-drafted descriptions (read-only sizing) |
| `_audit_wiki_markup_descriptions.ts` | Telt books waarvan `description`/`description_book` nog rauwe MediaWiki-sectiemarkup draagt (`== Heading ==`) die uit het Wikipedia-enrichment-pad lekte. Her-draaibaar na wiki-enrichment-runs |
| `validate-consensus-descriptions.ts` | Read-only recall/false-positive-meting van de cross-model consensus-pijplijn (3 buckets: known/anonymous/target) — draai dit om een scope te vetten vóór `enrich-descriptions-consensus.ts --apply` |

Afgeronde audits/metingen (ban-vs-context-overlap + keep-narrative 2e-pass + steekproef-helpers,
ISBN-winrate-meting, CSAM-red-flags-telling, Nazi-warning-kandidaten,
`_audit_pen_stamped_years.ts` — PEN "ban-jaar als pub-jaar"-stempels vs OL, 836 fixes
toegepast 2026-08-08 via `apply-publication-year-fixes.ts --file=`, review in
`data/pen-stamped-years-audit.md`; de importer-fallback zelf is gefixt in `import-pen.ts`) → `scripts/archive/`.

---

## 6. Cleanup & fixes
Gerichte data-correcties (**schrijven**). Veel zijn one-off (leidende `_` of `_fix_`).

| Script | Doet | Type |
|---|---|---|
| `fix-pen-suffix-collapse.ts` | Splitst PEN-titels met een initialen-suffix (`Tilt (EH)` vs `Tilt (AC)`) terug naar hun echte auteurs: PEN-CSV's (`data/pen-*.csv`) bepalen per staat+district welk boek bij welke ban hoort; MOVE/CLONE/FOLD van bans + ontbrekende auteur-boeken aanmaken (OL-jaar), backup in `data/`. Config-gedreven (`--title=`), idempotent, dry-run default; draai na een nieuwe PEN-batch met collapsed titels | herbruikbaar |
| `cleanup-bans-action-type.ts` | Normaliseert niet-canonieke `bans.action_type` | generiek |
| `cleanup-non-person-authors.ts` | Ruimt non-persoon authors op (uit `audit-non-person-authors.ts`) | gericht |
| `apply-publication-year-fixes.ts` | Past high-conf jaar-correcties toe (uit `audit-publication-years.ts`) | apply |
| `fix-provably-wrong-pub-years.ts` | NULLt `first_published_year` als een US school/bibliotheek-ban (2021+) ≥2 jaar eerder valt (regel in `src/lib/enrich/pub-year-guard.ts`, die ook `enrich-ol-harvest.ts` begrenst). CSV-backup, herdraaibaar. 2026-10-11: 71 boeken | generiek |
| `cleanup-other-cotag.ts` | Strip redundante `'other'` ban-reason van bans die óók een specifieke reason dragen (repareert `enrich-reasons.ts`-artefact); bans met enkel `'other'` blijven | generiek |
| `_fix_cremer_bray_authors.ts` | 2026-10-11: merget auteur-tweelingen Libba Gray→Bray en Andrea Robertson (later pseudoniem)→Cremer (+slug-aliassen, auto-foto weg), corrigeert ISBN/jaar van Wolfsbane/Rise/Going Bovine e.a. | one-off |
| `_fix_magnusson_author_names.ts` | 2026-10-11: herstelt 7 verminkte auteursnamen uit de Magnusson-import (bron-OCR "lgnatiev", afgekapt "E, Carl P.", omgedraaid "Stirling Danie", parser-"Jr."), oude slug → alias | one-off |
| `_fix_magnusson_typo_rows.ts` | 2026-10-20: 6 titel-tikfouten in eigen rijen (Accidential, Compansion, Welcomeome, …) + slug-alias; "lloh. Candice" → Candice Iloh; Jacob's Room to Choose → Hoffman-auteurs | one-off |
| `_fix_bio_source_curid_undefined.ts` | 2026-10-20: 162 auteurs met `bio_source_url=…?curid=undefined` (enrich-author-bios vergat de page-id sinds 2026-06-09) → echte curid via intro-overlap (161), 1 gewist | one-off |
| `_fix_my_kdn_revocations_2026_07.ts` | 2026-11-03: 5 MY-bans → `rescinded`, year_ended 2026, + staatsblad-bron (Pembatalan No. 3/5/6/8 2026, mylaw.my): Akyol *Islam Without Extremes* (2 edities), *Sigandi*, *When I Was a Kid 3*, *Mao Zedong* | one-off |
| `_fix_txftrp_catalogue_noise_2026_11_03.ts` | 2026-11-03: restruis van de Texas-import — 43 titels (ISBD-`/`/`:`, `[large Print]`), ~28 auteurs (`writers X ... []`, omgekeerde/gesplitste namen; rename of merge), 1 video (SVE/Churchill Media) verwijderd | one-off |
| `cleanup-vague-pen-rollups.ts` | Verwijdert vage PEN-aggregaat roll-ups (institution+region NULL, enige bron = generieke `pen.org/book-bans/`) die gedekt zijn door een concrete districtrij zelfde boek/land — **jaar telt niet mee** (revisie 2026-09-01: het roll-up-jaar is zelf niet gesourced, de seed-import vulde `first_published_year + 1`, dus het oude jaar±1-venster hield 265 onverantwoorde rijen vast); keepers zonder concrete dekking (30) en rijen met extra bronnen (14) blijven staan, laatste geflagd voor handmatige review; JSON-backup per run; idempotent — herdraai na elke aggregaat-achtige PEN-import | generiek |
| `cleanup-shared-enrichment.ts` | Apply-zijde van `_audit_shared_enrichment`: nullt cover/description op alle leden van een SUSPECT shared-group; de geguarde enrichers herstellen daarna de rechtmatige eigenaar | gericht |
| `recover-nulled-covers.ts` | Hervindt covers die `audit-covers-vision.ts` nullde: work-cover → edition-covers → ISBN-cover, met dezelfde safety-gates (nooit contaminatie herintroduceren) | gericht |
| `remediate-author-bios.ts` | Apply-zijde van `_audit_author_bio_contamination`: LLM-classificatie (gpt-4o-mini) nullt wrong_entity/wrong_person-bios; CSV-backup per run; deelt skip-cache met `enrich-author-bios.ts` zodat de enricher gerepareerde rijen niet opnieuw vervuilt | gericht |
| `normalize-russia-titles.ts` | RU FSEM Cyrillic-titels: zet `title_native_script='cyrillic'` + BGN/PCGN-transliteratie + `original_language`; raakt canonieke titel/slug niet aan; idempotent | generiek |
| `verify-pen-school-bans.ts` | Grondt PEN-school-bans tegen de upstream Index-bestanden (src#2131/#2068) en zet `bans.confidence='verified'` bij district-match via `titlesMatch()`; title+state-only matches → review, nooit auto | gericht |
| `verify-portugal-years-porbase.ts` | **Read-only** review-tool: verifieert PT Estado-Novo `first_published_year` (na import NULL gelaten) tegen PORBASE (Biblioteca Nacional de Portugal); `fpy` blijft NULL — schrijft een reviewlijst, muteert niets. PT year-verify is nog open | scope/read-only |
| `_scope_fr_otto_bans.ts` / `_scope_fr_wikipedia_bans.ts` | Scope/verken FR ban-bronnen (read-only; Sprint-A Taak 5 FR is nog open) | scope |
| `mark-cover-override.ts` | Markeert cover als handmatige override (clear cover_url) | tool |
| `_fix_bbw_featured_data_2026_09_07.ts` | BBW-2026 pre-flight: #641 *The Ukrainian Night* verkeerde auteur (Mychailo Wynnycky → **Marci Shore**, Yale UP 2017) + jacket-pullquote uit de blurb; #1480 *Lexicon* droeg beschrijving én ISBN van *The Call of the Wild* (Lulu 9781329820418 → Penguin 9780143125426). Beide gestempeld `description_source_type='manual'` met bron-URL | one-off |
| `_fix_bookdata_importer_residue_2026_12_20.ts` | 2026-12-20: importresten uit de leesclub-controle. (A) #793 *Tintin in the Congo* (Google Books-verkooptekst) en #994 *The Fire Next Time* (Amazon-blurb met letterlijke kop) met de hand herschreven uit Wikipedia, gestempeld `manual`; (B) bij 3 Open Library-blurbs de Amazon-bronregel bovenaan verwijderd; (C) 2.234 auteursbio's ontdaan van de staarten die `enrich-author-bios.ts` aanplakte: de zin "Their work has been subject to censorship or banning challenges." (2.124) en "(born in <land> in <jaar>.)" (174). De bouwer zelf plakt ze niet meer aan. Back-up: `data/bookdata-importer-residue-backup-2026-12-20.json` (oude bio = huidige + `removed`) | one-off |
| `_fix_praise_only_descriptions_2026_12_21.ts` | 2026-12-21: wat `neutralise-sales-copy-descriptions.ts` niet kon herstellen. (A) 28 boeken met alleen lof als beschrijving (recensiecitaat, "from the author of…") kregen een korte beschrijving uit één pagina die de inhoud wél beschrijft (uitgever, Kirkus/PW/SLJ, catalogus, Wikipedia); die pagina staat in `description_source_url`. (B) 2 boeken met de beschrijving van een ander boek: #665 *Sexual Ethics* (Forel) hing aan Reichs *The Sexual Revolution* (OL-werk, ISBN) en is beschreven uit de Gutenberg-tekst (nu ook gekoppeld); #1066 *The Tale of Steven* had ISBN, omslag, genres en tekst van Conrads *The Secret Agent* en "Anonymous" als auteur → Rebecca Sugar (nieuwe auteursrij). (C) 3 publicatiejaren uit dezelfde bronnen. Alle 30 teksten: `llm_grounded_single` + `ai_drafted`. Back-up: `data/praise-only-descriptions-backup-2026-12-21.json` | one-off |
| `_seed_bbw_elsewhere_block_2026_09_07.ts` | Seedt + publiceert content-block `bbw-elsewhere`: de Nederlandse **Week van het Verboden Boek** (19–27 sep 2026, 2e editie; CPNB/Probiblio/PEN Nederland/Schrijverscentrale/Boekverkopersbond) op de BBW-hub. Vult de belofte in `bbw-what-is` ("other countries have adopted parallel initiatives") die nergens concreet werd. Rendert body_html via dezelfde `renderContentBlockHtml`-pijplijn als de admin-save. **Datums jaarlijks herzien** | one-off |
| `_enrich_fsem_5503_by_hand_2026_08_25.ts` | Hand-enrichment van #23466 (FSEM #5503-brochure): geen ISBN/OL/GB/Wikipedia om op te gronden, dus `description_book` met de hand geschreven uit Минюст + SOVA Center en gestempeld `description_source_type='manual'`. Zet ook `title_native_script='cyrillic'`, herschrijft de ban-description (editor-flag eraf, uitspraak-tekst is níet gepubliceerd → grond niet verzinnen), `confidence='verified'` en linkt SOVA als tweede citatie. Cover blijft NULL: er bestaat geen afbeelding op een allowlisted host. ⚠ Het zijn **еговисты-ильинцы**, niet Jehovah's Getuigen — websearch beweert het tegendeel | one-off |

Afgeronde one-off fixes (cleanup-iran-titles, source-orphan-{canonical,cluster}-bans,
`_apply_google_cover_fixes`, `_apply_csam_block` ⚠️ destructief-eenmalig, `_apply_fr_nazi_warning_tiers`,
`_apply_ban_vs_context_cleanup`, `_apply_keep_narrative_groundedness`, `_fix_*`-batchcorrecties,
`_improve_north_korea`, `_update_fr_country_description`, `_strip_dark_mode`,
`fix-impossible-years-2026-07-01` + follow-up `fix-grete-fischer-identity` — namesake-
contaminatie #14662/#16348, sjabloon voor geguarde exact-state puntcorrecties,
`delete-kdn-periodicals` — slot van de KDN-periodical-purge 2026-07-01, 16 out-of-scope
rijen + backup-JSON in `data/`,
`_fix_truncated_generic_titles` — geverifieerde hits van `_audit_truncated_titles.ts`
2026-08-07: 2 retitles + slug-alias ("On the" #13397 → PEN-Belarus-brontitel,
"The Event" #18491 → "Black Hammer, Vol. 2: The Event"), 4 namesake/wiki-schoonmaken
(#17734 Will, #6166 Health, #2563/#3917 ban-jaar-als-pubjaar), 4 KDN-periodieken
verwijderd (Times/Time/Novel/Stories) + backup-JSON in `data/`,
`_botd_week_2026_08_24` t/m `_botd_week_2026_09_28` — de wekelijkse hand-geschreven
BOTD-pre-flight-fixes (herhaalbaar via de `/botd-week` skill + `audit-botd-week.ts`; sjabloon
voor een nieuwe weekfix = het meest recente archief-bestand), `_fix_azadi_merge_2026_09_21`,
`_fix_book_3272_deaver_2026_09_01`, `_fix_forman_seed_rows_2026_09_01`,
`_fix_hinds_graphic_novel_genres` — gerichte point-fixes, uitgevoerd,
`fix-perfect-pen-collapse` — eenmalige split van "Perfect" #520 (Shepard/Hopkins/Ahern),
gegeneraliseerd naar `fix-pen-suffix-collapse.ts` hieronder) → `scripts/archive/`.

---

## 7. Descriptions-kwaliteit (pijplijn)
Genummerde stages voor het opschonen/hergronden van bestaande descriptions.

| Stage | Script | Doet |
|---|---|---|
| audit | `score-descriptions.ts` | Scoort `description_ban`/`censorship_context` op concreetheid (0–3) → CSV |
| 1 | `wipe-ungrounded-filler-descriptions.ts` | Phase 1 QA: `description_book = NULL` voor `decision='WIPE'`-rijen (ai_drafted, geen ISBN/source, ≥2 filler-tells) uit `_audit_ungrounded_descriptions`; guard `description_source_type IS NULL`; CSV-backup → omkeerbaar. REGROUND-rijen blijven (Phase 2) |
| 2 | `rewrite-descriptions-grounded.ts` | Herschrijft zwakke boeken op basis van de audit-CSV |
| 2.5 | `flag-filler-rewrites.ts` | Flag't filler-phrasing → fake-audit CSV |
| 2.6 | `strip-filler-sentences.ts` | Strip filler-zinnen/clausules (behoudt named cases) |
| wrapper | `clean-descriptions.ts` | Één commando dat de remediation-stappen aaneenrijgt |
| 2 (no-ISBN) | `_reground_noisbn.ts` | Fase-2 reground van de no-ISBN REGROUND-rijen uit de ungrounded-audit die wél via title+author naar een OL/Wikipedia-bron resolven |
| recovery | `restore-cleaned-descriptions.ts` | Geguarde restore van descriptions die `cleanup-shared-enrichment.ts` nullde: **title/author-match-guard** vóór herstel, zodat een fout upstream-record per ISBN (bv. "To Live" #104 herteld met een pinyin-blurb over een ander boek) niet terugsluipt. Draai i.p.v. een blinde v2-refill |
| markup | `clean-wiki-markup-descriptions.ts` | Kapt gelekte MediaWiki-opmaak (`== Sectie ==`) af tot de lead-paragraaf (nullt bij <60 tekens). Preventie zit in `stripWikiMarkup()` in `src/lib/enrich/descriptions.ts`; regressie-signaal = de scoring-guard in `score-data-quality.ts`. 280 boeken opgeschoond 2026-07-01 |
| verkooptekst | `neutralise-sales-copy-descriptions.ts` | Maakt van uitgevers- en winkelteksten in `description_book` ("From the #1 New York Times bestselling author…", recensiecitaten, "perfect for fans of…") een neutrale beschrijving. Alleen Open Library/Google Books-rijen met een verkoopsignaal. `OPENAI_FAST` oordeelt en herschrijft uit de blurb zelf; code toetst (geen signaal meer, elk getal en elke naam staat in de blurb, lengte); `OPENAI_STRONG` somt op wat de blurb niet dekt en één zo'n bewering is genoeg om af te keuren (één herkansing met de reden). Afgekeurd, niet-Engels, geen inhoud of geen verkooptekst → rij blijft zoals hij was. Neutrale `"…"--Provided by publisher.`-samenvattingen verliezen alleen aanhalingstekens en bronregel. Zonder `--apply`: JSONL-checkpoint (oud + nieuw = back-up, blijft lokaal) + reviewrapport in `data/`; `--apply` schrijft alleen wat in het checkpoint staat, met guard op de oude tekst, stempelt `llm_grounded_single` + `ai_drafted`. 2026-12-20: 2.003 kandidaten → 1.880 herschreven, 13 uitgepakt, 110 ongemoeid; ~$2,40. Draai opnieuw na een grote verrijkingsronde (`--tag=<datum>`); **eerst het rapport lezen** |

> Volgorde: `score-descriptions` → `clean-descriptions` (of los 2 → 2.5 → 2.6).

---

## 8. Review-queue — GEDECOMMISSIONED (2026-07-02)
De twee-LLM ingest → review → approve pijplijn (gebouwd voor de Wikipedia-batch van
2026-05) is verwijderd: `run-import-job`/`fetcher`/`archiver`/`committer`/`review-approve`
en de admin-UI + API (`/admin/import-review`) bestaan niet meer — git-historie is het
archief. De tabel `import_review_queue` blijft staan als audit trail van de verwerkte
batch (1.172 approved / 63 rejected, niets pending sinds 2026-05-14).

Queue-helpers → `scripts/archive/`: `remap-unmapped-queue.ts` (verwijderd — importeerde
review-approve), `llm-classify-unmapped-reasons.ts`, `enrich-pending-non-latin.ts`, plus de
eerdere one-offs (salvage-stale-queue-bans, finish-deferred-review-queue [verwijderd]).

Wat BLEEF (gebruikt door de standaard route, zie §1): `review-commit.ts`, `verifier.ts`,
`gate.ts`/`extraction-prompt.ts`, `llm-extraction.ts`, en `src/lib/wikipedia/*` (parser +
`newPgClient`, door 10+ scripts geïmporteerd).

---

## 9. Datasets & build

| Script | Produceert |
|---|---|
| `build-dataset.ts` | Betaalde download-dataset ZIP |
| `renew-dataset-download-tokens.ts` | Nieuwe unieke, tijdelijke downloadlink per betaalde `dataset_orders`-rij (courtesy-update voor kopers; de ZIP zelf is altijd de laatste build). Dry-run; `--apply` schrijft token+expiry en print de link per klant. `--email=a,b` / `--ttl-days=30`. Mailt NIET. |
| `grant-dataset-license.ts` | Activeert een gefactureerde Organisation/Commercial-licentie: maakt de `dataset_orders`-rij (12 mnd updates) en mailt bevestiging + downloadlink. Dry-run; `--apply`. Volledige procedure bij een aanvraag: `docs/dataset-license-runbook.md` |
| `send-dataset-updates.ts` | Maandelijkse updatemail (changelog + vernieuwde link) aan kopers binnen hun 12 maanden; zelfde logica als cron `/api/cron/dataset-updates`. Dry-run; `--apply`. Eerste run = alleen baseline. |
| `build-dataset-sample.ts` | Gratis sample (20 boeken) van de betaalde dataset → `public/dataset-sample.json` + voorbeeldrecord op /dataset. Dry-run; `--apply`. |
| `build-zenodo-dataset.ts` | Open citeerbare dataset voor Zenodo (CC-BY-4.0): 6 slug-keyed CSV's + `schema.json`/README/LICENSE. Dry-run; `--apply` → `private/zenodo/`. Exporteert `buildOpenTables()` (gedeeld met de diff). |
| `zenodo-descriptor-to-pdf.tsx` | `docs/zenodo/data-descriptor.md` → `data-descriptor.pdf` (marked + @react-pdf/renderer; Arial/Andale-Mono embedded) |
| `zenodo-deposit-diff.ts` | Vergelijkt de huidige open export met de laatst-gedeponeerde baseline (`docs/zenodo/deposited-manifest.json`) en adviseert of een nieuwe Zenodo-versie nodig is. Leest alléén de open core (commerciële verrijking telt niet mee). `--mark-deposited` her-ankert de baseline ná een deposit. Re-deposit is bewust, niet automatisch — zie `/admin/zenodo`. |
| `build-film-data.ts` | Events-layer voor de animated-world-map film-PoC |
| `build-berlin-verbannte-stage0.ts` | **Read-only Stap-0 seed-builder** voor `import-berlin-verbannte.ts`: haalt de Berlin.de CC-BY-dataset (4.764 rijen), partitioneert (book/blanket/authorless), normaliseert de boek-rijen → `data/berlin-verbannte-1938-<date>.json`, en (`--enrich-english`) vult `title_english_meaningful` via Wikidata (omgekeerde `enrich-native-titles`) als cross-language match-signaal. Raakt Supabase NOOIT aan |
| `build-wiki-enrichment-worklist.ts` | Worklist boeken voor Wikipedia ban-enrichment (Step A) |
| `stage-wiki-enrichment.ts` | Step B van de Wikipedia-enrichment-pijplijn |
| `apply-wiki-enrichment.ts` | Step C — past de wiki-enrichment toe |
| `seed.ts` | Seedt referentie/data (clear in reverse dependency order) |
| `seed-local-from-prod.ts` | Vult lokale Supabase met productiedata |
| `refresh-mv.ts` / `refresh-mv2.ts` | Refresht materialized views (o.a. `mv_ban_counts`) |

> Wikipedia-enrichment is een 3-stappen pijplijn: build-worklist (A) → stage (B) → apply (C).

---

## 10. SEO / GSC
Google Search Console + SEO. OAuth in `~/.gcp/`; data loopt 2–3 dagen achter (zie memory GSC).

| Script | Doet |
|---|---|
| `gsc-query.ts` | Snapshot-query |
| `gsc-diagnose.ts` | Dagelijkse traffic-breakdown (sitewide + gefilterd) |
| `gsc-index-check.ts` | URL Inspection-sampler: gestratificeerde steekproef per sitesectie (boeken top/tail, auteurs, landen, redenen, hubs, jaren, …) → hoe ziet Google elke URL (indexed / crawled-not-indexed / canonical overridden)? Read-only; checkpoint `data/gsc/index-check.jsonl` + rapport `data/gsc/index-check-report.md`; `--dry`, `--limit=`, `--per=`, `--report` |
| `gsc-striking-distance.ts` | "Striking distance" queries (net niet pagina 1) |
| `bing-diagnose.ts` | Bing Webmaster Tools traffic-breakdown (Bing/Yahoo/DDG/Ecosia, ~5-10% non-Google) |

---

## 11. Overig / infra

| Script | Doet |
|---|---|
| `prune-data.ts` | Retentie-sweep van lokale run-artifacts onder `data/` (gitignored families, zie `.gitignore`): verwijdert untracked bestanden ouder dan `--days` (default 90). Getrackte bestanden worden nooit aangeraakt. Dry-run default | `--apply` |
| `fetch-news.ts` | RSS ophalen, embed + dedup, samenvatten (gpt-4.1-mini), opslaan |
| `suggest-editorial-classification-gpt.ts` | GPT editorial-classification suggester |
| `apply-bbw-2026-selection.ts` | Vervangt de Banned Books Week **2026** featured-set: 5 ALA-2025 most-challenged titels + 5 statelijke bans, elk met een geciteerde `custom_blurb` uit onze eigen `bans`-rijen. Publiceert direct (upsert-dan-delete, sectie nooit leeg) omdat de admin-`save_draft` de hele jaargang op `published_at NULL` zet. Dry-run default, `--apply` schrijft |
| `probe-bookshop-isbn.ts` | Test Bookshop.org affiliate deep-link per isbn13 |
| `audit-bookshop-editions.ts` | **Read-only:** checkt elk 'valid' Bookshop-link-ISBN via OL op formaat/taal — flagt audio- en anderstalige edities |
| `_audit_bookshop_redirects.ts` | **Read-only:** HEAD-probe van elke 'valid' Bookshop-deeplink → 308-Location product-slug vs onze titel (titlesMatch/loose + Bookshop-slugger-mimic voor apostrof/accent-artefacten); vangt deeplinks naar een compleet ánder werk ("To Live" → Buscaglia, gevonden door de desc-websearch-pilot 2026-07-03) én anderstalige edities. Checkpoint-resumable (`data/bookshop-redirect-audit-checkpoint.jsonl`, gitignored); review-MD in drie buckets + mismatch-JSON als input voor `remediate-bookshop-editions.ts` |
| `remediate-bookshop-editions.ts` | Fixt geflagde link-ISBNs: zoekt Engelse papieren editie op het OL-werk, probet op Bookshop, anders demote naar storefront; `--force-english` voor vertaalde klassiekers |
| `export-bookshop-lists.ts` | Genereert per curated Bookshop.org-lijst een `isbns.csv` + `metadata.md` in `data/bookshop-lists/` (gitignored) voor handmatige upload in het affiliate-dashboard; draai na elke ISBN-enrichmentbatch + probe-sweep |
| `find-author-interviews.ts` | **Read-only discovery:** zoekt YouTube naar duidelijke auteur-interviews/clips voor de meest-verboden auteurs → ranked kandidatenworklist voor handmatige selectie in `src/lib/featured-videos.ts`; schrijft niets naar DB/registry |
| `_parse_apm_pdf.py` | Parse APM-PDF (Python) |
| `bust-changed-since.ts` | Bust detailpagina's van elk boek/auteur gewijzigd sinds `--since=<ts>` (wat `enrich-all` aan het eind doet). Gebruik na een gescopeerde enrichment buiten `enrich-all`. Zonder `--apply` alleen tellen. |
| `cf-waf-exempt-ai-agents.ts` | Zet AI-zoek/assistent-user-agents uit de datacenter-challenge-regel (WAF #5). Zie `docs/cloudflare-waf.md`. | `--apply` |
| `classify-book-themes.ts` | Classificeert thema's per boek (`book_themes`: lgbtq, poc, …) met bewijs; voedt `src/lib/themes.ts`. |
| `flag-restatement-ban-descriptions.ts` | Markeert `description_ban`-teksten die alleen de eigen ban-rijen herhalen (`description_ban_status`); gebruikt door `src/lib/ban-summary.ts`. |
| `redactie-pack.ts` → `redactie-gate.ts` → `redactie-publish.ts` | Pijplijn van de skill `redactie-herschrijven`: feitenpakket per boek, mechanische feitenpoort (read-only) op conceptteksten, publiceren van `censorship_context`. | publish: `--apply` |

### Bluesky "banned book of the day" (gepinde rotatie + verjaardagen)
De dagkeuze is **bevroren** in tabel `bluesky_daily_picks` (datum→boek, `source` = auto\|birthday\|manual) zodat data-edits de rotatie niet meer verschuiven — logica in `src/lib/bluesky-post.ts`.

| Script | Doet |
|---|---|
| `backfill-bluesky-picks.ts` | Pin de huidige deterministische rotatie N dagen vooruit (default 90); idempotent, raakt al-gepinde datums niet |
| `enrich-author-birthdays.ts` | Vul `authors.birth_month/day` uit Wikidata P569 (namesake-gated op `birth_year`); `--feature` markeert de mix van 30 (`birthday_featured`) |
| `apply-birthday-picks.ts` | Pin verjaardagen van featured auteurs (`source='birthday'`, overschrijft auto, respecteert manual); cron draait `planBirthdayPicks()` ook dagelijks |

### Google-index meting en proef (2026-11)
| Script | Doel | Schrijft? |
|---|---|---|
| `gsc-index-recheck.ts` | Her-inspecteert EXACT de 108 URL's van de baseline (`data/gsc/index-check.jsonl`) en vergelijkt per URL status/reden/laatste crawl. `gsc-index-check.ts` zelf is hier ongeschikt: het trekt een nieuw sample uit de nu core-only sitemap | alleen `data/gsc/` |
| `trial-panel.ts` | Bronproef-paneel (`docs/experiments/source-pilot-2026-11/`): `select` bevriest panel.json (weigert te overschrijven), `inspect <label>` / `report <label>` meten het paneel. Nooit live tests of indexeringsaanvragen | alleen docs/experiments |
| `gsc-cni-pool.ts` | Meet hoeveel core-boekpagina's Google kent ("Crawled – currently not indexed"): 350 meest-verboden + 350 willekeurige, checkpoint | alleen `data/gsc/` |
| `fix-data-errors-2026-11-15.ts` | One-off: Lenin (verkeerd werk), Gaibéus (duplicaat), Da Vinci Code ("Source needed"); backup + evidence in `data/corrections/` | `--apply` |

---

## Flag-conventie
- **`--apply` is de canonieke schrijf-flag.** Gebruik in nieuwe scripts
  `isApply()` / `hasFlag()` / `flagValue()` / `intFlag()` uit `scripts/lib/cli.ts`.
- De oudere `--write`-scripts (merge-paren-suffix, merge-honorific,
  apply-publication-year-fixes, remap-unmapped-queue, llm-classify-unmapped-reasons,
  score-data-quality) zijn gemigreerd naar `isApply()`; `--write` blijft daar als
  alias werken maar print een deprecation-waarschuwing.
- Alles data-schrijvend default **dry-run**. Bij twijfel: lees de header-comment.

- `build-index-homepage-queue.ts` (read-only) → `data/source-queue/index-homepage-queue.json`; `apply-source-queue-2026-11-15.ts` applied the per-case result (see `data/source-queue/README.md`, LEDGER.md, backup).
- `build-top100-dossier.ts` (read-only) → `data/top100-check/dossier.json`; `apply-top100-check-2026-11-16.ts` applied the opened-source check of Wikipedia-sourced top-100 rows (see `data/top100-check/README.md`).
- `publish-hand-sourced-history.ts --file=<json> [--apply]` publishes hand-researched censorship histories after mechanical quote/number/name checks; `verify-censorship-context.ts --seed-from-rows` checks books with no text against their own ban rows.
- **Protected histories (2026-11-16):** books with `censorship_context_status` `source_verified` or `narrative_curated` (282) are skipped by `strip-filler-sentences.ts` / `clean-descriptions.ts`, `rewrite-descriptions-grounded.ts`, `apply-wiki-enrichment.ts` (book-level context rewrite) and `enrich-censorship-context-gpt.ts` (`source_verified` added to its skip list). Override: `--include-protected` (strip, rewrite, wiki) or `--slug` (enrich). Do not re-run one-off `fix-*-2026-11*` scripts: they patch fixed ids and can revert later corrections.
