# Controle van de auditbevindingen: boek- en auteurspagina's (25-12-2026)

Alleen gelezen: database in een `READ ONLY`-transactie, live pagina's en bronnen opgehaald. Niets gewijzigd. Rij 14 (Frost and Starlight), 18 en 19 zijn overgeslagen.

## 0. Grootste vondsten (de meeste staan niet in de audit)

1. **"Source needed"-rijen tellen mee in de kop.** DVC toont "10 countries, 9 still active (Qatar, Saudi Arabia…)", terwijl de eigen tekst op die pagina zegt dat er voor de Golfstaten, India en Rusland geen verbod is gevonden. Hele database: 118 rijen die met "Source needed" beginnen (37 actief, 88 boeken); 115 boek-landparen rusten uitsluitend op zo'n rij (86 boeken).
2. **Auteurspagina's gebruiken afgeleide redenen en `other` in kop en meta.** Hank Janson: "most often for other reasons". Stephen King: "violent content", waarbij alle 457 gewelds-tags `inferred` zijn. Boekpagina's filteren dit wel (`HEADLINE_ALLOWS_INFERRED = false`), `src/app/authors/[slug]/page.tsx` (r. 198-208 en 586-595) niet. Bij 3.125 auteurs is `other` de hoogste reden, bij 5.890 rust de hoogste reden alleen op afleiding.
3. **"lifted" staat bij elke `historical`-rij**, met de legenda "ban since rescinded". Daaronder vallen 295 challenge-rijen (276 boeken) zonder bekende uitkomst. De legenda zegt ook "challenged = formal complaint that led to removal", wat niet klopt voor de anonieme Canadese klachten.
4. **ARTICLE 19-rijen Maleisië staan op 2007, het persbericht is van 10 juli 2006** (https://www.article19.org/data/files/pdfs/press/malaysia-18-books-banned.pdf). 8 rijen; 6 boeken hebben daardoor een dubbele ban naast de KDN-rij van 2006-06-08.

## 1. Boekpagina's

| # | Pagina | Oordeel | Bewijs | Exact voorstel |
|---|---|---|---|---|
| 5 | 1984 | **Nog aanwezig** | Live: "Banned in 15 countries… 30 documented bans, earliest in 1949". 6 landen (AL, AR, BG, CU, RO, VN) zijn alleen "Source needed". | Code: zulke rijen niet meetellen in kop, jaartal en landental, wel tonen als "reported, unconfirmed". Effect: 24 bans, 9 landen, 15 actief. |
| 6 | Satanic Verses | Dubbele samenvatting: **klein, aanwezig**. Zwaarder: kop telt IR en KW | IR (id-rij `active`, jaar leeg): "no Iranian ban instrument has been found… fatwa… not a ban on the text". KW: "no reliable source". Kop: 22 landen; ban-tekst zegt zelf dat de fatwa geen boekverbod is. | Zelfde filter als bij 1984 (22 → 20 landen). Synopsis: laatste zin ("sparked significant controversy, leading to debates…") schrappen. |
| 7 | Mein Kampf | **Nog aanwezig** | "18 countries… 7 still active (in Austria…)". AT is `unverified` ("no source found names Mein Kampf under that law"). DE-rij 588 `banned 1945-2015` beschrijft auteursrecht, geen verbod. DE 2018 betreft één herdruk (klopt, staat er goed). | AT buiten de kop. Rij 588: `action_type` → `restricted`. Huidige BzKJ-status niet nagecheckt. |
| 8 | Da Vinci Code | Tekst **al hersteld**, kop **nog fout** | IN, PK, QA, RU, SA zijn "Source needed". Zonder die rijen: 6 bans, 5 landen, 5 actief. | Zelfde filter. `inclusion_rationale` noemt nog Nagaland (niet openbaar): aanpassen. |
| 9 | Animal Farm | **Nog aanwezig** | "13 countries, 10 still active (in Cuba, Malaysia…)". BG, CU, LY, MY, RO zijn "Source needed". CN 2018 (`restricted active`) is censuur van online posts terwijl het boek te koop bleef; VN een onbevestigd gerucht; AE "reported to be no longer enforced". | Filter (→ 8 landen, 8 actief). VN-rij 951 en CN-rij 1021 status `unclear`; AE-rij 952 → `restricted`, `unclear`. |
| 10 | Lolita | **Nog aanwezig** (formulering); "professor" is geen fout | Live ban-tekst: "a middle-aged man's sexual relationship with a twelve-year-old girl". Kop "16 countries" bevat DK en NO, beide "Source needed". | `description_ban`: "Judged obscene because of its subject: a middle-aged man's sexual abuse of a twelve-year-old girl." Rest ongewijzigd. Filter (→ 14 landen). |
| 11 | Water for Elephants | Telling: **aanwezig, klein**. Jaar 2012: **fout** (niet in audit) | 110 records, statewide Utah plus de drie districten naast elkaar. Rij 189 (`challenged 2012`) heeft als bron Wikipedia, dat Bedford en 2012 niet meer noemt. Bedford NH schrapte de keuzecursus in februari 2011: https://www.infodocket.com/2011/02/18/books-pulled-from-shelves-in-tennessee-and-new-hampshire/ | Rij 189: jaar 2011, `institution` "Bedford School District", `region` New Hampshire, `action_type` `removed`, die bron koppelen. Verborgen `censorship_context` ook 2012 → 2011. Regel onder de teller: "one record per district or statewide decision". |
| 12 | Empire of Storms | **Nog aanwezig**, oorzaak anders dan audit | "moral grounds, earliest in 2017". Alle redenen op 111 districtsrijen zijn `inferred`; "moral" komt uit Utah-rij 29848, waar de wet alleen "pornographic or indecent" materiaal dekt. Rij 207 (2017) heeft geen beschrijving of instelling, alleen de algemene PEN- en ALA-pagina; PEN begint in 2021 en een zoekactie vond niets van 2017. | Rij 207 verwijderen. Rij 29848: `moral` en `violence` → `inferred` (kop wordt "sexual content"). Synopsis: neutraal herschrijven (P2). |
| 13 | A Court of Wings and Ruin | **Nog aanwezig** | Twee statewide Utah-rijen: 29845 (jaar 2023, tekst "In 2024…", bron Wikipedia) en 40546 (2024, USBE, verified). | Rij 29845 verwijderen (dubbel). Alleen dit boek heeft die dubbeling. |
| 15 | Tango | China: **nog aanwezig**. Canada-nuance staat er al | CN-rij 1137: "Source needed", toch "5 countries, still active in China". Ban-tekst: "PEN America records 20 school-library removals"; de PEN-rijen zijn er 20, waarvan 5 `banned` en 15 `restricted` (1 teruggedraaid). Singapore: verplaatst naar volwassenenafdeling. | Filter. Tekst: "…PEN America records 20 school-library bans and restrictions in the US between 2021 and 2025, five of them bans." `inclusion_rationale`: zin over China schrappen. |
| 16 | Maus | **Nog aanwezig** (deels) | Moskou staat tweemaal in de openbare tekst. McMinn: uit het curriculum (https://en.wikipedia.org/wiki/Maus); rij 130 is `banned` zonder instelling. Nixa-behoud staat correct als behoud. | Zin "In Moscow, Biblio Globus… Internet stores." samenvoegen met de Russia-zin. "removed from McMinn County Schools" → "removed from the McMinn County eighth-grade curriculum". Rij 130: `institution` "McMinn County Schools", `action_type` `restricted`. |
| 17 | Mini Skirts | **Nog aanwezig, bevestigd dubbel** | Mallouhi staat als nr. 7 in het ARTICLE 19-bericht van 10-07-2006. `openlibrary_work_id` OL41298950W is de Chinese CreateSpace-editie (2014). | Rij 1261 verwijderen, bron aan 39647 koppelen. Work-id → OL29399909W. "Publisher: -. Printer: -." uit beschrijvingen halen (785 rijen). "A startling look at" → "A look at". |

Voor punt 0.4: verwijderen en bron verhuizen voor 1256 (naast 39644), 1257, 1258, 1259, 1260, 1261; rijen 1255 en 1262 (geen KDN-rij) jaar 2007 → 2006.

## 2. Auteurspagina's

| # | Auteur | Oordeel | Bewijs en voorstel |
|---|---|---|---|
| 32 | Stephen King | Uitspraak over angst/ideeën: **al weg** (niet in huidige bio). Kop: fout, zie 0.2 | 3 rijen vóór 2021 (1975 `active`, 1990 en 1992 `historical`). Bio "more than 400 / some seventy-five" is nu 485 / 79: telzin uit de bio halen. |
| 33 | James Patterson | **Aanwezig, klein** | "425 million" zonder peildatum; Wikipedia leunt op een bron uit 2022 met "400 Million" in de titel. Voorstel: "more than 400 million copies (2022)". Telzin in de bio kan weg. |
| 34 | Rumiko Takahashi | **Aanwezig** | "wealthiest" schrappen. 230 miljoen klopt: Anime News Network, 12-10-2024; "(as of October 2024)" toevoegen. |
| 35 | Hank Janson | **Aanwezig** | Bio leeg; https://sf-encyclopedia.com/entry/janson_hank noemt het eerst een pseudoniem van Stephen Frances, later een gedeelde naam. Voorstel: "Hank Janson began as a pen name of the English writer Stephen Frances (died 1989) and later became a house name used by other British writers for various publishers. A title under this name is not necessarily by Frances." Plus kop "other reasons" (0.2). |
| 36 | Meg Cabot | **Aanwezig** | Drieslag zonder bron. Voorstel: "Meg Cabot (born 1967) is an American author, best known for The Princess Diaries series." |
| 37 | Ashaari Muhammad | **Aanwezig, en feitelijk fout** | "in detention from 1994 until 2004" klopt niet: twee jaar ISA-detentie, daarna beperkte verblijfplaats tot oktober 2004 (https://www.malaysiakini.com/news/31048; Amnesty asa28/010/1996). De zin over "no formal defence" en de kledingbeschrijving hebben geen bron voor de relevantie. Voorstel: "…was held under the Internal Security Act for about two years and then lived under a restricted-residence order until October 2004. During his detention in 1994 he publicly recanted the teachings the authorities called deviationist." Kledingzin schrappen. (Recantatie: Amnesty, via zoekresultaat; vóór toepassen nalezen.) |

## 3. Patroon: heruitgavejaren in `first_published_year`

| Maat (37.458 boeken; 20.630 met jaar) | Aantal |
|---|---|
| Jaar ná het vroegste verbod | **539** (479 met OL-work) |
| waarvan 1 jaar later | 182 |
| 2-9 jaar later | 177 |
| 10 jaar of meer later | 180 |
| Naar land van het vroegste verbod | ZA 196, US 49, MY 34, PT 34, SU 20 |
| `openlibrary_work_id` gedeeld door meer boeken | 150 ids |

Steekproef van 100 OL-works (50 "na verbod", 50 controle; 2 zoekverzoeken):

- DB-jaar later dan OL `first_publish_year`: 7/50 en 5/50.
- Geen enkele OL-titel zag eruit als box of omnibus.
- Van de "na verbod"-groep draagt OL meestal **zelf hetzelfde late jaar** (The Koran 1983, Theory of Prose 1991, verbod 1949). OL is dus de vermoedelijke herkomst en geen onafhankelijke controle.
- Niet elk geval is fout: Madame Bovary (1857, verbod 1856) is feuilleton tegenover boekeditie.
- Duidelijke fout als voorbeeld: `die-andere-seite` 1967 (OL 1908, verbod 1944).

**Blinde vlek:** een heruitgavejaar dat vóór het verbod valt (zoals Frost and Starlight) vangt deze maat niet.

**Voorstel:** de 180 gevallen van 10+ jaar op NULL zetten na een korte handmatige blik (liever leeg dan fout); de 359 kleinere verschillen via de bestaande `audit-publication-years` met review. Geen bulk vanuit OL.

## 4. Verwante reeksen om te beoordelen

- 24 Amerikaanse rijen (23 boeken) vóór 2021 zonder beschrijving of instelling, met alleen de algemene PEN-URL (zoals Empire 207). Jaren 1938-2020; per stuk toetsen.
- 45 statewide Utah-rijen dragen als "stated" ook andere redenen dan `sexual`. Voorstel: die naar `inferred`.

## Voorgestelde volgorde

1. Code: "Source needed" uit de koppen; auteursredenen filteren; "lifted" alleen bij `rescinded` en de challenged-legenda aanpassen.
2. Data: ARTICLE 19-rijen, rijen 207 en 29845, Utah-redenen, rij 189.
3. Teksten: Ashaari, Janson, Lolita, Tango, Maus, Cabot, Takahashi.
4. Publicatiejaren.

**Niet geverifieerd:** huidige BzKJ-status van Mein Kampf; oorspronkelijke eerste editie van Mallouhi; de USBE-lijst zelf (niet opnieuw geopend); HB29-definitie alleen via zoekresultaat (le.utah.gov).
