# Index 1877: "All works" records under the wrong author (2026-12-23)

Source 13482, country VA. 903 "All works" bans on 901 books: the printed Latin name was compared with the
database author (889 against the parsed OCR rows; 12 had no matching row, and a search of the OCR text showed
no error for them). Suspects were then read on the scan (`/page/N/mode/1up` = printed page).

Script: `scripts/archive/_fix_index_1877_all_works_authors_2026_12.ts`. **Applied 2026-12-24** (backup `data/index-1877-all-works-authors-backup-2026-12-23.json`; integrity audit exit 0;
views refreshed; 119 changed pages busted).

## Rename the author (23)

| Book | Ban | Database says | Page | Print | Proposed |
|---|---|---|---|---|---|
| 28641 | 50104 | Ros. Baronius | 23 | Baronius Rob. | Robert Baron |
| 28687 | 50150 | Bartholdus Besoldus | 26 | Bebelius Baltas. | Balthasar Bebel |
| 28923 | 50386 | Hugo de Brouwer | 41 | Broughthonus Hugo. Opera. Decr. 7 Sept. 1609 | Hugh Broughton |
| 29037 | 50500 | Dominicus Caramuel | 49 | Caramanius Iul. Domin. | Iulius Dominicus Caramanius |
| 29130 | 50593 | Bartu. Causse, seu Caussagus | 57 | Causse, seu Caussaeus Barth. | Bartholomaeus Causse |
| 29151 | 50614 | Antonio Rodolfo Cavalieri | 59, 213 | Cavalerius Ant., seu Antonius Rodolph. | Antoine-Rodolphe Chevallier |
| 29218 | 50681 | Claudus Taurinensis | 64 | Claudius Taurinen. | Claudius of Turin |
| 29628 | 51092 | De = ah ciusdem | 96 | "Et cetera eiusdem opera omnia" under Dominis (de) Marc. Ant. | Marco Antonio de Dominis |
| 30025 | 51491 | Nicolaus Gallaeus | 126 | Gallasius Nic., Calvini defensor | Nicolas des Gallars |
| 30468 | 51935 | Ignatius Philotheus Tripolitanus | 161 | Irenaeus Philotheus Tripolitanus | Irenaeus Philotheus Tripolitanus |
| 30528 | 51995 | Charles de Joinville | 165 | Jonvillaeus Carol. | Charles de Jonvillers |
| 30546 | 52013 | Julius Caesar | 167 | Julius Caesar P., translator of Calvin's Institutes | Giulio Cesare Pascali |
| 30641 | 52108 | Nicolaus Lambert | 174 | Lambert, alias Nicolls Ioan. | John Lambert |
| 30983 | 52450 | Marcus EpuÒÙesinus | 203 | Marcus Ephesinus | Marcus Ephesinus |
| 31092 | 52559 | Menandrino de' Marsi | 213 | Menandrino (de), seu Menandrinus Marsil. Patavin. | Marsilius of Padua |
| 31217 | 52685 | Mortis Martin | 222 | Morlin Martin | Martin Morlin |
| 31243 | 52711 | Johannes Musaeus | 224 | Muchkius Ioan. | Iohannes Muchkius |
| 31289 | 52757 | Franciscus Bassanen | 227 | Niger Franc. Bassanen. | Francesco Negri |
| 31395 | 52863 | Johann Oswald | 238 | Osiander Ioan. Adam., after his Systema theologicum | Johann Adam Osiander |
| 31482 | 52950 | Leonardus Rubeaquensis | 245 | Pellicanus Leonard. Rubeaquen. | Leonardus Pellicanus |
| 31575 | 53043 | Philipp Pinckheimer | 253 | Pinckheimerus, seu Pirkeymerus Bilibaldus | Willibald Pirckheimer |
| 31944 | 53412 | RoccaBella Tom | 280 | Roccabella Tom. (spelling only) | Thomas Roccabella |
| 32599 | 54067 | Nicolaus Anglus | 329 | Udallus, sive Odovallus Nic. Anglus. | Nicholas Udall |

