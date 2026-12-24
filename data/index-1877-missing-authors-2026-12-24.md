# Index 1877: first-class authors the import left out (2026-12-24)

Review list for `scripts/archive/_fix_index_1877_missing_authors_2026_12.ts`. **Applied 2026-12-24** (backup: `index-1877-missing-authors-backup-2026-12-24.json`; do not run again). The text below describes the state before applying. The script's input is `index-1877-missing-authors-2026-12-24.json`.

## Summary

The import (ban source `13482`) holds 898 "All works" records. Reading the scan page by page gave 1,259 first-class (`1. Cl.`) and "Opera omnia" author entries; 356 of them have no record at all. The main cause is the braces that group several names under one mark, which the OCR text loses.

| Mark on the page | Ban year | Entries to add |
| --- | --- | --- |
| `1. Cl. Ind. Trid.` | 1564 | 154 |
| `1. Cl. App. Ind. Trid.` | 1596 | 196 |
| Opera omnia, with a decree | decree year | 6 |
| **Total** | | **356** |

20 of them attach to an author already in the database; 336 need a new author. The entry table below has one row more: the younger Brentius, whose entry is now filled by his father's record.

## What the script would change

Dry-run of 2026-12-24 against production (read only):

| Change | Rows |
| --- | --- |
| Authors inserted | 338 |
| Books inserted (357 "All works", 1 single title) | 358 |
| `book_authors` inserted | 358 |
| Bans inserted (358 new books, 1 earlier Augustinus ban) | 359 |
| `ban_source_links` / `ban_reason_links` inserted | 359 / 359 |
| Authors renamed | 3 |
| Books retitled | 7 |
| `book_authors` re-pointed to Anonymous | 1 |
| Bans redated | 2 |
| Authors deleted | 1 |
| `book_slug_aliases` removed / inserted | 1 / 5 |
| `author_slug_aliases` inserted | 1 |

VA bans would go from 5,166 to 5,525. Totals before: 37,097 books, 57,725 bans, 22,324 authors. Existing pages to bust afterwards: 46 (the script prints them).

New names and slugs were checked against `authors`, `books` and both alias tables.

## Fixes to existing records

All read on the scan.

| Record | Now | Proposed | Page |
| --- | --- | --- | --- |
| #30539 | Gaspard Juenin — All works | single title "Institutiones theologicae ad usum seminariorum" (1708, donec corrig.) | 166 |
| #30544 | Joannes Julianus — All works | single title "Manuductio ad theologiam moralem" (1707, donec corrig.) | 166 |
| #30501 | Cornelius Jansen — All works | single title "Augustinus"; add the 1641 bull next to the 1654 decree | 164 |
| #32133 | Georg Scholtze — All works, 1680 | Georg Scholtz — All works, **1596**; the 1680 decree belongs to Georg Schönborner, "Politicorum libri VII" (new) | 295 |
| #29389 | Coptis Cristian — All works (author "Coptis Cristian") | single listing "Coptis Cristian" under Anonymous; the empty author is deleted | 77 |
| #28897 | Johannes Brentius — All works, 1596 | the same record at **1564** (father); the 1596 entry is the son, added as "Johannes Brentius the Younger" | 40 |
| #32261 | Johannes Stephanus — All works | Johannes Sleidanus ("Sleidanus Ioan.") | 304 |
| #29161 | William Clarke — All works | William Charke ("Charke Guil.") | 60 |

Judgement calls to confirm:

- **Coptis.** The page prints "Coptis Cristian. Ind. Trid." without "1. Cl.", so it is not all works of a person. What "Coptis Cristian" is, was not established.
- **The slug `aegidius-hunnius-all-works`** now forwards to Helfric Ulrich Hunnius (who was once misstored as Aegidius). Aegidius Hunnius has an entry of his own, so the script removes that alias and gives the slug to him.
- **No redirect** from the old Sleidanus and Charke slugs: "Johannes Stephanus" and "William Clarke" name other people.

## Left out on purpose

