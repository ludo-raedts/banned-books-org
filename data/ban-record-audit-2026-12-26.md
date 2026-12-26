# Verbodsrecords: foutpatronen (26 december 2026)

Alleen-lezen, niets gewijzigd. 58.048 rijen (26.458 zonder instelling), 37.432 boeken.
Herhalen: `pnpm tsx --env-file=.env.local scripts/_audit_ban_record_errors.ts --json=<pad>`.
Aantallen zijn kandidaten uit een query; beoordeeld is alleen een steekproef, niet tegen externe bronnen.

| Patroon | Kandidaten | Oordeel uit de steekproef |
|---|---|---|
| Verbodsjaar meer dan 1 jaar vóór publicatie | 176 (138 meer dan 2 jaar) | Werklijst. 82 in Zuid-Afrika, waar het registerjaar vastligt en het publicatiejaar vermoedelijk een herdruk is. Elders kan ook het verbodsjaar fout zijn (bv. #986 *Midnight in the Century*, SU 1934, boek uit 1939). |
| Meer rijen voor hetzelfde boek, land en bereik | 120 groepen (257 rijen) | Meestal echte herhaalde besluiten of herplaatsingen (KDN, Russische lijst, Index). Te bekijken: 9 groepen met een gedateerde naast een ongedateerde rij (deels terecht: andere maatregel). |
| Tekst zegt "niet verboden", rij zegt `banned` | 1 | Echt: *Once a Jolly Hangman* (SG, #990). |
| Verwijderd door winkels, rij zegt `banned` | 2 | Eén is dezelfde SG-rij; de Bulgaarse is terecht. |
| Beschrijving noemt ander land | 4 | Alle vals alarm. De query is smal (mist "British ban"), dus dit sluit niets uit. |
| Eén jaar draagt ≥25% van een land | 20 landjaren | De zeven nagekeken gevallen komen uit een lijst van dat jaar; geen stempelfout gezien. |

De voorbeelden uit de landenproef (Iran 1979, Britse verboden onder Australië) komen niet meer terug.

Niet meetbaar met queries: verkeerd land of werk zonder spoor in de tekst, en een vonnisjaar als verbodsjaar.
