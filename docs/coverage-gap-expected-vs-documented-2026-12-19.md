# Dekking: verwacht versus gedocumenteerd (stand 2026-12-19)

Aanleiding: analyse "regimetype, geschiedenis en te verwachten boekenverboden". De catalogus meet
documentatiegraad, niet censuurintensiteit. Dit document zet per land naast elkaar wat je op grond
van regime/geschiedenis verwacht en wat er staat (distinct boeken, `mv_ban_counts`, 2026-12-19),
plus welke bronnen er zijn gevonden. Cijfers uit de analyse zijn tegen de DB gecontroleerd en kloppen.

## 1. Dekking in de landen waar je veel zou verwachten

| Land | Verwachting | In catalogus | Bron-situatie (onderzoek 2026-12-19) |
|---|---|---|---|
| Noord-Korea | totale staatscontrole | 6 | geen titellijst bestaat; alleen Zuid-Koreaanse verboden (niet in scope NK) |
| Turkmenistan | top-3 minst vrij | 1 | geen lijst; alleen auteurs (niet-geverifieerd) |
| Eritrea | gesloten | 2 | geen titels gevonden |
| Afghanistan | Taliban-verboden 2024–25 | 12 | AAN-rapport (dec 2025) ~29 titels + Amu TV/AOL: ~35–40 handmatig |
| Iran | vergunning per uitgave | 52 | CHRI 2019 (6), Radio Farda (8); eerst tegen bestaande Wikipedia-tabel checken |
| China | preventief systeem | 58 | geen lijst; ~20 goed gedocumenteerde etnische-minderheidsgevallen (RFA/CECC/NCHRD) |
| Saoedi-Arabië | boekenbeurs-verboden | 27 | geen officiële lijst; alleen persberichten (niet geverifieerd) |
| Vietnam | partijcensuur | 31 | geen register; 5 recalls 2017–18 (RFA Vietnamees) |
| Cuba | tot 1990s zwaar | 21 | geen lijst |
| Myanmar | junta | 16 | RFA/DVB 2025 LGBTQ-lijst (18+) via primaire pagina's nog te halen |
| Oezbekistan / Kirgizië | religieuze registers | 3 / 2 | registers bestaan, niet bereikbaar (403) |
| Kazachstan | extremismelijst | 10 | **officiële bulklijst** gov.kz, 1.248 genummerde items, maar na inspectie (2026-12-19) slechts ~37 expliciet als 'Книга' en ~59 'брошюра' gelabeld; rest is video/audio/bestanden/flyers. Realistisch ~100–250 boeken/brochures, vrijwel allemaal religieus (Hizb ut-Tahrir e.d.), vaak zonder auteur |
| Tadzjikistan | Salafi-lijst | 14 | Asia-Plus 2015, 13 titels (waarschijnlijk al binnen) |
| Egypte | Al-Azhar/boekenbeurs | 24 | AFTE-jaarrapporten Cairo Book Fair, ~30–60 titels |
| Koeweit | 4.390 titels in 5 jaar | (zie DB) | ArabLit 2012/2017/2018, ~20–25; volledige lijst niet online |

## 2. Historische regimes

| Regime | In catalogus | Bron-situatie |
|---|---|---|
| Hongarije 1945–46 (fascistisch/antidemocratisch) | HU 20 | **MEK lijst I–IV, ~3.000–4.500 items**, OCR-PDF, "nem jogvédett" |
| Brazilië 1964–85 | 27 | Reimão (SciELO, CC BY-NC) ~70 titels; boek Edusp ~140 |
| USSR 1935 | SU 435 | Orgburo-lijst 43 items (Getty & Naumov) |
| Roemenië 1948 | 15 | 8.438 titels geclaimd; scan nog niet gevonden |
| Protectoraat Bohemen-Moravië | CS 24 | lijsten 1939–44 (744 / ~4.000); scan zoeken in Kramerius |
| Chili, Uruguay, Griekenland, Cuba, Joegoslavië | 17 / 3 / 13 / 21 / 21 | geen open titellijst gevonden |

## 3. Conclusie

- Voor de meeste gesloten autocratieën bestaat **geen** publieke titellijst: de lage cijfers zijn geen
  importachterstand maar een bronnenplafond. Dat is wat de methodologiepagina al zegt.
- Twee bulkbronnen verdienen een pipeline-import: **Kazachstan (gov.kz)** en **Hongarije (MEK)**.
- De rest zijn kleine, handmatig te bronnen sets (Afghanistan, Egypte, Koeweit, Myanmar, Vietnam,
  China-minderheden, Brazilië) in DDR-stijl.
- Kanttekening bij alle persbronnen: geen open licentie; alleen feiten overnemen en citeren.
- Gevonden leads: Rhizome/thefileroom Al-Azhar-lijst 1997 (196 titels), Kuwaiti X-account en Al Jarida.
- Niet gebruiken: Voidly/morvs.ai (circulair: gebouwd op onze eigen dataset).

## 4. Kazachstan: nadere inspectie

Lijst is scrapebaar (HTML, één regel per item, gegroepeerd per rechtbankbeslissing; datum = ban-jaar). Maar de opbrengst is kleiner en slechter dan de eerste schatting: veel items zonder auteur, tweetalig (RU/KK), veel niet-boeken. Alleen de expliciete 'Книга'-regels en boekachtige brochures zijn kandidaat; scope-gate (alleen boeken) en match-before-create zijn verplicht.