| Page | Printed | Why |
| --- | --- | --- |
| 21 | Balzac (de) H. | not a first-class mark; "et omnia scripta eiusdem auctoris" (1864), already stored as one record (#28614) |
| 49 | Capite (a) Fontium Christoph. | not first class; "reliqua vero ipsius opera" prohibited until corrected |
| 50 | Cardanus Hieron. | all works except the medical ones, until corrected; no "1. Cl." |
| 194 | Locke Jean. | "1. Cl." stands against one work only (Le christianisme raisonnable) |
| 203 | Marchetti Alessand. | "1. Cl." stands against one work only (the Lucretius translation) |
| 349 | Zasius Udalric. | "Opera omnia. Donec corrig." carries no decree date |

## Already in the database under another name or form

| Page | Printed | Existing record |
| --- | --- | --- |
| 29 | Bernardi Barthol. Cembergen. Pastor. | Bartholomaeus Bernardi (#28723), second line "— Idem" of the same entry |
| 42 | Brunus Iord. | Giordano Bruno — All works (#6553) |
| 43 | Bugenhagius Ioan. Pomeran. | Johannes Bugenhagen (#28951), listed a second time as Pomeranus |
| 53 | Cassander Georg. Brugen. | Georg Cassander, the "Opera" entry is stored as book #29078 |
| 116 | Faventinus Didimus, qui et Philippus Melanchthon. | Philipp Melanchthon (#29887), listed under the pen name Faventinus Didimus |
| 117 | Felinus Aretinus, qui et Martinus Bucerus. | Martin Bucer, listed under the pen name Felinus |
| 130 | Gerardus Andr. Hyperius. | Andreas Hyperius (#30425), same man |
| 132 | Gioberti Vinc. | Vincenzo Gioberti — All works (#6525) |
| 145 | Heiland. Valent. | combined record "Valentin Heiland; Philipp Heilbrunner" (#30273) |
| 148 | Herold Ioan. Acropolita. | same man as the line above (Herold Basil. Ioan. Acropolita) |
| 152 | Hobbes Thom. | Thomas Hobbes — All works (#6592, dated 1649; this entry prints 1709) |
| 155 | Huebmeir, seu Hubmtyer Balth. Pacimontanus. | Balthasar Hubmaier (#31415), listed a second time as Pacimontanus |
| 155 | Hume David. | David Hume — All works (#6598, dated 1761; this entry prints 1827) |
| 156 | Hutten (de), seu Huttenus Ulric. | S. Abydenus Corallus (Ulrich Hutten) (#29392), same man |
| 181 | Leti Greg. | Gregorio Leti — All works (#6636) |
| 198 | Machiavellus Nic. | Niccolò Machiavelli — All works (#6548) |
| 213 | Mento M., qui et Mento Gogrenius. | same man as Gogrenius Mento (p. 134) |
| 225 | Musaeus Raph. | combined record "Raphael Musaeus; Simon Musaeus; Andreas Musculus; Wolfgang Musculus" (#31255) |
| 225 | Musaeus Simon. | combined record (#31255) |
| 225 | Musculus Andr. | combined record (#31255) |
| 242 | Pandocheus Elias, qui et Guglielmus Postellus. | Guillaume Postel (#31435), listed under the pen name Pandocheus |
| 246 | Peristerius Hieron. | combined record "Hieronymus Peristerius; Wolfgang Peristerius" (#31504) |
| 260 | Proudhon P. J. | Pierre-Joseph Proudhon — All works (#6529) |
| 261 | Pupperus Ioan. Gocchianus, seu Gocchius. | Johannes Pupper (#30128), listed a second time as Gocchius |
| 290 | Sartorius Ioan. | Ioannes Tosarrius (#32527), who is "qui et Ioannes Sartorius" on p. 324 |
| 295 | Schmidlinus Iac., qui et Iacobus Andreae. | same man as Andreae Iac. (p. 10) |

## Entries to add

Names are proposed spellings, latinised where no common form is known. "Attach" = existing author id.

| Page | Printed | Proposed name | Mark | Year | Attach | Note |
| --- | --- | --- | --- | --- | --- | --- |
| 3 | Achridenus, seu Acridanus Leo. | Leo of Ohrid | App. | 1596 |  |  |
| 4 | Aemilius Alph. Chemnicen. | Alphonsus Aemilius | Trid. | 1564 |  |  |
| 4 | Aemilius Georg. Mansfelden. | Georg Aemilius | Trid. | 1564 |  |  |
| 4 | Aenetius Iac. | Jacobus Aenetius | App. | 1596 |  |  |
| 4 | Aepinus, seu Hepinus Ioan. | Johannes Aepinus | Trid. | 1564 |  |  |
| 8 | Alting Iac. | Jakob Alting | Opera | 1757 |  |  |
| 8 | Alting. Henr. | Heinrich Alting | Opera | 1757 | 22895 |  |
| 9 | Ampelander Wolfgang. | Wolfgang Ampelander | App. | 1596 |  |  |
| 9 | Amplia Ioan. Polonus. | Ioannes Amplia | App. | 1596 |  |  |
| 10 | Andreae Iac., alias Schmildlinus, pastor Goppingen. | Jakob Andreae | App. | 1596 |  |  |
| 17 | Ashwarby Ioan. | John Ashwarby | Trid. | 1564 |  |  |
| 21 | Baldanus Theoph. | Theophilus Baldanus | App. | 1596 |  |  |
| 21 | Balingius Nic. | Nicolaus Balingius | Trid. | 1564 |  |  |
| 21 | Balistarius Ioan. non ille Carmelita. | Ioannes Balistarius | Trid. | 1564 |  |  |
| 26 | Beierus Carol. Christoph. | Carolus Christophorus Beierus | App. | 1596 |  |  |
| 28 | Benthamus Thom. Anglus. | Thomas Bentham | Trid. | 1564 |  |  |
| 29 | Berexasius Petr. | Petrus Berexasius | App. | 1596 |  |  |
| 29 | Bergius Math. Brunsvicen. | Matthias Bergius | App. | 1596 |  |  |
| 29 | Beroaldus Matth. | Matthieu Béroalde | App. | 1596 |  |  |
| 29 | Berquinus Lud. | Louis de Berquin | App. | 1596 |  |  |
| 30 | Beumlerus Marc. Tigurinus. | Marc Beumler | App. | 1596 | 23212 |  |
| 31 | Beyer Christian. | Christian Beyer | Trid. | 1564 |  |  |
| 31 | Beyer German. | German Beyer | App. | 1596 |  |  |
| 31 | Beyer Hartman. | Hartmann Beyer | Trid. | 1564 |  |  |
| 32 | Bidenbachius Balthas. | Balthasar Bidembach | App. | 1596 |  |  |
| 32 | Bidenbachius Wilhelm. | Wilhelm Bidembach | App. | 1596 |  |  |
| 34 | Blaurerus Ambr. | Ambrosius Blarer | Trid. | 1564 |  |  |
| 34 | Blaurerus Thom. | Thomas Blarer | Trid. | 1564 |  |  |
| 34 | Bocerus Ioan. Lubecen. | Johannes Bocerus Lubecensis | App. | 1596 |  | the existing "Johannes Bocerus" (1679 book) looks like another man, so a new record |
| 35 | Boethius Henr. | Henricus Boethius | App. | 1596 |  |  |
| 35 | Boffinus Petr. | Petrus Boffinus | App. | 1596 |  |  |
| 39 | Bradfordus Ioan. | John Bradford | App. | 1596 |  |  |
| 39 | Brandeburgensis Achatius. | Achatius Brandeburgensis | App. | 1596 |  |  |
| 39 | Brandmullerus, seu Brandmillerus Ioan. | Johannes Brandmüller | App. | 1596 |  |  |
| 40 | Brentius Ioan. Filius. | Johannes Brentius the Younger | App. | 1596 |  | the existing "Johannes Brentius" record carries this entry's 1596 ban; it becomes the father (1564) |
| 40 | Breschwertibach Vitus | Vitus Breschwertibach | App. | 1596 |  |  |
| 42 | Bruck, seu Pontanus Greg. | Gregor Brück | Trid. | 1564 |  |  |
| 42 | Bruno Tob. | Tobias Bruno | App. | 1596 |  |  |
| 42 | Brunsvicensis Iac. | Iacobus Brunsvicensis | App. | 1596 | 23401 |  |
| 42 | Bucerus Mart. | Martin Bucer | Trid. | 1564 | 23412 |  |
| 43 | Buchananus Georg. Scotus. | Georgius Buchananus | App. | 1596 |  | "george-buchanan" is taken by a modern author |
| 45 | Burgovius Franc. | Franciscus Burgovius | App. | 1596 |  |  |
| 45 | Burgundia (a) Iac. | Jacques de Bourgogne | App. | 1596 |  |  |
| 45 | Buslebius Ioan. | Joannes Buslebius | App. | 1596 |  |  |
| 45 | Buteleius Xist. Augustanus. | Xystus Buteleius | App. | 1596 |  | probably Xystus Betuleius (Sixt Birck); printed "Buteleius" |
| 47 | Calfhillus Iac. | James Calfhill | App. | 1596 |  |  |
| 47 | Calvinus Ant. | Antoine Calvin | Trid. | 1564 |  |  |
| 57 | Cave Guil. | William Cave | Opera | 1700 |  |  |
| 58 | Cellarius Diethelm. | Diethelm Cellarius | Trid. | 1564 |  |  |
| 58 | Celsus Minus. | Mino Celsi | App. | 1596 |  |  |
| 60 | Chemnicius Matth. | Matthaeus Chemnitz | App. | 1596 |  |  |
| 60 | Chemnicius, seu Kemnitius Martin. | Martin Chemnitz | App. | 1596 |  |  |
| 61 | Cholinus Petr. | Petrus Cholinus | Trid. | 1564 |  |  |
| 64 | Clarenbach, seu Clarebachus Adolph. | Adolf Clarenbach | Trid. | 1564 |  |  |
| 66 | Codomanus Laurent. | Laurentius Codomannus | App. | 1596 |  |  |
| 66 | Codonius Georg. | Georgius Codonius | App. | 1596 |  |  |
| 66 | Coelestinus Georg. | Georg Coelestin | Trid. | 1564 |  |  |
| 66 | Coelestinus Ioan. Frid. | Johann Friedrich Coelestin | Trid. | 1564 |  |  |
| 66 | Coeltanius Nic. | Nicolaus Coeltanius | App. | 1596 |  |  |
| 66 | Cognatus Gilbert. Nazarenus. | Gilbertus Cognatus | Trid. | 1564 | 23728 |  |
| 68 | Collin de Plancy J. A. S. | Jacques-Albin-Simon Collin de Plancy | Opera | 1827 | 23747 |  |
| 69 | Colus Guil. | Guilielmus Colus | App. | 1596 |  |  |
| 69 | Colzeburgius Matth. | Matthias Colzeburgius | App. | 1596 |  |  |
| 78 | Cordatus Conrad. | Conrad Cordatus | Trid. | 1564 |  |  |
| 78 | Corderius Maturenus | Mathurin Cordier | Trid. | 1564 |  |  |
| 80 | Coxus Leonard. | Leonard Cox | App. | 1596 |  |  |
| 80 | Coxus Richard. | Ricardus Coxus | App. | 1596 |  | "richard-cox" is taken by a modern author |
| 80 | Cranmerus Thom. | Thomas Cranmer | Trid. | 1564 |  |  |
| 80 | Crellius Fortunat. | Fortunatus Crellius | App. | 1596 |  |  |
| 81 | Critius Andr. Polonus. | Andrzej Krzycki | App. | 1596 |  |  |
| 82 | Curio Coelius Secund. | Celio Secondo Curione | Trid. | 1564 |  |  |
| 84 | Dasypodius Petr. | Petrus Dasypodius | App. | 1596 |  |  |
| 84 | Dathaenus Petr. | Petrus Dathenus | App. | 1596 |  |  |
| 91 | Dillerus Petr. | Petrus Dillerus | App. | 1596 |  |  |
| 95 | Toletus Steph. | Étienne Dolet | Trid. | 1564 |  | printed "Toletus Steph." between Dogninus and Dolscius: a printer's error for Doletus |
| 96 | Draco, seu Draconites Ioan. | Johann Draconites | Trid. | 1564 | 24111 |  |
| 97 | Dresserus Matth. | Matthias Dresser | Trid. | 1564 | 24118 |  |
| 99 | Eberstain (ab) Ludov. | Ludovicus ab Eberstain | Trid. | 1564 |  |  |
| 99 | Ebnerus Erasm. | Erasmus Ebner | Trid. | 1564 |  |  |
| 102 | Enchaustius Huldrychus. | Huldrychus Enchaustius | Trid. | 1564 |  |  |
| 103 | Eobanus Helius Hessus. | Helius Eobanus Hessus | Trid. | 1564 |  |  |
| 106 | Erbius, seu Erbenus Math. | Matthias Erbius | App. | 1596 |  |  |
| 114 | Faber Basil. Soran. | Basilius Faber | App. | 1596 |  |  |
| 114 | Faber Martin. | Martinus Faber | App. | 1596 |  |  |
| 114 | Fabricius Andr. Chemnicen. | Andreas Fabricius | Trid. | 1564 |  |  |
| 114 | Fabricius Ioan. | Ioannes Fabricius | Trid. | 1564 | 24326 | attaches to the existing record, which may hold more than one Johannes Fabricius |
| 117 | Ferrariensis Petr. | Petrus Ferrariensis | Trid. | 1564 |  |  |
| 118 | Feuguereius. seu Frugueraeus Guil. | Guilielmus Feuguereius | App. | 1596 |  |  |
| 118 | Feurus Richard. | Richardus Feurus | App. | 1596 |  |  |
| 119 | Figulus Sebast. | Sebastian Figulus | App. | 1596 |  |  |
| 119 | Filis pastor Halberstadien. | Filis, pastor Halberstadiensis | App. | 1596 |  | name unclear: kept as printed ("Filis pastor") |
| 119 | Filis pastor in Austria. | Filis, pastor in Austria | App. | 1596 |  | name unclear: kept as printed ("Filis pastor") |
| 119 | Fischerus Samuel. | Samuel Fischer | App. | 1596 |  |  |
| 119 | Fischerus Wilich. | Wilich Fischer | App. | 1596 |  |  |
| 123 | Frechtus Martin. | Martin Frecht | Trid. | 1564 |  |  |
| 123 | Frederus Ioan. | Johannes Freder | Trid. | 1564 |  |  |
| 124 | Frevhub Andr. | Andreas Frevhub | Trid. | 1564 |  | "Frevhub" is what the page prints |
| 124 | Freydangus Iac. | Iacobus Freydangus | Trid. | 1564 |  |  |
| 124 | Frit Ioan. Londinen. | John Frith | Trid. | 1564 |  |  |
| 125 | Froschelius Sebast. | Sebastian Fröschel | Trid. | 1564 |  |  |
| 125 | Froscoverus Cristoph. | Christoph Froschauer | Trid. | 1564 |  |  |
| 125 | Fulda Andr. | Andreas Fulda | App. | 1596 |  |  |
| 126 | Funccius Ioan. Noribergen. | Johann Funck | Trid. | 1564 |  |  |
| 126 | Gajal Rod. | Rodericus Gajal | Trid. | 1564 |  |  |
| 126 | Galecus Nic. | Nicolaus Galecus | Trid. | 1564 |  |  |
| 127 | Gallus Ioan. | Ioannes Gallus | Trid. | 1564 |  |  |
| 127 | Gallus Nic. | Nikolaus Gallus | Trid. | 1564 |  |  |
| 128 | Gast. Hiob. | Hiob Gast | Trid. | 1564 |  |  |
| 128 | Gastius Ioan. Brisacen. | Johann Gast | Trid. | 1564 | 24510 |  |
| 130 | Gentilletus, seu Gentiletus Innoc. I. C. Delphinen. | Innocent Gentillet | App. | 1596 |  |  |
| 130 | Gerlachius Steph. | Stephan Gerlach | App. | 1596 |  |  |
| 130 | Gerlachius Theobald. Billicanus. | Theobald Gerlach Billicanus | Trid. | 1564 |  |  |
| 130 | Gernhard Bartholom. | Bartholomaeus Gernhard | App. | 1596 |  |  |
| 131 | Gerrarde Phil. | Philip Gerrard | App. | 1596 |  |  |
| 134 | Gogrenius Mento. | Mento Gogreve | App. | 1596 |  |  |
| 134 | Gödemann Gasp. | Caspar Gödemann | App. | 1596 |  |  |
| 135 | Gorlitz (de) Andr. prof. Lipsien. | Andreas de Gorlitz | App. | 1596 |  |  |
| 138 | Grimoaldus Nic. | Nicholas Grimald | App. | 1596 |  |  |
| 138 | Grindallus Edmund. Anglus. | Edmund Grindal | App. | 1596 |  |  |
| 139 | Grynaeus Georg. Bodicenus. | Georg Grynaeus | App. | 1596 |  |  |
| 139 | Grynaeus Iac. | Jakob Grynaeus | App. | 1596 |  |  |
| 139 | Grynaeus Simon. | Simon Grynaeus | Trid. | 1564 |  |  |
| 139 | Gryphius Otho Goarinus Cattus. | Otho Gryphius | App. | 1596 |  |  |
| 143 | Haftitius Petr. | Petrus Haftitius | App. | 1596 |  |  |
| 143 | Haggerus Mich. | Michael Haggerus | App. | 1596 |  |  |
| 143 | Hallerus Berthold. | Berchtold Haller | Trid. | 1564 |  |  |
| 143 | Hallis Iac. | Iacobus Hallis | Trid. | 1564 |  |  |
| 143 | Hamelle (de), seu Hamellaeus Godofred. | Godefridus Hamellaeus | App. | 1596 |  |  |
| 144 | Hanerus Ioan. | Johann Haner | App. | 1596 |  |  |
| 144 | Hanmerus Meredith. | Meredith Hanmer | App. | 1596 |  |  |
| 144 | Hantz Gasp. | Caspar Hantz | App. | 1596 |  |  |
| 144 | Hardebergius Albert. | Albert Hardenberg | App. | 1596 |  | printed "Hardebergius" |
| 145 | Heerbrandus Iac. | Jakob Heerbrand | App. | 1596 |  |  |
| 145 | Heidenreich Esaias. | Esaias Heidenreich | App. | 1596 |  |  |
| 145 | Heidenreich, seu Hedericus Ioan. | Johann Heidenreich | App. | 1596 |  |  |
| 146 | Helbach (ab) Wendelin. | Wendelin von Helbach | Trid. | 1564 |  |  |
| 146 | Heldelinus Gasp. | Caspar Heldelinus | Trid. | 1564 |  |  |
| 146 | Hellingus Maurit. | Mauritius Helling | App. | 1596 |  |  |
| 146 | Helmboldus Lud. | Ludwig Helmbold | App. | 1596 |  |  |
| 146 | Hempelus, seu Hempelius Mich. | Michael Hempel | App. | 1596 |  |  |
| 146 | Henning M. Mich. Dresden. | Michael Henning | App. | 1596 |  |  |
| 146 | Henninges Hieron. | Hieronymus Henninges | App. | 1596 | 24754 |  |
| 147 | Herforde, seu Herefordius Nic. Anglus. | Nicholas Hereford | Trid. | 1564 |  |  |
| 148 | Herold Basil. Ioan. Acropolita. | Basilius Johannes Herold | Trid. | 1564 |  | also covers the next line, "Herold Ioan. Acropolita" |
| 148 | Hervagius Ioan. | Johannes Herwagen | Trid. | 1564 |  |  |
| 148 | Herzbebg Ioan. | Ioannes Herzberg | Trid. | 1564 |  | printed "Herzbebg" |
| 148 | Hesenerus Valent. | Valentinus Hesenerus | Trid. | 1564 |  |  |
| 148 | Heshusius Tileman. | Tilemann Heshusius | Trid. | 1564 |  |  |
| 148 | Hessus Hehman. | Hehman Hessus | Trid. | 1564 |  |  |
| 148 | Hessus Ioan. | Ioannes Hessus | Trid. | 1564 |  |  |
| 148 | Hetzer Lucas Torgen. | Lucas Hetzer | Trid. | 1564 |  |  |
| 148 | Hetzer, seu Hetzerus Lud. | Ludwig Hätzer | Trid. | 1564 |  |  |
| 149 | Heymarius Magdalen. | Magdalenus Heymarius | App. | 1596 |  |  |
| 152 | Hockerius Jodoc. | Jodocus Hocker | App. | 1596 |  |  |
| 153 | Hofmannus Martin. | Martinus Hofmannus | App. | 1596 |  |  |
| 153 | Hofmannus Melchior. | Melchior Hoffman | Trid. | 1564 |  |  |
| 153 | Holderius Wilhelm. | Wilhelm Holder | App. | 1596 |  |  |
| 153 | Hombergius Gasp. | Gaspar Hombergius | App. | 1596 |  |  |
| 154 | Hoperus, sive Hooperus Ioan. Anglus. | John Hooper | Trid. | 1564 |  |  |
| 154 | Hoppius Adam. | Adam Hoppius | Trid. | 1564 |  |  |
| 155 | Houwaert Balth. | Balthasar Houwaert | App. | 1596 |  |  |
| 155 | Hugo Ioan. | Johannes Hugo | App. | 1596 |  |  |
| 155 | Hunnius Aegid. | Aegidius Hunnius | Trid. | 1564 |  |  |
| 156 | Husanus Henr. | Heinrich Husanus | App. | 1596 |  |  |
| 156 | Huschinus Ioan. | Ioannes Huschinus | Trid. | 1564 |  |  |
| 156 | Huserus Ioan. | Ioannes Huserus | Trid. | 1564 |  |  |
| 156 | Huss, seu Ioan. | Jan Hus | Trid. | 1564 |  |  |
| 156 | Huttenus Matth. | Matthaeus Huttenus | App. | 1596 |  |  |
| 161 | Irenaeus Ioan. | Ioannes Irenaeus | App. | 1596 |  |  |
| 166 | Joye Georg. Bedfordien. | George Joye | App. | 1596 |  |  |
| 166 | Judex Matth. | Matthaeus Judex | Trid. | 1564 |  |  |
| 167 | Julius Hadrian. | Hadrianus Julius | Trid. | 1564 |  |  |
| 169 | Kednadon Palatinus a Straswick. | Kednadon Palatinus a Straswick | App. | 1596 |  | person not identified |
| 169 | Kemerius Paul. | Paulus Kemerius | App. | 1596 |  |  |
| 169 | Kenerus Ioan. | Ioannes Kenerus | App. | 1596 |  |  |
| 169 | Keyser Philip. | Philip Keyser | App. | 1596 |  |  |
| 171 | Knipperdolling Bernard. | Bernhard Knipperdolling | Trid. | 1564 |  |  |
| 171 | Knoblonchus Ioan. | Johann Knobloch | Trid. | 1564 |  |  |
| 177 | Lasdenus Baptista. | Baptista Lasdenus | Trid. | 1564 |  |  |
| 181 | Lepusculus Sebast. | Sebastian Lepusculus | Trid. | 1564 |  |  |
| 190 | Liberinus Abdias. | Abdias Liberinus | App. | 1596 |  |  |
| 194 | Lollardus Waltherus. | Walter Lollard | Trid. | 1564 |  |  |
| 196 | Lorichius Reinhard. Hadamarius. | Reinhard Lorichius | Trid. | 1564 |  |  |
| 197 | Lukawitz (de) Ioan. | Ioannes de Lukawitz | Trid. | 1564 |  |  |
| 198 | Lycosthenes Conrad. | Conrad Lycosthenes | Trid. | 1564 |  |  |
| 198 | Lysmaninus seu Lismaninus Franc. | Francesco Lismanino | Trid. | 1564 |  |  |
| 198 | Lyttichius Albert. | Albert Lyttich | App. | 1596 |  |  |
| 201 | Maler Wolfgang. | Wolfgang Maler | Trid. | 1564 |  |  |
| 201 | Malescot (de) Steph. | Étienne de Malescot | Trid. | 1564 |  |  |
| 202 | Mantelius Ioan. | Ioannes Mantelius | Trid. | 1564 |  |  |
| 202 | Mantzius Felix. | Felix Mantz | Trid. | 1564 | 25434 | attaches to the existing record, whose 1621 book may be by another Mantz |
| 205 | Marloratus Augustin. | Augustin Marlorat | App. | 1596 |  |  |
| 205 | Maroldus Ortolph. Francus. | Ortolph Maroldus | Trid. | 1564 |  |  |
| 205 | Marstaller Christoph. | Christoph Marstaller | App. | 1596 |  |  |
| 206 | Martiniko | Martiniko | Trid. | 1564 |  | printed as one word, person not identified |
| 206 | Martius Wolfgang. | Wolfgang Martius | App. | 1596 |  |  |
| 210 | Megander Gasp. Tigurinus. | Kaspar Megander | Trid. | 1564 |  |  |
| 210 | Melhoverus Christoph. | Christoph Melhofer | Trid. | 1564 |  |  |
| 213 | Mentrius Metterus adversus Balearium episcopum. | Mentrius Metterus | App. | 1596 |  | looks like a pen name; braced with Mento under "1. Cl. App." |
| 214 | Merckel Valentin. | Valentin Merckel | App. | 1596 |  |  |
| 214 | Mercklinus Conrad. | Conrad Mercklin | App. | 1596 |  |  |
| 215 | Meyer Sebast. | Sebastian Meyer | Trid. | 1564 |  |  |
| 215 | Meyer Simon. | Simon Meyer | App. | 1596 |  |  |
| 216 | Milichius Iac. | Jakob Milich | Trid. | 1564 |  |  |
| 219 | Molinos (de) Mich. | Miguel de Molinos | Opera | 1687 |  |  |
| 219 | Mollerus Henr. | Heinrich Moller | App. | 1596 |  |  |
| 219 | Mollerus Martin. | Martin Moller | App. | 1596 |  |  |
| 224 | Munderus Henr. Stenius. | Henricus Stenius Munderus | App. | 1596 |  |  |
| 225 | Musculus Abraham. | Abraham Musculus | App. | 1596 |  |  |
| 225 | Mutius Huldricus Hugvaldus. | Huldreich Mutius | Trid. | 1564 |  |  |
| 225 | Myconius Frider. | Friedrich Myconius | Trid. | 1564 |  |  |
| 225 | Myconius Oswaldus. | Oswald Myconius | Trid. | 1564 |  |  |
| 225 | Mylius Crato. | Crato Mylius | Trid. | 1564 |  |  |
| 225 | Mylius Georg. | Georg Mylius | App. | 1596 |  |  |
| 225 | Mylius Henr. | Heinrich Mylius | App. | 1596 |  |  |
| 225 | Naogeorgus Theodorus. | Theodorus Naogeorgus | App. | 1596 |  |  |
| 225 | Neander Conrad. Borgen. | Konrad Neander | App. | 1596 |  |  |
| 225 | Neander Mich. Soravien. | Michael Neander | App. | 1596 |  |  |
| 226 | Neccerus, seu Neckerus Georg. | Georg Necker | Trid. | 1564 |  |  |
| 227 | Nicolaus Henr. | Hendrik Niclaes | App. | 1596 |  | printed "Nicolaus Henr." with "libri omnes his litteris signati H. N."; not the Henricus Nicolai already in the database |
| 227 | Niger Georg. | Georg Niger | App. | 1596 |  |  |
| 227 | Nigrinus Georg. | Georg Nigrinus | App. | 1596 |  |  |
| 231 | Nycolis Philip. | Philippus Nycolis | App. | 1596 |  |  |
| 232 | Odonus Ioan. Ang. | Johannes Angelus Odonus | App. | 1596 |  |  |
| 233 | Oldendorpius Ioan. | Johann Oldendorp | Trid. | 1564 |  |  |
| 233 | Oldus Ioan. | Ioannes Oldus | App. | 1596 |  |  |
| 233 | Olearius Ioan. Wesalien. | Ioannes Olearius | App. | 1596 |  |  |
| 234 | Opitius Iosue. | Josua Opitz | App. | 1596 |  |  |
| 234 | Oporinus Ioan. | Johannes Oporinus | Trid. | 1564 |  |  |
| 239 | Otho Anton. Hertzbergen. | Anton Otho | Trid. | 1564 |  |  |
| 239 | Ottherus Iac. | Jakob Otter | Trid. | 1564 |  |  |
| 241 | Palingenius Elias. | Elias Palingenius | App. | 1596 |  |  |
| 241 | Palladius Petr. | Petrus Palladius | App. | 1596 |  |  |
| 242 | Palmerius Ioan. | Ioannes Palmerius | App. | 1596 |  |  |
| 242 | Pancratius Andr. | Andreas Pancratius | App. | 1596 |  |  |
| 242 | Pandochaeus Ioan. | Ioannes Pandochaeus | App. | 1596 |  |  |
| 243 | Parkerus Matth. pseudo-archiepiscopus Cantuariensis. | Matthew Parker | App. | 1596 |  |  |
| 243 | Parkhurstus Ioan. | John Parkhurst | App. | 1596 |  |  |
| 244 | Pastoralis Adamus. | Adamus Pastoralis | Trid. | 1564 |  |  |
| 245 | Peiferus David Lipsius. | David Peifer | Trid. | 1564 |  |  |
| 245 | Pelhrzimow (de), seu Pelhizimov Nic. Thaborensium pseudo-episcopus. | Nicholas of Pelhřimov | Trid. | 1564 |  |  |
| 246 | Peregrinus Iac. | Iacobus Peregrinus | App. | 1596 |  |  |
| 247 | Perren Franc. | Franciscus Perren | App. | 1596 |  |  |
| 248 | Petreus Henr. Herdesian. | Henricus Petreus Herdesianus | App. | 1596 |  |  |
| 248 | Petrius Andr. | Andreas Petrius | App. | 1596 |  |  |
| 249 | Pfeil Ioan. | Ioannes Pfeil | App. | 1596 |  |  |
| 249 | Philarchus Valerius. | Valerius Philarchus | Trid. | 1564 |  |  |
| 249 | Phylargyrus Matth. | Matthias Phylargyrus | Trid. | 1564 |  |  |
| 250 | Philologus Ioan. | Ioannes Philologus | Trid. | 1564 |  |  |
| 250 | Philonius Ioan. Dugo. | Johannes Dugo Philonius | Trid. | 1564 |  |  |
| 252 | Pincierus Ioan. veteranus. | Ioannes Pincierus | App. | 1596 |  |  |
| 253 | Pistorius Ierem. | Jeremias Pistorius | Trid. | 1564 |  |  |
| 253 | Pistorius Ioan. a Worden. | Ioannes Pistorius a Worden | Trid. | 1564 |  |  |
| 255 | Pollicarius Ioan. Cygnaeus. | Johannes Pollicarius | Trid. | 1564 |  |  |
| 256 | Posselius Ioan. | Johannes Posselius | Trid. | 1564 |  |  |
| 256 | Pouchenius Andr. | Andreas Pouchenius | App. | 1596 |  |  |
| 257 | Poza Ioan. Bapt. | Juan Bautista Poza | Opera | 1632 | 26101 |  |
| 257 | Praepositus Iac., ille qui scripsit historiam utriusque captivitatis propter verbum Dei. | Jacobus Praepositus | Trid. | 1564 |  |  |
| 257 | Praetorius Abdias. | Abdias Praetorius | App. | 1596 |  |  |
| 257 | Praetorius Zach. | Zacharias Praetorius | App. | 1596 |  |  |
| 261 | Pullanus Ioan. | Ioannes Pullanus | App. | 1596 |  |  |
| 261 | Pumekchius Hieron. | Hieronymus Pumekchius | App. | 1596 |  |  |
| 261 | Purpurei Ioan. | Ioannes Purpureus | App. | 1596 |  |  |
| 261 | Purvey, seu Purvejus Ioan. Anglus. | John Purvey | App. | 1596 |  |  |
| 263 | Radensis Wilhelm. | Wilhelm Radensis | Trid. | 1564 |  |  |
| 263 | Radivil, seu Radzivil Nic. Palatinus Wilnen. | Mikołaj Radziwiłł | Trid. | 1564 |  |  |
| 263 | Radspinner Samuel. | Samuel Radspinner | Trid. | 1564 |  |  |
| 264 | Raida, seu Reida Balth. | Balthasar Raida | App. | 1596 |  |  |
| 264 | Ramus Petr. | Petrus Ramus | App. | 1596 |  |  |
| 267 | Recordus Robert. | Robert Recorde | App. | 1596 |  |  |
| 269 | Reich Steph. | Stephan Reich | App. | 1596 |  |  |
| 269 | Reiter Christoph. | Christoph Reiter | App. | 1596 |  |  |
| 275 | Rhegius, seu Regius Urban. | Urbanus Rhegius | Trid. | 1564 |  |  |
| 275 | Rhellicanus Ioan. Tigurin. | Johannes Rhellicanus | Trid. | 1564 |  |  |
| 275 | Rhodius Ioan. | Ioannes Rhodius | App. | 1596 |  |  |
| 275 | Rhodomanus Laurent. | Laurentius Rhodoman | App. | 1596 |  |  |
| 276 | Richardus Christoph. | Christophorus Richardus | App. | 1596 |  |  |
| 276 | Richardus Ioan. Ossanaeus. | Ioannes Richardus Ossanaeus | App. | 1596 |  |  |
| 276 | Ridleius, seu Ridley Nic. | Nicholas Ridley | Trid. | 1564 |  |  |
| 278 | Ritter Laur. | Laurentius Ritter | App. | 1596 |  |  |
| 278 | Ritter Matth. | Matthias Ritter | App. | 1596 |  |  |
| 282 | Rorarius Georg. | Georg Rörer | Trid. | 1564 |  |  |
| 282 | Rosinus Barthol. | Bartholomaeus Rosinus | Trid. | 1564 |  |  |
| 283 | Rotingus Mich. | Michael Roting | Trid. | 1564 |  |  |
| 285 | Ruthenus. | Ruthenus | Trid. | 1564 |  | one word only, person not identified |
| 290 | Sarcerius Gul. | Wilhelm Sarcerius | App. | 1596 |  |  |
| 293 | Savonensis Hieron. | Hieronymus Savonensis | Trid. | 1564 |  |  |
| 293 | Scamblerus Edmund. pseudo-episcopus Petroburgen. | Edmund Scambler | App. | 1596 |  |  |
| 294 | Schachtius Valentin. | Valentin Schacht | App. | 1596 |  |  |
| 294 | Schadaeus Elias. | Elias Schadaeus | App. | 1596 |  |  |
| 294 | Schalingius Martin. Faren. | Martin Schalling | App. | 1596 |  |  |
| 294 | Schegkius Iac. | Iacobus Schegkius | Trid. | 1564 | 26579 |  |
| 294 | Schelting. Ioan. | Ioannes Schelting | Trid. | 1564 |  |  |
| 294 | Schenck Iac. | Jakob Schenck | Trid. | 1564 |  |  |
| 295 | Schmaltzing Georg. | Georg Schmalzing | App. | 1596 |  |  |
| 295 | Schmid Adamus. | Adam Schmid | App. | 1596 |  |  |
| 295 | Schmidius Nic. | Nicolaus Schmidt | App. | 1596 |  |  |
| 295 | Schneider Math. | Matthias Schneider | App. | 1596 |  |  |
| 295 | Schnepffius Ioan. | Johannes Schnepff | Trid. | 1564 |  |  |
| 296 | Schoppius Andr. | Andreas Schoppe | App. | 1596 |  |  |
| 296 | Schreck Conrad. | Conrad Schreck | Trid. | 1564 |  |  |
| 296 | Schreckenfuchsius Erasm-Oswald. | Erasmus Oswald Schreckenfuchs | Trid. | 1564 |  |  |
| 296 | Schubertus Clem. | Clemens Schubert | App. | 1596 |  |  |
| 297 | Schweiglinus Leonard. | Leonhard Schweiglin | App. | 1596 |  |  |
| 300 | Secerius Ioan. | Johannes Secerius | Trid. | 1564 |  |  |
| 301 | Sellarius Mich. | Michael Sellarius | Trid. | 1564 |  |  |
| 302 | Sertorius Ioan. Leonard. | Ioannes Leonardus Sertorius | Trid. | 1564 |  |  |
| 302 | Serveto Mich. | Michael Servetus | Trid. | 1564 | 11765 |  |
| 303 | Simlerus Iosias. | Josias Simler | Trid. | 1564 |  |  |
| 303 | Simlerus Petr. | Petrus Simler | Trid. | 1564 | 26708 |  |
| 305 | Sneyderus Simon. | Simon Sneyderus | App. | 1596 |  |  |
| 305 | Socinus Lael. | Lelio Sozzini | App. | 1596 |  |  |
| 308 | Spangenbergius Ioan. | Johannes Spangenberg | Trid. | 1564 | 26766 |  |
| 312 | Steurlin Ioan. | Johannes Steurlin | App. | 1596 |  |  |
| 312 | Storkius Nic. | Nikolaus Storch | Trid. | 1564 |  |  |
| 314 | Stumpff Ioan. | Johannes Stumpf | Trid. | 1564 |  |  |
| 314 | Suevius Sigismund. | Sigismund Suevus | App. | 1596 |  |  |
| 314 | Sulcerus, seu Sultzaerus Simon. | Simon Sulzer | Trid. | 1564 |  |  |
| 318 | Taverner Ricard. | Richard Taverner | App. | 1596 |  |  |
| 324 | Tracius Richard. de Todyngton. | Richard Tracy | Trid. | 1564 |  |  |
| 330 | Upton Nic. | Nicholas Upton | App. | 1596 |  |  |
| 330 | Uranius Mich. | Michael Uranius | App. | 1596 |  |  |
| 331 | Utenhovius Ioan. | Johannes Utenhove | App. | 1596 |  |  |
| 331 | Vadianus Ioach. | Joachim Vadian | Trid. | 1564 |  |  |
| 333 | Vehus Hieron. | Hieronymus Vehus | App. | 1596 |  |  |
| 334 | Venatorius, alias Gechauff Thom. | Thomas Venatorius | Trid. | 1564 |  |  |
| 334 | Vergerius Petr. Paul. | Pietro Paolo Vergerio | Trid. | 1564 | 24584 |  |
| 335 | Verus Gratian. | Gratianus Verus | App. | 1596 |  |  |
| 338 | Vinitor. | Vinitor | App. | 1596 |  | one word only, person not identified |
| 342 | Wagnerus Phil. | Philipp Wagner | App. | 1596 |  |  |
| 343 | Waldnerus Wolfgang. | Wolfgang Waldner | Trid. | 1564 |  |  |
| 343 | Waldus Petr. | Peter Waldo | Trid. | 1564 |  |  |
| 343 | Warenborg, seu Warenburgus Petr. ab Altenkirchen. | Petrus Warenburgus | App. | 1596 |  |  |
| 343 | Wattes Petr. | Petrus Wattes | App. | 1596 |  |  |
| 343 | Wellerus Hieron. Friburgen. | Hieronymus Weller | Trid. | 1564 |  |  |
| 343 | Welpius Henr. Lingen. | Henricus Welpius | Trid. | 1564 | 27264 | attaches to the existing record (books banned 1646 and 1661) |
| 344 | Wesenbecius Ioan. | Ioannes Wesenbecius | App. | 1596 |  |  |
| 344 | Westhemerus, seu Vesthemerus Bartholom. | Bartholomaeus Westheimer | Trid. | 1564 |  |  |
| 344 | Whitgiftus Ioan. | John Whitgift | App. | 1596 |  |  |
| 344 | Whithedus, seu Withedus David. | David Whitehead | App. | 1596 |  |  |
| 344 | Wibalius Ioan. Monten. | Ioannes Wibalius | App. | 1596 |  |  |
| 345 | Wick Ioan. | Johannes Wick | Trid. | 1564 |  |  |
| 345 | Wiclefus Ioan. | John Wycliffe | Trid. | 1564 |  |  |
| 345 | Wildius Melch. | Melchior Wild | App. | 1596 |  |  |
| 345 | Willebrochius Ioan. Dantiscan. | Ioannes Willebrochius | Trid. | 1564 |  |  |
| 345 | Willichius Iodoc. | Jodocus Willich | Trid. | 1564 |  |  |
| 346 | Wirth Petr. | Petrus Wirth | App. | 1596 |  |  |
| 346 | Wissenburgius, sive Lumburgensis Otho. | Otho Wissenburgius | App. | 1596 |  |  |
| 346 | Wistadius Thom. | Thomas Wistadius | App. | 1596 |  |  |
| 346 | Wolfius Henr. | Heinrich Wolf | App. | 1596 |  |  |
| 346 | Wolfius Thom. | Thomas Wolf | App. | 1596 |  |  |
| 346 | Wolfius, seu Wolphius Iohan. Tigurin. | Johannes Wolf | App. | 1596 |  |  |
| 348 | Xylander Gulielm. | Wilhelm Xylander | App. | 1596 |  |  |
| 349 | Zanchius, seu Zanchus Hieron. | Girolamo Zanchi | App. | 1596 |  |  |
| 349 | Zander Otho. | Otho Zander | App. | 1596 |  |  |
| 349 | Zangerus Ioan. | Johannes Zanger | App. | 1596 | 27334 |  |
| 349 | Zieglerus Iac. | Jacob Ziegler | Trid. | 1564 |  |  |

## How far to trust this

- Four readers each took a quarter of the 350 main-list pages and listed every first-class entry with its printed mark.
- 293 candidates on pages with names the OCR text did not confirm were read a second time: 292 matched, 1 was wrong (Cardanus, excluded). No spelling or Trid./App. errors.
- Recall: of 870 OCR lines containing "1. Cl.", all 63 without an automatic counterpart were accounted for by hand. No gap was found, but the OCR cannot show entries whose mark sits on a brace.
- Not every one of the 356 entries was read twice. Mismatched names are the likeliest remaining error.
- The appendix (pp. 351–352) has no first-class entry.

## Seen on the way, not changed

- Printed year differs from the stored year: #32147 Schroteisen (1596, page 1564); #31229 Mosellanus (1564, page 1596); #31220 Mornay (1621, page 1596); #28723 Bernardi (1564, second line prints App.); #6592 Hobbes (1649, page 1709); #6598 Hume (1761, page 1827).
- Combined author records to split: #31255 (two Musaeus and two Musculus; also printed Trid., stored 1596), #31504 (two Peristerius), #30273 (Heiland and Heilbrunner).
- Stored as "All works" without a "1. Cl." mark on the page: #32764 (Vorstius), #29894 (Felde), #32573 (Tricassus), #29051 (Raymond Caron).
- Possible duplicate pairs: #30656 / #32551 (Hortensius Landus / Tranquillus), #28657 / #32806 (Gansfort), #29392 (Hutten under a pen name) next to author 24888.
- #30034 "Gancaeus" looks like a misreading of Garcaeus. #30502, by Jansenius Philipp, hangs under Cornelius Jansen.
- Several older "— All works" books lack `is_blanket_works` (for example #6525, #6548, #6592, #6598, #6636).

## After applying

`refresh_all_materialized_views()`, `scripts/audit-integrity.ts`, bust the pages the script prints. The new records are thin pages for mostly obscure 16th-century authors; run the usual enrichment with `--ids-file` if wanted (the backup file lists the new ids).
