# Jacobsens-index (Zuid-Afrika): wat de import miste

Stand 31 december 2026. Alleen gelezen: niets in de database gewijzigd.
Kandidaten: `data/source-research/jacobsen-gap-candidates.json`.

## Uitkomst

| Actie (veld `action`) | Records |
|---|---|
| ZA-ban toevoegen (`za_ban_toevoegen`) | 48, ongeveer 45 werken (3 titels staan dubbel in de catalogus) |
| Dubbel record samenvoegen: de ZA-ban staat op een tweede exemplaar | 16 |
| Zelf beoordelen (zwakke match, lijkt te kloppen) | 12 |
| Waarschijnlijk fout | 18 |
| Afgewezen na lezen | 3 |

Bekendste ontbrekende titels: Fanny Hill, Nana, My Life and Loves, What Is to Be Done?, One Step Forward Two Steps Back, God's Little Acre, Tobacco Road, On the Road, Myra Breckinridge, The Group, Memoirs of Hecate County, A Streetcar Named Desire, The Long Goodbye, Girls in Their Married Bliss.

Bij het samenvoegen staan onder meer Naked Lunch, The Story of O, Portnoy's Complaint, The Godfather en Belle de Jour. Die hebben dus wel een ZA-ban, maar op een ander record.

Justine en The State and Revolution zijn al met de hand toegevoegd en staan niet in de lijst.

## Oorzaken (de 48)

| Oorzaak | Aantal |
|---|---|
| Review-bak: lijstnummer boven 700 (vrijwel altijd "1510"), dus geen jaar | 17 |
| Lijstnummer door OCR verminkt: de regel plakte aan de vorige titel | 13 |
| Review-bak: lijstnummer onder 14, geen jaar | 6 |
| Review-bak: letterreeks (A./B./C.), geen jaar | 3 |
| Review-bak: lijst 110–515, jaar onzeker | 3 |
| Review-bak: geen auteur | 3 |
| LLM noemde het een pamflet | 2 |
| Door de LLM-stap niet in de seed gekomen | 1 |

Justine (lijst 1) en State and Revolution (lijst 7) vielen in de review-bak omdat ze geen jaar kregen. De review-bak is nooit geïmporteerd.

## Over de hele index

- **Review-bak:** 2.976 regels (2.968 unieke). Daarvan staan er ongeveer 2.860 niet in de catalogus, zo'n 2.500 met auteur.
  - Lijst boven 700: 1.482
  - Lijst onder 14: 458
  - Letterreeks: 447
  - Lijst 110–515: 301
  - Geen auteur: 288
- **Verminkte regels:** ongeveer 790 regels met een auteurskolom herkende de parser niet als eigen regel (ruim 700 niet in de catalogus). Hier zit ruis tussen, zoals doorlopende regels. Grove schatting: 500–650 echte boeken.
- **Pamfletten:** 763 weggelaten, waarvan 156 met een persoonlijke auteur en zonder kenmerken van een tijdschrift. Het meeste is politiek drukwerk, een deel is een boek (Lenin, *On Co-operation*).
- **Ruwe totaalschatting "echt boek, niet in de catalogus":** 3.000–3.500. Niet per titel gecontroleerd.

## Precisie

- **Steekproef:** 28 willekeurige matches uit de 50 met zekerheid hoog of middel (seed 31). **27 klopten (96%).** De fout: Oliver Twist, in de index een vermomde omslag op een ander tijdschrift.
- **Alle 50 bekeken:** 48 goed. De tweede fout is een verzamelbundel over Vietnam. Beide staan op `afgewezen`.
- **Zwakke matches:** ongeveer de helft is fout (Frankenstein-strips, het tijdschrift *Liebe und Ehe*, losse woorden als titel). Niet blind overnemen.
- **Dubbele records:** op titel en auteur gematcht, niet per paar op de pagina's gecontroleerd.
- **Kanttekening:** ik heb zowel de matcher gebouwd als de steekproef beoordeeld. "Goed" betekent: titel en auteur op de indexregel zijn hetzelfde werk. Ik heb niet tegen de scan gecontroleerd.

## Niet gecontroleerd

- De matcher vindt ongeveer 85% van de regels die bij de import wel goed gingen (2.880 van 3.388). Er zijn dus waarschijnlijk nog enkele missers.
- Niet gevonden worden: vertalingen zonder Engelse titel in de catalogus, zwaar verminkte OCR-pagina's en auteurs die anders gespeld zijn.
- De 120 regels die bij de import werden vastgehouden (auteur klopte niet) en de 41 overgeslagen regels zijn niet apart nagelopen.

## Aanbeveling

1. **Voeg de 48 toe** met een leeg jaar, zoals bij Justine. Slechts 7 hebben een afleidbaar jaar. Voeg de 3 dubbele titels eerst samen.
2. **Voeg de 16 dubbele records samen**, na controle per paar.
3. **Beslis over jaarloze bans.** Daar hangt de hele review-bak aan. Gedateerde regels in blok "1510" (2.217 regels) lopen vooral tot 1955. Het lijkt een verzamellijst van oudere verboden, maar dat is niet bevestigd.
4. **Daarna pas de parser herstellen** (verminkte lijstnummers) en de rest importeren, met een controle op tijdschriften en pamfletten en een dubbelcheck tegen bestaande records.
5. **Doe deze controle bij volgende lijsten standaard:** leg na de import de ruwe regels nog eens naast de catalogus.
