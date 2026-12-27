# Audit: beschrijvingen over een ander boek (25 december 2026)

Alleen gelezen. Er is niets in de database gewijzigd en niets gecommit.

Detector: `scripts/_audit_wrong_book_blurbs.ts`
Volledige kandidatenlijst met signalen en tekst: `data/wrong-blurb-candidates.json`

```
npx tsx --env-file=.env.local scripts/_audit_wrong_book_blurbs.ts
```

## Aantallen

| Veld | Gescand | Sterk (score ≥ 4) | Zwak (score 2–3) | Totaal |
|---|---|---|---|---|
| `description_book` | 13.655 | 26 | 139 | 165 |
| `description_ban` | 16.338 | 0 | 6 | 6 |

Signalen: een andere persoon in een auteursrol ("by X", "X's 1980 collection", "novelist X"), een jaartal dat 5 jaar of meer afwijkt van `first_published_year`, een openingszin over een andere titel, en een genre dat niet past.

## Precisie (handmatig beoordeeld)

Beoordeeld: alle 26 sterke kandidaten en een willekeurige steekproef van 30 zwakke (vaste seed). Het oordeel komt uit de tekst zelf en algemene kennis, niet uit een externe bronnencontrole. Bij lange teksten las ik het begin.

| Groep | Echt fout | Precisie |
|---|---|---|
| Sterk | 10 van 26 | 38% |
| Zwak (steekproef) | 3 van 30 | 10% |

`adama-turki-al-hamad` telt niet als fout: de tekst noemt Al-Hamad wel, maar gaat vooral over Abdullah Thabit. Wel herschrijven.

De detector is dus een werklijst voor handwerk. Niets hieruit mag automatisch worden gewist.

De meeste valse meldingen zijn terechte verwijzingen (bewerking van Austen of Stoker, "title based on Black Like Me"), namen van personages die schrijver zijn (Paul Sheldon, Kilgore Trout), en jaartallen van het origineel.

## Bevestigd fout: `description_book`

### Uit de beoordeelde groepen (13)

| Slug | Waarom |
|---|---|
| `de-la-france` | Heine; tekst gaat over Don Quixote van Cervantes |
| `school-violence` | 2025; tekst is Heart of Darkness van Conrad |
| `lord-dismiss-us` | Michael Campbell; tekst is Paradiso van Lezama Lima |
| `niki-story-of-a-dog` | Déry; tekst is Deryni Rising van Katherine Kurtz |
| `my-century-aleksander-wat` | Wat; tekst is Mein Jahrhundert van Günter Grass |
| `ye-burka-zemita` | Daniachew Worku; tekst beschrijft een roman van Bealu Girma uit 1984 |
| `the-thing-wentworth-james` | Wentworth-James; tekst is The Things They Carried van Tim O'Brien |
| `dig` | A. S. King (2019); tekst is Huckleberry Finn |
| `jiao-yu-yan` | Zhong Mingxin; tekst is Innumeracy van John Allen Paulos |
| `the-pack` | Brian Black; tekst is de inhoudsopgave van een SF-bloemlezing |
| `critica-de-la-economia-politica` | Boek uit 1859; tekst gaat over Das Kapital |
| `mysteries-of-history` | Robert Stewart (2025); tekst is Kidnapped van Stevenson |
| `the-feminism-book` | Tekst is A Vindication of the Rights of Woman van Wollstonecraft |

### Extra, gezien bij het doorlopen van de overige zwakke kandidaten (12)

| Slug | Waarom |
|---|---|
| `stargazer` | Claudia Gray; tekst gaat over de dichter Hafez |
| `c-o-s-hansard` | Tekst is Castle Rackrent |
| `art-of-the-story` | Halpern; tekst is The Story of Art van Gombrich |
| `beginnings-treachery` | Stephen King-strip; tekst is Ovidius' Metamorfosen |
| `taseer-of-lahore` | Tekst gaat over een wetenschapsboek uit 1959 |
| `war-terror-peace-in-the-quran-and-in-islam-insights-for-military-goverment-leaders` | Bio van Bruce Barcott, een andere persoon |
| `pierre-joseph-proudhon-all-works` | Verzamelrecord met de tekst van Marx' Misère de la philosophie |
| `la-vida-entera` | Roman van Martini; tekst is een Venezolaanse telenovela |
| `time-forward` | Tekst beschrijft de film uit 1965, niet de roman |
| `a-patch-of-blue` | Tekst beschrijft de film uit 1965, niet de roman |
| `grazyna` | Tekst gaat over de voornaam Grażyna |
| `deontology-or-the-science-of-morality` | Tekst is een lemma over plichtethiek, niet Benthams boek |

Totaal bevestigd: **25**.

Twijfel, nakijken: `history-of-relationship-between-individual-masses` (Excerpta Historica), `david-hume-all-works` (alleen over de Dialogues), `on-the-colonial-question`, `guinness-book-of-world-records-2000` (tekst over editie 2006), `adama-turki-al-hamad`.

## `description_ban`

6 kandidaten, allemaal bekeken. Geen enkele gaat over een ander boek. Wel twee mogelijke feitfouten in het jaartal: `kite` ("2025 novel", boek uit 1985) en `secrets-of-the-mummies` ("published in 2023", boek uit 1998).

## Bijvangst: mogelijk fout `first_published_year`

Niet extern geverifieerd: `the-hobbit` (1990), `the-bourne-supremacy` (2004), `my-brother-sam-is-dead` (2005), `the-family` (1969, tekst zegt 2001), `one-step-forward-two-steps-back` (1947, tekst zegt 1904), `trabalho-assalariado-e-capital` (1971, tekst zegt 1847), `the-dharma-bums` (1950, tekst zegt 1958).

## Beperkingen

- Een verkeerde tekst zonder naam, jaartal of "X is a …"-opening wordt niet gevonden. De 25 is een ondergrens; de dekking is niet gemeten.
- Niet-Engelse beschrijvingen vallen grotendeels buiten de patronen.
- Het voorbeeld `yakhalinkomo` (oude tekst nagebootst) wordt wel door de patronen gevangen.