28641, 28687, 30468 and 31395 have a second book under the same author record that moves along with the rename.

## Move one book to another author (3)

The old author record also holds genuine books, so only this one moves.

| Book | Ban | Database says | Page | Print | Proposed (new author) |
|---|---|---|---|---|---|
| 31187 | 52655 | Arnold Montanus | 221 | Montanerii Arnold. 1. Cl. Ind. Trid. | Arnoldus Montanerius |
| 31666 | 53134 | Antoine Arnauld | 259 | Probus Ant. 1. Cl. App. | Antonius Probus |
| 32059 | 53527 | Richard Simon | 288 | Sampson Richard. 1. Cl. Ind. Trid. | Richard Sampson |

## Split, merge, delete

- **Split #31164 Pierre du Moulin.** Page 219 prints two entries: "Molinaeus Petr. 1. Cl. Ind. Trid." and
  "Molinaeus, seu Du Moulin Petr. Opera omnia" (1624, 1757). Du Moulin was born in 1568, so ban 52631 (first
  class) moves to a new record for an earlier **Petrus Molinaeus**; ban 52632 (1624) stays.
- **Merge #30071 Gerardus Hyperius into #30425 Andreas Hyperius.** Page 130 "Gerardus Andr. Hyperius", page 156
  "Hyperius Andr., qui et Andr. Gerardus". Ban 51537 goes; both slugs redirect.
- **Delete #32877 Caspar Ziegler "All works"** (ban 54345). There is no first-class entry for them: the
  "App. Ind. Trid." on page 349 belongs to the brace Zanchius / Zander / Zangerus. Their three real books stay.

## Aliases

Old author and book slugs redirect, except where the old slug names a different real person: `julius-caesar`,
`johannes-musaeus`, and the book slugs of the three moves.

## Rows changed (dry-run 2026-12-23, identical on apply)

| Change | Rows |
|---|---|
| authors renamed / created / deleted | 23 / 4 / 1 |
| books retitled / created / deleted | 26 / 1 / 2 |
| bans moved / deleted | 1 / 2 |
| author slug aliases inserted | 22 |
| book slug aliases inserted | 22 |
| book_authors re-pointed / inserted / deleted | 3 / 1 / 2 |
| ban_source_links / ban_reason_links deleted | 2 / 2 |

Totals went from 37,098 to 37,097 books, 57,727 to 57,725 bans, 22,321 to 22,324 authors, 1,042 to 1,064
author aliases and 1,480 to 1,502 book aliases.

## How far to trust "no other errors"

All 889 pairs were compared by eye and by a name-similarity check against the OCR text; only suspects were read
on the scan. The first reading by eye missed two (Broughton, Pirckheimer), found by the similarity check
afterwards. An error where both the OCR and the database agree on a wrong name would not show.

## Seen on the way, not fixed here

- Specific titles stored as "All works": #30539 Juenin ("Institutiones theologicae…") and #30544 Julianus
  ("Manuductio ad theologiam moralem"). Probably also #30501 Jansen ("Augustinus") and #32133 Scholtze
  ("Politicorum libri VII"; "Scholtz Georg. 1. Cl." is a separate OCR line), neither read on the scan.
  #29389 "Coptis Cristian." has "Ind. Trid." without a first-class mark.
- Missing entries (brace groups, or a name the import mapped onto an author who already had an "All works"
  book), not counted systematically: Johannes Aepinus, "Neckerus", "Calvinus Ant.", Adolph Clarenbach (p. 64),
  Zanchius / Zander / Zangerus (p. 349), Theodorus Naogeorgus, Mutius / Myconius / Mylius (p. 225), Julius
  Hadrian (p. 167), Mento (p. 213).
- Possible duplicate pairs, not checked: #28657 / #32806 (Gansfort), #30053 / #31317 (Geldenhouwer),
  #28699 / #32238 (Erasmus Silesius), #29247 / #30523 (Jonas / Cock), #32551 / #30656 (Landus),
  #30147 / #29353 (Conradus).
