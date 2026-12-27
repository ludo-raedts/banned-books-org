# Voorstel: Vaticaanse Index van "government" naar "church" (2026-12-27, niet uitgevoerd)

## Bevinding
- 5.529 verbodsregels met land VA (5.513 boeken): 5.520 met scope `government`, 9 met scope `church`.
- Bron: vooral de Index van 1877 (5.025) en 1938 (388), verder Wikipedia en losse vermeldingen. 3 regels hebben alleen "Wikipedia" als bron.
- Het is een vaste keuze in de importscripts (`import-index-1938.ts`, `build-index-1938-stage0.ts`), geen invoerfout per regel.
- Gevolg: [/scope/church](https://www.banned-books.org/scope/church) noemt 34 boeken en mist de Index; /scope/government (23.491 boeken) bevat hem wel.

## Voorstel
Alle 5.520 regels naar `church`. De Index is een kerkelijk verbod. Tegenargument: de Heilige Stoel is ook een staat (tot 1870 de Kerkelijke Staat); dat verklaart de oude keuze, maar lezers zoeken de Index onder kerkelijke verboden.

## Controle vooraf
- Geen boek heeft voor hetzelfde jaar een VA-regel onder beide scopes, dus de unieke sleutel botst niet.

## Stappen bij akkoord
1. Backup van id en scope_id van de 5.520 regels.
2. `update bans set scope_id = 7 where country_code = 'VA' and scope_id = 4`.
3. Index-importscripts op `church` zetten, anders komt het terug.
4. `refresh_all_materialized_views()`.
5. Alleen de scope-, land- en overzichtspagina's verversen; de ruim 5.500 boekpagina's laten we binnen hun gewone termijn verlopen.
6. Audit, en tellingen vóór en na.

## Wat zichtbaar verandert
- Samenvattingen op boekpagina's krijgen "(church)".
- De aantallen op de twee scope-pagina's verschuiven sterk; de dataset neemt het mee bij de volgende uitgave.
- In Whose Name: de tabel per scope moet daarna opnieuw worden berekend (de verschuiving van staat naar school wordt kleiner).

## Uitgevoerd op 2026-12-27
- 5.520 regels van `government` naar `church`; backup: `data/vatican-scope-backup-2026-12-27.json`.
- VA nu: 5.529 kerk, 0 overheid. Boeken per scope-pagina: kerk 34 → 5.536, overheid 23.486 → 18.171.
- Audit exit 0 (3 drift-metrieken boven de basislijn). Live gecontroleerd: /scope/church, /scope/government, /countries/VA.
