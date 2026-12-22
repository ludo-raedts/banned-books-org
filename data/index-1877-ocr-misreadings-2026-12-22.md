# Index 1877: misread author names (2026-12-22)

Author records created by the import of the 1877 Index Librorum Prohibitorum (ban source 13482) whose name differs from what the page prints. **Applied to the database on 2026-12-22**; the pre-change rows are in `data/index-1877-ocr-backup-2026-12-22.json`. The "now" columns below show the names as they were before.

## Coverage

- 2,761 author records come only from this import. 2,201 were read by eye against the page scan.
- The other 560 were not read: 547 match a name in the 1938 Index, 13 could not be located on a page (among them Gummarus Huygens, Hieronymus Wolf, Herbert Thorndike, Philipp van Limborch).
- Each proposed name was re-rendered beside its page crop, and every book of a renamed author was traced back to the source line the crop came from.
- Scan page = printed page (archive.org leaf minus 56). The page scan is authoritative, not the OCR text.
- Book titles were **not** swept (see "Not done").

## Totals

| action | count |
|---|---|
| author renames | 911 |
| records merged into one that already has the name | 13 |
| single books moved to the right author | 14 |
| wrong biography/photo removed | 2 |
| held, not changed | 12 |

Database rows changed (`scripts/archive/_fix_index_1877_ocr_2026_12.ts`): 911 authors renamed, 11 created, 18 deleted (13 merged, 5 without books); 27 book-author links moved and 1 removed; 345 "All works" books retitled, 4 merged away, 1 more book retitled; 3 duplicate bans removed and 1 moved; 924 author and 350 book slug aliases added; 2 author profiles cleared.

## Renames where the name was a different one, not only misspelled

| author id | now | printed | page |
|---|---|---|---|
| 22879 | Heron of Alexandria | Heliodorus Alexicacus | [7](https://archive.org/details/index-librorum-prohibitorum-catholic/page/7/mode/1up) |
| 22923 | Gisbertus Voetius | Gisbertus Amstelius | [9](https://archive.org/details/index-librorum-prohibitorum-catholic/page/9/mode/1up) |
| 23373 | Henri de Rohan | Henricus Breulaeus | [40](https://archive.org/details/index-librorum-prohibitorum-catholic/page/40/mode/1up) |
| 23514 | Carlo Carafa | Ioannes Carion | [50](https://archive.org/details/index-librorum-prohibitorum-catholic/page/50/mode/1up) |
| 24273 | Evagrius of Pontus | Augustinus Eugubinus | [110](https://archive.org/details/index-librorum-prohibitorum-catholic/page/110/mode/1up) |
| 24547 | Bartholomaeus Segnani | Aegidius Gernuche | [130](https://archive.org/details/index-librorum-prohibitorum-catholic/page/130/mode/1up) |
| 25720 | Carlo Antonio Muratori | Carlo Antonio Muratore | [224](https://archive.org/details/index-librorum-prohibitorum-catholic/page/224/mode/1up) |
| 25730 | Ioannes Leo Nannius | Ioannes Leo Nardi | [225](https://archive.org/details/index-librorum-prohibitorum-catholic/page/225/mode/1up) |
| 25843 | Moses Orbach | d'Orbach | [237](https://archive.org/details/index-librorum-prohibitorum-catholic/page/237/mode/1up) |
| 25895 | Giovanni Paolo Paravicino | Ioannes Palatius | [241](https://archive.org/details/index-librorum-prohibitorum-catholic/page/241/mode/1up) |
| 26457 | Bernard de Bèze | Bernardus Rothmannus | [283](https://archive.org/details/index-librorum-prohibitorum-catholic/page/283/mode/1up) |
| 26465 | Asa Regner | Antonio Rubino | [284](https://archive.org/details/index-librorum-prohibitorum-catholic/page/284/mode/1up) |
| 26742 | Iacopo Sori | Sofilo Molossio | [305](https://archive.org/details/index-librorum-prohibitorum-catholic/page/305/mode/1up) |
| 26750 | Thomas Cox | Conradus Somius | [306](https://archive.org/details/index-librorum-prohibitorum-catholic/page/306/mode/1up) |
| 26957 | Ioannes Triglandius | Ioannes Thilo | [322](https://archive.org/details/index-librorum-prohibitorum-catholic/page/322/mode/1up) |
| 27163 | Vincentius Ferrerius | Otthonellus Vida | [336](https://archive.org/details/index-librorum-prohibitorum-catholic/page/336/mode/1up) |

## Books moved to another author

| book id | from | to | page | why |
|---|---|---|---|---|
| 28399 | Andrea Alciato | Paulus Ioannes Alciatus | [6](https://archive.org/details/index-librorum-prohibitorum-catholic/page/6/mode/1up) | ALCIATUS Paul. Ioan.; the Epistola stays with Andrea Alciato |
| 29251 | Iohannes Jaan | Petrus Codde | [66](https://archive.org/details/index-librorum-prohibitorum-catholic/page/66/mode/1up) | sub-entry under Codde |
| 31099 | Iohannes Jaan | Justus Menius | [213](https://archive.org/details/index-librorum-prohibitorum-catholic/page/213/mode/1up) | MENIUS Iust. |
| 29353 | Hermann Conring | Alphonsus Conradus | [74](https://archive.org/details/index-librorum-prohibitorum-catholic/page/74/mode/1up) | CONRADUS Alphons.; De republica acroamata stays with Conring |
| 29470 | Félicité de Lamennais | Felice Cuniberti | [82](https://archive.org/details/index-librorum-prohibitorum-catholic/page/82/mode/1up) | CUNIBERTI Felice |
| 29897 | Félicité de Lamennais | Joseph de Felicité | [117](https://archive.org/details/index-librorum-prohibitorum-catholic/page/117/mode/1up) | FELICITÉ (de) Ios.; the other books are Lamennais |
| 28613 | Antonius Agustín | Étienne Baluze | [21](https://archive.org/details/index-librorum-prohibitorum-catholic/page/21/mode/1up) | Vitae paparum is a sub-entry under BALUZIUS; the Dialogi stay with Agustín |
| 30144 | Johannes Goropius Becanus | Johannes Gordonius | [135](https://archive.org/details/index-librorum-prohibitorum-catholic/page/135/mode/1up) | GORDONIUS |
| 30148 | Johannes Goropius Becanus | Johannes Ludovicus Gotofredus | [135](https://archive.org/details/index-librorum-prohibitorum-catholic/page/135/mode/1up) | GOTOFREDUS Ioan. Lud. |
| 31340 | Bernardo Segni | Bernardino Ochino | [300](https://archive.org/details/index-librorum-prohibitorum-catholic/page/300/mode/1up) | OCHINUS; the Storie fiorentine stay with Segni |
| 31735 | Alexander Ross | Andreas Rallius | [283](https://archive.org/details/index-librorum-prohibitorum-catholic/page/283/mode/1up) | RALLIUS Andr.; Les religions du monde is Alexander Ross |
| 31050 | Nicolas Mazure | Richard Mead | [209](https://archive.org/details/index-librorum-prohibitorum-catholic/page/209/mode/1up) | MEAD Richard |
| 31051 | Archbishop of Mechelen | Anonymous | [209](https://archive.org/details/index-librorum-prohibitorum-catholic/page/209/mode/1up) | entry under the title-headword MECHITARISTA (il) di s. Lazzaro |
| 32497 | Hieronymus Tares | Anonymous |  | "Threni Hieremiae mysticati" is a title |

Books whose title was read as the author name:

- #32497 → "Threni Hieremiae mysticati" (the entry is a title, not an author's collected works)

## Records that are one person

| merge | into |
|---|---|
| Epino Sandi (#26534) | Edwin Sandys (#26537) |
| Johannes Brentits (#23364) | Johannes Brentius (#23365) |
| Facius Pauzus (#24342) | Paulus Fagius (#25929) |
| Johannes Rivinus (#26401) | Johannes Rivius (#26403) |
| I. A. Boissard (#23286) | J.-A. Boissonade (#27602) |
| Johannes Cavvisus (#23472) | John Calvin (#4739) |
| Proupnon P. J (#26155) | Pierre-Joseph Proudhon (#4620) |
| Ioannes Scotus) (#4825) | Eriugena (#4823) |
| Joris van den Brande (#23402) | Giordano Bruno (#4653) |
| Dousa, seu Douza laxus (#24108) | Janus Dousa (#24109) |
| Henricus Kippivgius (#25052) | Henricus Kippingius (#25051) |
| F. B. Hinschugn (#24803) | Ioannes Baptist Hirscher (#24802) |
| G. Aman (#23422) | Johann Gottlieb Buhle (#23421) |

## Biography and photo of the wrong person

Cleared after the rename:

- #23373: Henri de Rohan → Henricus Breulaeus
- #25483: Martin Ruland → Matthias Martinius

## Held

| author id | name | why |
|---|---|---|
| 23459 | Caius Ioan | name is right (CAIUS Ioan.); its book sits in a row-shifted block |
| 24546 | Jean Germain | name is right (GERMAIN mr.); source line merged with the entry above |
| 659 | Baron d'Holbach | genuine author (d'Holbach); crop came from another entry |
| 24874 | Juan Huarte de San Juan | genuine author (Huarte); crop came from another entry |
| 25402 | Lucas Maius | the Index itself misprints Lucas Maius as Mainus |
| 26876 | Johann Gaspar Suicer | books are Suicer's (SUICERUS Ioan. Gasp.); source line merged with Suevius |
| 24395 | Cesell Filomastige | dot-only difference |
| 24096 | De = ah ciusdem | sub-entry "— eiusdem opera omnia" belongs to M. A. de Dominis; not moved |
| 25443 | Manuel de Mandiola | Mandiola or Marca-Martillos: not settled |
| 25705 | Francisco Ângelo de Moura Secco | Moura Secco: author/title split not settled |
| 25929 | Paulus Fagius | Fagius: author/title split not settled |
| 23018 | F. di Firenze | title read as author; its book #28550 duplicates #33103 (Guerrazzi), whose 1938-Index ban year 1887 looks like a misread 1837 |

## Not done, found on the way

1. **Row shift in the parsed import.** Stage rows 922–932 carry the author and title of the entry before; rows 3138–3145 carry those of the row after. Ban year and action come from the row itself, so these books carry a neighbouring entry's decree (922–932: ids 28990–28998).
2. **Two printed entries merged into one row.** Books can sit under the neighbouring headword, and some first-class entries were never imported (Gernhard Bartholom., Suevius Sigismund.).
3. **Sub-entries ("—").** In 205 of 1,232 the author differs from the head entry. Candidates only, not checked.
4. **Titles.** The detector lists 643 title candidates (`data/index-1877/ocr-candidates.json`). A sample showed very low precision; only a few real hits (Paparus → Papatus, Stevaert → Steyaert, copice → Codice).
5. **1938 import.** Book #33103 (Guerrazzi, *L'assedio di Firenze*) has ban year 1887; the 1877 Index prints a decree of 14 February 1837 for that work. Book #28550 duplicates it.

## All other renames (OCR misreadings)

| page | author id | now | printed |
|---|---|---|---|
| [2](https://archive.org/details/index-librorum-prohibitorum-catholic/page/2/mode/1up) | 22817 | Johannes Aegidius (Agupacnus) | Josephus Abudacnus |
| [4](https://archive.org/details/index-librorum-prohibitorum-catholic/page/4/mode/1up) | 22835 | Antonio d'Apano | Antonio d'Adamo |
| [5](https://archive.org/details/index-librorum-prohibitorum-catholic/page/5/mode/1up) | 22846 | Aunens H | H. Ahrens |
| [6](https://archive.org/details/index-librorum-prohibitorum-catholic/page/6/mode/1up) | 22865 | Alboize and Maover | Alboize and A. Mauguet |
| [6](https://archive.org/details/index-librorum-prohibitorum-catholic/page/6/mode/1up) | 22864 | Petrus Constantinus Albitius | Petrus Constantinus Albinius |
| [6](https://archive.org/details/index-librorum-prohibitorum-catholic/page/6/mode/1up) | 22875 | Theophilus Aletheus | Theophilus Alethaeus |
| [9](https://archive.org/details/index-librorum-prohibitorum-catholic/page/9/mode/1up) | 22907 | Mercurius Ambachius | Melchior Ambachius |
| [9](https://archive.org/details/index-librorum-prohibitorum-catholic/page/9/mode/1up) | 22905 | Michael Amarus | Michael Amatus |
| [9](https://archive.org/details/index-librorum-prohibitorum-catholic/page/9/mode/1up) | 22922 | Nicolaus Auspurt | Nicolaus Amsdorffius |
| [9](https://archive.org/details/index-librorum-prohibitorum-catholic/page/9/mode/1up) | 22915 | Wolfgang Ameling | Wolfgang Amling |
| [14](https://archive.org/details/index-librorum-prohibitorum-catholic/page/14/mode/1up) | 22987 | Axpm Arcolus | Andreas Argolus |
| [14](https://archive.org/details/index-librorum-prohibitorum-catholic/page/14/mode/1up) | 22985 | Benedetto Aretino | Benedictus Aretius |
| [14](https://archive.org/details/index-librorum-prohibitorum-catholic/page/14/mode/1up) | 22978 | Caesare Aovillinus | Caesar Aquilinus |
| [14](https://archive.org/details/index-librorum-prohibitorum-catholic/page/14/mode/1up) | 22983 | Caro Anpvisi | Carlo Arduini |
| [14](https://archive.org/details/index-librorum-prohibitorum-catholic/page/14/mode/1up) | 22988 | G. Ancyrophylax | G. Argyrophylax |
| [14](https://archive.org/details/index-librorum-prohibitorum-catholic/page/14/mode/1up) | 22986 | Luigi Franci Arcentano | Luigi Francesco d'Argentano |
| [14](https://archive.org/details/index-librorum-prohibitorum-catholic/page/14/mode/1up) | 22989 | Perrus de Scudalupis | Petrus Arlensis de Scudalupis |
| [17](https://archive.org/details/index-librorum-prohibitorum-catholic/page/17/mode/1up) | 23015 | Dorota Aszmann | Dorotheus Ascianus |
| [18](https://archive.org/details/index-librorum-prohibitorum-catholic/page/18/mode/1up) | 23041 | Mic. Avenpano | Michael Avendaño |
| [18](https://archive.org/details/index-librorum-prohibitorum-catholic/page/18/mode/1up) | 23043 | Scam. d’Avenstein | Schmid d'Avenstein |
| [18](https://archive.org/details/index-librorum-prohibitorum-catholic/page/18/mode/1up) | 23031 | Auruccio Vic | Vincenzo Auruccio |
| [19](https://archive.org/details/index-librorum-prohibitorum-catholic/page/19/mode/1up) | 23050 | Aurelio Aviro | Aurelius Avitus |
| [19](https://archive.org/details/index-librorum-prohibitorum-catholic/page/19/mode/1up) | 23047 | Joannes Avicenius | Joannes Avicinius |
| [20](https://archive.org/details/index-librorum-prohibitorum-catholic/page/20/mode/1up) | 23060 | Arnoldus Bacmeister | Arnoldus Bachimius |
| [20](https://archive.org/details/index-librorum-prohibitorum-catholic/page/20/mode/1up) | 23064 | Claudio Bapulellus | Claudius Baduellus |
| [20](https://archive.org/details/index-librorum-prohibitorum-catholic/page/20/mode/1up) | 23063 | Conrad Bapius | Conrad Badius |
| [20](https://archive.org/details/index-librorum-prohibitorum-catholic/page/20/mode/1up) | 23067 | Giovanni Battista Baccher | Giovanni Bonifacio Bagatta |
| [20](https://archive.org/details/index-librorum-prohibitorum-catholic/page/20/mode/1up) | 23065 | Giuseppe Baccanari | Giuseppe Bagarotti |
| [20](https://archive.org/details/index-librorum-prohibitorum-catholic/page/20/mode/1up) | 23072 | Lupus Bairius | Louis Bailly |
| [20](https://archive.org/details/index-librorum-prohibitorum-catholic/page/20/mode/1up) | 23071 | Rosinus Barclyus | Robert Baillie |
| [22](https://archive.org/details/index-librorum-prohibitorum-catholic/page/22/mode/1up) | 23090 | Pompeo Barga | Pompeo Barba |
| [23](https://archive.org/details/index-librorum-prohibitorum-catholic/page/23/mode/1up) | 23106 | Bonaventura Bano | Bonaventura Baro |
| [23](https://archive.org/details/index-librorum-prohibitorum-catholic/page/23/mode/1up) | 23100 | Giulio Bartoli | Giulio Barlow |
| [23](https://archive.org/details/index-librorum-prohibitorum-catholic/page/23/mode/1up) | 23113 | Guilielmus Barrer | Guilielmus Barret |
| [23](https://archive.org/details/index-librorum-prohibitorum-catholic/page/23/mode/1up) | 23104 | Iohannes Barnestus | Iohannes Barnesius |
| [23](https://archive.org/details/index-librorum-prohibitorum-catholic/page/23/mode/1up) | 23102 | Ros. Barnes | Robert Barnes |
| [24](https://archive.org/details/index-librorum-prohibitorum-catholic/page/24/mode/1up) | 23120 | Mosè Banzi | Carlo Mosè Barzi |
| [24](https://archive.org/details/index-librorum-prohibitorum-catholic/page/24/mode/1up) | 23121 | Jean-Baptiste-Benoît Bas | Philippe Le Bas |
| [25](https://archive.org/details/index-librorum-prohibitorum-catholic/page/25/mode/1up) | 23136 | Carlo Barcù | D. Batachi |
| [25](https://archive.org/details/index-librorum-prohibitorum-catholic/page/25/mode/1up) | 23142 | Dominicus Baubius | Dominicus Baudius |
| [25](https://archive.org/details/index-librorum-prohibitorum-catholic/page/25/mode/1up) | 23135 | Hieremias Bastincius | Hieremias Bastingius |
| [25](https://archive.org/details/index-librorum-prohibitorum-catholic/page/25/mode/1up) | 23147 | Octavianus Bayandus | Octavianus Bayardus |
| [25](https://archive.org/details/index-librorum-prohibitorum-catholic/page/25/mode/1up) | 23141 | P. L. Bauclai | P. L. Bauclair |
| [25](https://archive.org/details/index-librorum-prohibitorum-catholic/page/25/mode/1up) | 27384 | Étienne Banny | Étienne Bauny |
| [26](https://archive.org/details/index-librorum-prohibitorum-catholic/page/26/mode/1up) | 23158 | Iacobus Pludentinus | Iacobus Bedrotus |
| [27](https://archive.org/details/index-librorum-prohibitorum-catholic/page/27/mode/1up) | 23162 | Gerardo Berruomo | Gottardo Bell'Huomo |
| [27](https://archive.org/details/index-librorum-prohibitorum-catholic/page/27/mode/1up) | 23161 | Luca Berti | Luca Belli |
| [28](https://archive.org/details/index-librorum-prohibitorum-catholic/page/28/mode/1up) | 23171 | Bexiamin Tudelen | Benjamin of Tudela |
| [28](https://archive.org/details/index-librorum-prohibitorum-catholic/page/28/mode/1up) | 23183 | Joseph Anton RercatoLD | Joseph Anton Berchtold |
| [28](https://archive.org/details/index-librorum-prohibitorum-catholic/page/28/mode/1up) | 23172 | Paul Bexius | Paul Benius |
| [28](https://archive.org/details/index-librorum-prohibitorum-catholic/page/28/mode/1up) | 23173 | Pietro Benazar | Pietro Bennazar |
| [29](https://archive.org/details/index-librorum-prohibitorum-catholic/page/29/mode/1up) | 23190 | Martin Brückner | Matthias Berlichius |
| [29](https://archive.org/details/index-librorum-prohibitorum-catholic/page/29/mode/1up) | 23186 | Theophilus Berenicus | Theodosius Berenicus |
| [30](https://archive.org/details/index-librorum-prohibitorum-catholic/page/30/mode/1up) | 23210 | Franciscus Berrus | Franciscus Bettus |
| [32](https://archive.org/details/index-librorum-prohibitorum-catholic/page/32/mode/1up) | 23237 | Gaspare Bice | Gaspar Bigel |
| [32](https://archive.org/details/index-librorum-prohibitorum-catholic/page/32/mode/1up) | 23236 | Johannes Biedenbach | Johannes Bidenbach |
| [32](https://archive.org/details/index-librorum-prohibitorum-catholic/page/32/mode/1up) | 23240 | Manto Bieowi | Mario de' Bignoni |
| [33](https://archive.org/details/index-librorum-prohibitorum-catholic/page/33/mode/1up) | 23243 | Franciscus Bicor | Franciscus Bigot |
| [33](https://archive.org/details/index-librorum-prohibitorum-catholic/page/33/mode/1up) | 23244 | Franciscus Bin | Franciscus Bihl |
| [33](https://archive.org/details/index-librorum-prohibitorum-catholic/page/33/mode/1up) | 23246 | Georgius Binperus | Georgius Binderus |
| [33](https://archive.org/details/index-librorum-prohibitorum-catholic/page/33/mode/1up) | 23245 | Johannes Bitsrenius | Johannes Bilstenius |
| [34](https://archive.org/details/index-librorum-prohibitorum-catholic/page/34/mode/1up) | 23259 | Antonius Fabri Bleyianus | Antonius Fabri Bleynianus |
| [34](https://archive.org/details/index-librorum-prohibitorum-catholic/page/34/mode/1up) | 23266 | Damasus Buys | Damasus Blyenburgius |
| [34](https://archive.org/details/index-librorum-prohibitorum-catholic/page/34/mode/1up) | 23267 | Giorgio Boccalosi | Girolamo Bocalosi |
| [34](https://archive.org/details/index-librorum-prohibitorum-catholic/page/34/mode/1up) | 23260 | Nicolaus Broccius | Nicolaus Bloccius |
| [35](https://archive.org/details/index-librorum-prohibitorum-catholic/page/35/mode/1up) | 23289 | Bernhard Borzano | Bernhard Bolzano |
| [35](https://archive.org/details/index-librorum-prohibitorum-catholic/page/35/mode/1up) | 23272 | Daniel Bopembergius | Daniel Bodenbergius |
| [35](https://archive.org/details/index-librorum-prohibitorum-catholic/page/35/mode/1up) | 23283 | Piero Garro Bossio | Pier Carlo Boggio |
| [36](https://archive.org/details/index-librorum-prohibitorum-catholic/page/36/mode/1up) | 23295 | Antonius Boxerius | Antonius Bonfinius |
| [36](https://archive.org/details/index-librorum-prohibitorum-catholic/page/36/mode/1up) | 23305 | Beato Bononia | Bernardus a Bononia |
| [36](https://archive.org/details/index-librorum-prohibitorum-catholic/page/36/mode/1up) | 23296 | Ferdinando Bon | Filippo de Boni |
| [36](https://archive.org/details/index-librorum-prohibitorum-catholic/page/36/mode/1up) | 23308 | Francesco Borsieri | Francesco Bonucci |
| [36](https://archive.org/details/index-librorum-prohibitorum-catholic/page/36/mode/1up) | 23303 | Franciscus Bonner | Franciscus Bonnei |
| [36](https://archive.org/details/index-librorum-prohibitorum-catholic/page/36/mode/1up) | 23290 | Henricus Bometius | Henricus Bomelius |
| [36](https://archive.org/details/index-librorum-prohibitorum-catholic/page/36/mode/1up) | 23304 | Hermannus Boxerus | Hermannus Bonnus |
| [36](https://archive.org/details/index-librorum-prohibitorum-catholic/page/36/mode/1up) | 23297 | J. Bonichon | J. Bonicel |
| [36](https://archive.org/details/index-librorum-prohibitorum-catholic/page/36/mode/1up) | 23301 | Sieur de Boulleu | Sieur de Bonlieu |
| [36](https://archive.org/details/index-librorum-prohibitorum-catholic/page/36/mode/1up) | 23307 | Sergio Borsicnone | Stefano Bonsignore |
| [37](https://archive.org/details/index-librorum-prohibitorum-catholic/page/37/mode/1up) | 23319 | Charles Borsos | Charles Emmanuel Borjon |
| [37](https://archive.org/details/index-librorum-prohibitorum-catholic/page/37/mode/1up) | 23326 | Giovanni Boscur | Giovanni Boschi |
| [37](https://archive.org/details/index-librorum-prohibitorum-catholic/page/37/mode/1up) | 23317 | Henri de Bornier and Édouard Charton | Henri Bordier and Édouard Charton |
| [37](https://archive.org/details/index-librorum-prohibitorum-catholic/page/37/mode/1up) | 23321 | Iacobus Bonwirius | Iacobus Bornitius |
| [37](https://archive.org/details/index-librorum-prohibitorum-catholic/page/37/mode/1up) | 23323 | Manuel Bonanatus | Martinus Borrhaus |
| [37](https://archive.org/details/index-librorum-prohibitorum-catholic/page/37/mode/1up) | 23325 | Marcus Bonrius | Matthias Bortius |
| [37](https://archive.org/details/index-librorum-prohibitorum-catholic/page/37/mode/1up) | 23313 | Nicolaus Bonsowius | Nicolaus Borbonius |
| [38](https://archive.org/details/index-librorum-prohibitorum-catholic/page/38/mode/1up) | 23336 | Bartolomeo Borraro | Bartolomeo Bottaro |
| [38](https://archive.org/details/index-librorum-prohibitorum-catholic/page/38/mode/1up) | 23333 | Borra Canto | Carlo Botta |
| [38](https://archive.org/details/index-librorum-prohibitorum-catholic/page/38/mode/1up) | 23337 | Francesco Maria Borrazzi | Francesco Maria Bottazzi |
| [38](https://archive.org/details/index-librorum-prohibitorum-catholic/page/38/mode/1up) | 23338 | Giovanni Borrero | Giovanni Bottero |
| [38](https://archive.org/details/index-librorum-prohibitorum-catholic/page/38/mode/1up) | 23331 | Ioannes Borsaccus | Ioannes Botsaccus |
| [38](https://archive.org/details/index-librorum-prohibitorum-catholic/page/38/mode/1up) | 23342 | Joseph Bouvier de la Motte | Joseph Bourdillon |
| [38](https://archive.org/details/index-librorum-prohibitorum-catholic/page/38/mode/1up) | 23339 | Zacharias Bovemius | Zacharias Boverius |
| [39](https://archive.org/details/index-librorum-prohibitorum-catholic/page/39/mode/1up) | 23353 | Brandmuller Gasp | Gaspar Brandmuller |
| [39](https://archive.org/details/index-librorum-prohibitorum-catholic/page/39/mode/1up) | 23355 | Georg BnavpLacht | Georg Braudlacht |
| [39](https://archive.org/details/index-librorum-prohibitorum-catholic/page/39/mode/1up) | 23354 | Guilelmus Brauczer | Guilelmus Brauczek |
| [39](https://archive.org/details/index-librorum-prohibitorum-catholic/page/39/mode/1up) | 23346 | Lupus Bozzeus | Ludovicus Bouzaeus |
| [39](https://archive.org/details/index-librorum-prohibitorum-catholic/page/39/mode/1up) | 23352 | Usario Baaxbr | Ubaldo Brandi |
| [40](https://archive.org/details/index-librorum-prohibitorum-catholic/page/40/mode/1up) | 23367 | Johann Friedrich von Baer | Johann Friedrich Le Bret |
| [40](https://archive.org/details/index-librorum-prohibitorum-catholic/page/40/mode/1up) | 23369 | Paulus Baerranus | Paulus Brettanus |
| [41](https://archive.org/details/index-librorum-prohibitorum-catholic/page/41/mode/1up) | 23388 | Andrew Barlow | Adolphus Brontius |
| [41](https://archive.org/details/index-librorum-prohibitorum-catholic/page/41/mode/1up) | 23385 | Camillo Brognoli | Candido Brognolo |
| [41](https://archive.org/details/index-librorum-prohibitorum-catholic/page/41/mode/1up) | 23376 | Eve Bérard | Eugène Briffault |
| [41](https://archive.org/details/index-librorum-prohibitorum-catholic/page/41/mode/1up) | 23394 | Franciscus Brova | Franciscus Broya |
| [41](https://archive.org/details/index-librorum-prohibitorum-catholic/page/41/mode/1up) | 23383 | Iacobus Brocarpus | Iacobus Brocardus |
| [41](https://archive.org/details/index-librorum-prohibitorum-catholic/page/41/mode/1up) | 23395 | Pierre de Brusac | Petrus Brubachius |
| [41](https://archive.org/details/index-librorum-prohibitorum-catholic/page/41/mode/1up) | 23384 | Victor Broprat, seu Brophaeus | Victor Brodeau |
| [42](https://archive.org/details/index-librorum-prohibitorum-catholic/page/42/mode/1up) | 23403 | Antonius Bruopinus | Antonius Bruodinus |
| [42](https://archive.org/details/index-librorum-prohibitorum-catholic/page/42/mode/1up) | 23410 | Eva de la Brière | Eugène de la Bryère |
| [42](https://archive.org/details/index-librorum-prohibitorum-catholic/page/42/mode/1up) | 23401 | Tacitus of Brunswick | Iacobus Brunsvicensis |
| [42](https://archive.org/details/index-librorum-prohibitorum-catholic/page/42/mode/1up) | 23413 | Nicolaus Brungensis | Nicolaus Buceres |
| [43](https://archive.org/details/index-librorum-prohibitorum-catholic/page/43/mode/1up) | 23421 | Jean-Baptiste-Gottlieb Buchez | Johann Gottlieb Buhle |
| [43](https://archive.org/details/index-librorum-prohibitorum-catholic/page/43/mode/1up) | 23420 | T. R. Buenos | T. R. Bugnoin |
| [44](https://archive.org/details/index-librorum-prohibitorum-catholic/page/44/mode/1up) | 23440 | C. F. Bunpacu | C. F. Burdach |
| [44](https://archive.org/details/index-librorum-prohibitorum-catholic/page/44/mode/1up) | 23435 | Ferdinando Buonaccorsi | Ferdinando Buongiorni |
| [44](https://archive.org/details/index-librorum-prohibitorum-catholic/page/44/mode/1up) | 23438 | Franciscus Buncanpi | Franciscus Burcardi |
| [44](https://archive.org/details/index-librorum-prohibitorum-catholic/page/44/mode/1up) | 23431 | Giuseppe Buzza | Giuseppe Buniva |
| [45](https://archive.org/details/index-librorum-prohibitorum-catholic/page/45/mode/1up) | 23446 | Herman Buscurvs | Hermann Buschius |
| [45](https://archive.org/details/index-librorum-prohibitorum-catholic/page/45/mode/1up) | 23443 | Nicola Bunlawacchi | Nicola Burlamacchi |
| [45](https://archive.org/details/index-librorum-prohibitorum-catholic/page/45/mode/1up) | 23447 | Perr Busccw | Petrus van Buscum |
| [46](https://archive.org/details/index-librorum-prohibitorum-catholic/page/46/mode/1up) | 23451 | Cager M | M. Cabet |
| [46](https://archive.org/details/index-librorum-prohibitorum-catholic/page/46/mode/1up) | 23456 | Michael de Carsena | Michael de Cesena |
| [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) | 23469 | Ave Carrer | Auguste Callet |
| [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) | 23468 | Georgius Caurxrus | Georg Calixtus |
| [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) | 23457 | L. Alphonsus Canacnet | L. Alphonse Cahagnet |
| [48](https://archive.org/details/index-librorum-prohibitorum-catholic/page/48/mode/1up) | 23487 | Eusebius Canipius | Eusebius Candidus |
| [48](https://archive.org/details/index-librorum-prohibitorum-catholic/page/48/mode/1up) | 23484 | Florian Caxale | Florian Canale |
| [48](https://archive.org/details/index-librorum-prohibitorum-catholic/page/48/mode/1up) | 23483 | Hieronymus Caucius | Hieronymus Le Camus |
| [48](https://archive.org/details/index-librorum-prohibitorum-catholic/page/48/mode/1up) | 23491 | Ioannes Caxnerius | Ioannes Cannerius |
| [48](https://archive.org/details/index-librorum-prohibitorum-catholic/page/48/mode/1up) | 23488 | Johannes Canipius | Johannes Candidus |
| [48](https://archive.org/details/index-librorum-prohibitorum-catholic/page/48/mode/1up) | 23473 | Johannes Carvisius | Johannes Kahl |
| [48](https://archive.org/details/index-librorum-prohibitorum-catholic/page/48/mode/1up) | 23489 | Caxpipus PANTAL | Pantaleon Candidus |
| [49](https://archive.org/details/index-librorum-prohibitorum-catholic/page/49/mode/1up) | 23504 | Francesco Caputo | Carlo Francesco Capuro |
| [49](https://archive.org/details/index-librorum-prohibitorum-catholic/page/49/mode/1up) | 23495 | Francesco Mania de Capreriis | Francesco Maria de Capellis |
| [49](https://archive.org/details/index-librorum-prohibitorum-catholic/page/49/mode/1up) | 23496 | Lartius Capilupus | Laelius Capilupus |
| [49](https://archive.org/details/index-librorum-prohibitorum-catholic/page/49/mode/1up) | 23497 | Wolfeane Capiro | Wolfgang Fabricius Capito |
| [50](https://archive.org/details/index-librorum-prohibitorum-catholic/page/50/mode/1up) | 23513 | Alexander Canen | Alexander Carerius |
| [50](https://archive.org/details/index-librorum-prohibitorum-catholic/page/50/mode/1up) | 23516 | Eusebius Carlymneshin | Eusebius Carlymmeshin |
| [50](https://archive.org/details/index-librorum-prohibitorum-catholic/page/50/mode/1up) | 23515 | Carlo Isingrini | Isidoro Carli |
| [52](https://archive.org/details/index-librorum-prohibitorum-catholic/page/52/mode/1up) | 23537 | Casauicomes Can | Carolus Casalicchius |
| [52](https://archive.org/details/index-librorum-prohibitorum-catholic/page/52/mode/1up) | 23527 | Giuseppe Cannozzi | Giuseppe Carrozzi |
| [52](https://archive.org/details/index-librorum-prohibitorum-catholic/page/52/mode/1up) | 23536 | Juan de Casas | Joan Casalas |
| [52](https://archive.org/details/index-librorum-prohibitorum-catholic/page/52/mode/1up) | 23535 | Ludovicus Canvazarus | Ludovicus Carvajalus |
| [52](https://archive.org/details/index-librorum-prohibitorum-catholic/page/52/mode/1up) | 23534 | Canrwricarus Taom | Thomas Cartwright |
| [53](https://archive.org/details/index-librorum-prohibitorum-catholic/page/53/mode/1up) | 23550 | Giovanni Battista Castalio | Johannes Baptista Castaldus |
| [54](https://archive.org/details/index-librorum-prohibitorum-catholic/page/54/mode/1up) | 23565 | Hieronymus Caraneus | Hieronymus Cataneus |
| [54](https://archive.org/details/index-librorum-prohibitorum-catholic/page/54/mode/1up) | 23559 | Soromator Ioas | Ioannes del Castillo Sotomayor |
| [54](https://archive.org/details/index-librorum-prohibitorum-catholic/page/54/mode/1up) | 23563 | Nicola Cartazano | Nicola Catalano |
| [56](https://archive.org/details/index-librorum-prohibitorum-catholic/page/56/mode/1up) | 23590 | Carlo Hignox | Hieronymus Cato |
| [56](https://archive.org/details/index-librorum-prohibitorum-catholic/page/56/mode/1up) | 23594 | Ioannes Barri | Ioannes Baptista Catumsyritus |
| [56](https://archive.org/details/index-librorum-prohibitorum-catholic/page/56/mode/1up) | 23592 | Carraneus Ocrav | Octavianus Cattaneus |
| [57](https://archive.org/details/index-librorum-prohibitorum-catholic/page/57/mode/1up) | 23601 | Cesare Ansaldi | Ansaldo Cebà |
| [58](https://archive.org/details/index-librorum-prohibitorum-catholic/page/58/mode/1up) | 23604 | Alexander Cevicuitus | Andreas Celichius |
| [58](https://archive.org/details/index-librorum-prohibitorum-catholic/page/58/mode/1up) | 23607 | Ludwig Cettorius | Ludovicus Cellotius |
| [58](https://archive.org/details/index-librorum-prohibitorum-catholic/page/58/mode/1up) | 23609 | Petrus Cessus | Petrus Cenedo |
| [59](https://archive.org/details/index-librorum-prohibitorum-catholic/page/59/mode/1up) | 23621 | Auguste Cuano | J. Auguste Chaho |
| [59](https://archive.org/details/index-librorum-prohibitorum-catholic/page/59/mode/1up) | 23616 | Orno Pabergen | Otho Cerberus |
| [60](https://archive.org/details/index-librorum-prohibitorum-catholic/page/60/mode/1up) | 23633 | M. e G. Larny | M. de La Châtre |
| [60](https://archive.org/details/index-librorum-prohibitorum-catholic/page/60/mode/1up) | 23634 | Martin du Causse | Martin du Chesne |
| [61](https://archive.org/details/index-librorum-prohibitorum-catholic/page/61/mode/1up) | 23648 | Bernardus Cuoveroxius | Bermondus Choveronius |
| [61](https://archive.org/details/index-librorum-prohibitorum-catholic/page/61/mode/1up) | 23645 | Petrus Crorus | Firmianus Chlorus |
| [61](https://archive.org/details/index-librorum-prohibitorum-catholic/page/61/mode/1up) | 23641 | Francesco Cucco | Francesco Chiecco |
| [61](https://archive.org/details/index-librorum-prohibitorum-catholic/page/61/mode/1up) | 23646 | Hyacinthus Cuovetius | Hyacinthus Choquetius |
| [61](https://archive.org/details/index-librorum-prohibitorum-catholic/page/61/mode/1up) | 23640 | Iohannes Curavetta | Iohannes Baptista Chiavetta |
| [61](https://archive.org/details/index-librorum-prohibitorum-catholic/page/61/mode/1up) | 23639 | Leonardo Chiaromanni | Leopoldo Chiaromanni |
| [61](https://archive.org/details/index-librorum-prohibitorum-catholic/page/61/mode/1up) | 23638 | Ster. Ciara | Stefano di Chiara |
| [62](https://archive.org/details/index-librorum-prohibitorum-catholic/page/62/mode/1up) | 23659 | Conradus Cnobloch | Conradus Churrerus |
| [62](https://archive.org/details/index-librorum-prohibitorum-catholic/page/62/mode/1up) | 23663 | Fiorentino Cammaricone | Fil. Ciammaricone |
| [62](https://archive.org/details/index-librorum-prohibitorum-catholic/page/62/mode/1up) | 23658 | Gaspar Cervantes de Gaeta | Gaspar Churrerus |
| [62](https://archive.org/details/index-librorum-prohibitorum-catholic/page/62/mode/1up) | 23651 | Ioannes Christenies | Ioannes Christenius |
| [63](https://archive.org/details/index-librorum-prohibitorum-catholic/page/63/mode/1up) | 23675 | Nicolaus Cisserus | Nicolaus Cisnerus |
| [63](https://archive.org/details/index-librorum-prohibitorum-catholic/page/63/mode/1up) | 23673 | Perrin Ciorrius | Petrus Cioffius |
| [64](https://archive.org/details/index-librorum-prohibitorum-catholic/page/64/mode/1up) | 23678 | Severinus of Arnold | Arnoldus Clapmarius |
| [64](https://archive.org/details/index-librorum-prohibitorum-catholic/page/64/mode/1up) | 23680 | Eva Clartus | Eugenius Clarius |
| [64](https://archive.org/details/index-librorum-prohibitorum-catholic/page/64/mode/1up) | 23677 | Joannes Crasus Hertzbergen | Joannes Clajus Hertzbergen |
| [65](https://archive.org/details/index-librorum-prohibitorum-catholic/page/65/mode/1up) | 23709 | Andreas Clupius | Andreas Cludius |
| [65](https://archive.org/details/index-librorum-prohibitorum-catholic/page/65/mode/1up) | 23715 | Jacob Cock | Jodocus Cock |
| [66](https://archive.org/details/index-librorum-prohibitorum-catholic/page/66/mode/1up) | 23727 | Carolus Cogelius | Charieus Cogelius |
| [66](https://archive.org/details/index-librorum-prohibitorum-catholic/page/66/mode/1up) | 23728 | Gilbert Cocx | Gilbertus Cognatus |
| [66](https://archive.org/details/index-librorum-prohibitorum-catholic/page/66/mode/1up) | 23726 | Ioannes Cocleus | Ioannes Cogelerus |
| [66](https://archive.org/details/index-librorum-prohibitorum-catholic/page/66/mode/1up) | 23723 | Martin Coppen | Martin Codognat |
| [66](https://archive.org/details/index-librorum-prohibitorum-catholic/page/66/mode/1up) | 23724 | Caelius E… | Michael Caelius |
| [68](https://archive.org/details/index-librorum-prohibitorum-catholic/page/68/mode/1up) | 23745 | Heinrich Cortes | Henricus Collendal |
| [68](https://archive.org/details/index-librorum-prohibitorum-catholic/page/68/mode/1up) | 23746 | Iulianus Correus | Iulianus Collensis |
| [68](https://archive.org/details/index-librorum-prohibitorum-catholic/page/68/mode/1up) | 23736 | Nicolaus Cortado | Nicolaus Collado |
| [68](https://archive.org/details/index-librorum-prohibitorum-catholic/page/68/mode/1up) | 23735 | Stern Coretti | Stephanus Coleti |
| [69](https://archive.org/details/index-librorum-prohibitorum-catholic/page/69/mode/1up) | 23753 | Bragio SixctEnico | Biagio Sinclerico Colonna |
| [69](https://archive.org/details/index-librorum-prohibitorum-catholic/page/69/mode/1up) | 23760 | Bovius Coubasson | Bonitus Combasson |
| [69](https://archive.org/details/index-librorum-prohibitorum-catholic/page/69/mode/1up) | 23763 | Franciscus Comseris | François Combefis |
| [69](https://archive.org/details/index-librorum-prohibitorum-catholic/page/69/mode/1up) | 23762 | Franciscus Comge | François La Combe |
| [69](https://archive.org/details/index-librorum-prohibitorum-catholic/page/69/mode/1up) | 23748 | Giuseppe Corlini | Giuseppe Collina |
| [69](https://archive.org/details/index-librorum-prohibitorum-catholic/page/69/mode/1up) | 23752 | Johann Wildung von Waldsee | Johann Colnerus |
| [69](https://archive.org/details/index-librorum-prohibitorum-catholic/page/69/mode/1up) | 23750 | Salvatore Corru | Salvatore Collu |
| [70](https://archive.org/details/index-librorum-prohibitorum-catholic/page/70/mode/1up) | 23765 | Lvici Comerti | Luigi Cometti |
| [73](https://archive.org/details/index-librorum-prohibitorum-catholic/page/73/mode/1up) | 23807 | Nicolaus Coxen | Nicolaus Conen |
| [73](https://archive.org/details/index-librorum-prohibitorum-catholic/page/73/mode/1up) | 23796 | Marianus a Conceptione | Pius Maria a Conceptione |
| [74](https://archive.org/details/index-librorum-prohibitorum-catholic/page/74/mode/1up) | 23816 | Bartholomaeus Conformatus | Bartholomaeus Conformi |
| [75](https://archive.org/details/index-librorum-prohibitorum-catholic/page/75/mode/1up) | 23823 | Stefano Corsalvi | Stefano Consalvi |
| [77](https://archive.org/details/index-librorum-prohibitorum-catholic/page/77/mode/1up) | 23849 | Antonius Googe | Antonius Cooke |
| [77](https://archive.org/details/index-librorum-prohibitorum-catholic/page/77/mode/1up) | 23855 | Jopius Bartu | Balthasar Copius |
| [77](https://archive.org/details/index-librorum-prohibitorum-catholic/page/77/mode/1up) | 23851 | Coopervs Toon | Thomas Cooper |
| [78](https://archive.org/details/index-librorum-prohibitorum-catholic/page/78/mode/1up) | 23877 | Antonius de Corrantes, seu Corro | Antonius de Corro |
| [78](https://archive.org/details/index-librorum-prohibitorum-catholic/page/78/mode/1up) | 23866 | Corpus Enric | Enricus Cordus |
| [78](https://archive.org/details/index-librorum-prohibitorum-catholic/page/78/mode/1up) | 23872 | Iacobus Conxerus | Iacobus Cornerus |
| [78](https://archive.org/details/index-librorum-prohibitorum-catholic/page/78/mode/1up) | 23868 | Connerius Ianus | Ianus Cornerius |
| [78](https://archive.org/details/index-librorum-prohibitorum-catholic/page/78/mode/1up) | 23881 | Iosephus Corrasse | Iosephus Ignatius Cortasse |
| [78](https://archive.org/details/index-librorum-prohibitorum-catholic/page/78/mode/1up) | 23865 | Corfelius Marc. Torgen | Marcus Cordelius |
| [78](https://archive.org/details/index-librorum-prohibitorum-catholic/page/78/mode/1up) | 23864 | Conbeau Thom | Thomas Corbeau |
| [79](https://archive.org/details/index-librorum-prohibitorum-catholic/page/79/mode/1up) | 23887 | Axpr. Corvus | Andreas Corvus |
| [79](https://archive.org/details/index-librorum-prohibitorum-catholic/page/79/mode/1up) | 23898 | Ernest Cormannus | Ernestus Cothmannus |
| [79](https://archive.org/details/index-librorum-prohibitorum-catholic/page/79/mode/1up) | 23884 | G. Corvara | G. Corvaia |
| [79](https://archive.org/details/index-librorum-prohibitorum-catholic/page/79/mode/1up) | 23891 | Ioannes Gosmius | Ioannes Cosmius |
| [79](https://archive.org/details/index-librorum-prohibitorum-catholic/page/79/mode/1up) | 23900 | Ioannes Franciscus Corta | Ioannes Franciscus Cotta |
| [80](https://archive.org/details/index-librorum-prohibitorum-catholic/page/80/mode/1up) | 23911 | Bartolomeo da Crema | Battista da Crema |
| [80](https://archive.org/details/index-librorum-prohibitorum-catholic/page/80/mode/1up) | 23904 | Milo Eboracensis | Miles Coverdale |
| [81](https://archive.org/details/index-librorum-prohibitorum-catholic/page/81/mode/1up) | 23924 | Guilielmus Crowarus | Guilielmus Crowaeus |
| [81](https://archive.org/details/index-librorum-prohibitorum-catholic/page/81/mode/1up) | 23920 | Nicolaus Crocerus | Nicolaus Crogerus |
| [81](https://archive.org/details/index-librorum-prohibitorum-catholic/page/81/mode/1up) | 23929 | Tommaso Crupeli | Tommaso Crudeli |
| [82](https://archive.org/details/index-librorum-prohibitorum-catholic/page/82/mode/1up) | 23944 | Coriolanus Curio | Coelius Horatius Curio |
| [82](https://archive.org/details/index-librorum-prohibitorum-catholic/page/82/mode/1up) | 23942 | Joannes Curaeus | Joachim Curaeus |
| [82](https://archive.org/details/index-librorum-prohibitorum-catholic/page/82/mode/1up) | 23937 | José de los Reyes | José Anastácio da Cunha |
| [82](https://archive.org/details/index-librorum-prohibitorum-catholic/page/82/mode/1up) | 23936 | Leonardus Cuneus (Curaeus) | Leonardus Culmannus |
| [82](https://archive.org/details/index-librorum-prohibitorum-catholic/page/82/mode/1up) | 23941 | Roberto Cermelli | Roberto Curalt |
| [83](https://archive.org/details/index-librorum-prohibitorum-catholic/page/83/mode/1up) | 23956 | Hans Bock | Hadrianus Damman |
| [83](https://archive.org/details/index-librorum-prohibitorum-catholic/page/83/mode/1up) | 23950 | Ioannes Tuom | Ioannes Thomas a Sancto Cyrillo |
| [84](https://archive.org/details/index-librorum-prohibitorum-catholic/page/84/mode/1up) | 23967 | A. Desay | A. Debay |
| [84](https://archive.org/details/index-librorum-prohibitorum-catholic/page/84/mode/1up) | 23966 | Franciscus Datis | Franciscus Datidis |
| [84](https://archive.org/details/index-librorum-prohibitorum-catholic/page/84/mode/1up) | 23960 | Michael Dannemayr | Matthias Dannemayr |
| [85](https://archive.org/details/index-librorum-prohibitorum-catholic/page/85/mode/1up) | 23976 | Philippus Depekindus | Fridericus Dedekindus |
| [86](https://archive.org/details/index-librorum-prohibitorum-catholic/page/86/mode/1up) | 23996 | Iohannes Dexckius | Iohannes Denckius |
| [87](https://archive.org/details/index-librorum-prohibitorum-catholic/page/87/mode/1up) | 24005 | Desovevx mr | Desqueux |
| [87](https://archive.org/details/index-librorum-prohibitorum-catholic/page/87/mode/1up) | 24001 | Descuamps Feuix | Felix Deschamps |
| [87](https://archive.org/details/index-librorum-prohibitorum-catholic/page/87/mode/1up) | 23999 | Dexvs Hexe | Henricus Denys |
| [90](https://archive.org/details/index-librorum-prohibitorum-catholic/page/90/mode/1up) | 24034 | Johannes Conradus Digrerichius | Johannes Conradus Dieterichius |
| [91](https://archive.org/details/index-librorum-prohibitorum-catholic/page/91/mode/1up) | 24048 | Bartolo da Fano | Bartolomeo Dionigi |
| [91](https://archive.org/details/index-librorum-prohibitorum-catholic/page/91/mode/1up) | 24044 | Francesco D'Isì | Francesco Dini |
| [91](https://archive.org/details/index-librorum-prohibitorum-catholic/page/91/mode/1up) | 24043 | Friedrich Dixen | Fridericus a Dinhein |
| [91](https://archive.org/details/index-librorum-prohibitorum-catholic/page/91/mode/1up) | 24047 | G. Diopati | G. Diodati |
| [91](https://archive.org/details/index-librorum-prohibitorum-catholic/page/91/mode/1up) | 24045 | Riccardo Diormus | Richardus Dinothus |
| [94](https://archive.org/details/index-librorum-prohibitorum-catholic/page/94/mode/1up) | 24082 | M. Disrixcrio | M. Distel |
| [95](https://archive.org/details/index-librorum-prohibitorum-catholic/page/95/mode/1up) | 24094 | Leonardo Dolce | Lodovico Dolce |
| [95](https://archive.org/details/index-librorum-prohibitorum-catholic/page/95/mode/1up) | 27399 | Paulus Dorscius | Paulus Dolscius |
| [95](https://archive.org/details/index-librorum-prohibitorum-catholic/page/95/mode/1up) | 24093 | Perrinus Docuinus | Petrus Dogninus |
| [96](https://archive.org/details/index-librorum-prohibitorum-catholic/page/96/mode/1up) | 24099 | Franciscus Low: AvroN | Anton Francesco Doni |
| [96](https://archive.org/details/index-librorum-prohibitorum-catholic/page/96/mode/1up) | 24101 | Bers van Dores | Bernard van Doren |
| [96](https://archive.org/details/index-librorum-prohibitorum-catholic/page/96/mode/1up) | 24102 | Guillaume Doness | Guillaume Doresses |
| [96](https://archive.org/details/index-librorum-prohibitorum-catholic/page/96/mode/1up) | 24098 | Ioannes Dosarus | Ioannes Paulus Donatus |
| [97](https://archive.org/details/index-librorum-prohibitorum-catholic/page/97/mode/1up) | 24123 | E. Dursu, dit de Blanc-Mont | E. Dufeu |
| [97](https://archive.org/details/index-librorum-prohibitorum-catholic/page/97/mode/1up) | 24122 | Henri Dupone | Henricus Dudone |
| [97](https://archive.org/details/index-librorum-prohibitorum-catholic/page/97/mode/1up) | 24119 | Laurentius Dripta | Laurentius a Dript |
| [98](https://archive.org/details/index-librorum-prohibitorum-catholic/page/98/mode/1up) | 24128 | J. A. Dulac | J. A. Dulaure |
| [98](https://archive.org/details/index-librorum-prohibitorum-catholic/page/98/mode/1up) | 24127 | Jacques Dester | Jacques-Joseph Duguet |
| [98](https://archive.org/details/index-librorum-prohibitorum-catholic/page/98/mode/1up) | 24126 | M. Durrenoy | M. Dufrenoy |
| [98](https://archive.org/details/index-librorum-prohibitorum-catholic/page/98/mode/1up) | 24130 | Madame Duxoxer | Madame Dunoyer |
| [98](https://archive.org/details/index-librorum-prohibitorum-catholic/page/98/mode/1up) | 24124 | Patrick Durry | Patrick Duffy |
| [99](https://archive.org/details/index-librorum-prohibitorum-catholic/page/99/mode/1up) | 24141 | Georgius Esovrr | Georgius Ebouff |
| [99](https://archive.org/details/index-librorum-prohibitorum-catholic/page/99/mode/1up) | 24142 | Iustus Eccarpus | Iustus Eccardus |
| [99](https://archive.org/details/index-librorum-prohibitorum-catholic/page/99/mode/1up) | 24139 | EsernaRT Marn | Matthias Eberhart |
| [99](https://archive.org/details/index-librorum-prohibitorum-catholic/page/99/mode/1up) | 24140 | Paulus Eserus | Paulus Eberus |
| [100](https://archive.org/details/index-librorum-prohibitorum-catholic/page/100/mode/1up) | 24156 | Hexer von Einsiedel | Henricus ab Einsiedel |
| [100](https://archive.org/details/index-librorum-prohibitorum-catholic/page/100/mode/1up) | 24160 | Paulus Etcuawox Pragen | Paulus Elchanon |
| [101](https://archive.org/details/index-librorum-prohibitorum-catholic/page/101/mode/1up) | 24174 | Gaspard Erœius | Gaspar Elogius |
| [101](https://archive.org/details/index-librorum-prohibitorum-catholic/page/101/mode/1up) | 24178 | Stephanus Exonerus | Stephanus Emonerius |
| [101](https://archive.org/details/index-librorum-prohibitorum-catholic/page/101/mode/1up) | 24175 | Thomas Elysio | Thomas Elysius |
| [103](https://archive.org/details/index-librorum-prohibitorum-catholic/page/103/mode/1up) | 24189 | Exxopi0 Paria | Ennodio Papia |
| [106](https://archive.org/details/index-librorum-prohibitorum-catholic/page/106/mode/1up) | 24226 | J. C. van Enckel | J. C. van Erckel |
| [106](https://archive.org/details/index-librorum-prohibitorum-catholic/page/106/mode/1up) | 24224 | Nicolaus Enpenius | Nicolaus Erbenius |
| [106](https://archive.org/details/index-librorum-prohibitorum-catholic/page/106/mode/1up) | 24222 | Erastus Tuow | Thomas Erastus |
| [107](https://archive.org/details/index-librorum-prohibitorum-catholic/page/107/mode/1up) | 24230 | Henricus Entzberg | Henricus Ertzberg |
| [107](https://archive.org/details/index-librorum-prohibitorum-catholic/page/107/mode/1up) | 24227 | Johannes Ennesrus | Johannes August Ernesti |
| [107](https://archive.org/details/index-librorum-prohibitorum-catholic/page/107/mode/1up) | 24231 | Paulus Enwachus | Paulus Erynachus |
| [110](https://archive.org/details/index-librorum-prohibitorum-catholic/page/110/mode/1up) | 24272 | Eugenius Bntcen | Eugenius Brugensis |
| [110](https://archive.org/details/index-librorum-prohibitorum-catholic/page/110/mode/1up) | 24271 | Theophilus Erastus | Theophilus Eugenius |
| [111](https://archive.org/details/index-librorum-prohibitorum-catholic/page/111/mode/1up) | 24282 | Evans Lupov | Ludovicus Evans |
| [113](https://archive.org/details/index-librorum-prohibitorum-catholic/page/113/mode/1up) | 24316 | Annibale Cromaz | Appio Anneo de Faba Cromaziano |
| [113](https://archive.org/details/index-librorum-prohibitorum-catholic/page/113/mode/1up) | 24314 | Michael Eyguen | Michael Eychlerus |
| [114](https://archive.org/details/index-librorum-prohibitorum-catholic/page/114/mode/1up) | 24325 | Andreas Dures | Erasmus Fabricius |
| [115](https://archive.org/details/index-librorum-prohibitorum-catholic/page/115/mode/1up) | 24346 | Giovanni Fanconi | Giovanni Falconi |
| [116](https://archive.org/details/index-librorum-prohibitorum-catholic/page/116/mode/1up) | 24356 | Fayus Ant | Antonius Fayus |
| [117](https://archive.org/details/index-librorum-prohibitorum-catholic/page/117/mode/1up) | 24360 | Ioannes Fecurius | Ioannes Fechtius |
| [117](https://archive.org/details/index-librorum-prohibitorum-catholic/page/117/mode/1up) | 24368 | Felsinus Pair | Philippus Felsinus |
| [117](https://archive.org/details/index-librorum-prohibitorum-catholic/page/117/mode/1up) | 24363 | Stanisław Feliks | Stanislaus Felic |
| [118](https://archive.org/details/index-librorum-prohibitorum-catholic/page/118/mode/1up) | 24384 | Christian Freystelius | Christian Freustelius |
| [118](https://archive.org/details/index-librorum-prohibitorum-catholic/page/118/mode/1up) | 24387 | Francesco Ficonori | Francesco de Ficoroni |
| [118](https://archive.org/details/index-librorum-prohibitorum-catholic/page/118/mode/1up) | 24380 | Iohannes Ferts | Iohannes Ferus |
| [118](https://archive.org/details/index-librorum-prohibitorum-catholic/page/118/mode/1up) | 24389 | Jovis Mica de Ficamienes | Jovis Mich. de Figarieres |
| [118](https://archive.org/details/index-librorum-prohibitorum-catholic/page/118/mode/1up) | 24388 | Valentinus Fidlerus | Valerius Fidlerus |
| [119](https://archive.org/details/index-librorum-prohibitorum-catholic/page/119/mode/1up) | 24397 | Ioannes Firolius | Ioannes Filpotus |
| [119](https://archive.org/details/index-librorum-prohibitorum-catholic/page/119/mode/1up) | 24404 | Melchior Fischalinus | Melchior Fischlinus |
| [119](https://archive.org/details/index-librorum-prohibitorum-catholic/page/119/mode/1up) | 24400 | Niccolò da Firenze | Nicodemo da Firenze |
| [119](https://archive.org/details/index-librorum-prohibitorum-catholic/page/119/mode/1up) | 24398 | Wolfgang Fickelthaus | Wolfgang Finckelthaus |
| [120](https://archive.org/details/index-librorum-prohibitorum-catholic/page/120/mode/1up) | 24416 | Maurizio Frisco | Maurizio de Flisco |
| [120](https://archive.org/details/index-librorum-prohibitorum-catholic/page/120/mode/1up) | 24418 | Paul Froben | Paulus Florenius |
| [121](https://archive.org/details/index-librorum-prohibitorum-catholic/page/121/mode/1up) | 24430 | Johannes Foxteins | Claudius Fonteius |
| [121](https://archive.org/details/index-librorum-prohibitorum-catholic/page/121/mode/1up) | 24427 | Johannes Forentius | Johannes Baptista Folengius |
| [122](https://archive.org/details/index-librorum-prohibitorum-catholic/page/122/mode/1up) | 24438 | J. Fossari | J. Fossati |
| [122](https://archive.org/details/index-librorum-prohibitorum-catholic/page/122/mode/1up) | 24445 | Tommaso Fracassi-Pochi | Tommaso Fracassi-Poggi |
| [123](https://archive.org/details/index-librorum-prohibitorum-catholic/page/123/mode/1up) | 24448 | Francesco de Francui | Francesco de Franchi |
| [123](https://archive.org/details/index-librorum-prohibitorum-catholic/page/123/mode/1up) | 24461 | Perrus Fassus | Petrus Fassus |
| [124](https://archive.org/details/index-librorum-prohibitorum-catholic/page/124/mode/1up) | 24474 | Frieprica F | F. Friedrich |
| [124](https://archive.org/details/index-librorum-prohibitorum-catholic/page/124/mode/1up) | 24477 | Nicolaus FriscaLinus | Nicodemus Frischlinus |
| [124](https://archive.org/details/index-librorum-prohibitorum-catholic/page/124/mode/1up) | 24471 | Friperts Perg. Mindanus | Petrus Friderus |
| [124](https://archive.org/details/index-librorum-prohibitorum-catholic/page/124/mode/1up) | 24469 | Zacharias FripENREICH | Zacharias Fridenreich |
| [125](https://archive.org/details/index-librorum-prohibitorum-catholic/page/125/mode/1up) | 24479 | Ahasuerus Frirschius | Ahasuerus Fritschius |
| [125](https://archive.org/details/index-librorum-prohibitorum-catholic/page/125/mode/1up) | 24484 | Johann Georg Fueszinus | Johann Georg Fueslinus |
| [128](https://archive.org/details/index-librorum-prohibitorum-catholic/page/128/mode/1up) | 24512 | Gaupioso Ant | Antonio Gaudioso |
| [128](https://archive.org/details/index-librorum-prohibitorum-catholic/page/128/mode/1up) | 24506 | Garofalo Brac | Biagio Garofalo |
| [128](https://archive.org/details/index-librorum-prohibitorum-catholic/page/128/mode/1up) | 24513 | Gepuarpus laxus | Janus Gebhardus |
| [128](https://archive.org/details/index-librorum-prohibitorum-catholic/page/128/mode/1up) | 24511 | Garrus M. Axr | M. Antonius Gattus |
| [128](https://archive.org/details/index-librorum-prohibitorum-catholic/page/128/mode/1up) | 24505 | Garnier Pair | Philippe Garnier |
| [129](https://archive.org/details/index-librorum-prohibitorum-catholic/page/129/mode/1up) | 24522 | Gellio Groto | Giovanni Battista Gelli |
| [129](https://archive.org/details/index-librorum-prohibitorum-catholic/page/129/mode/1up) | 24520 | M. de Grita | M. de Geilh |
| [129](https://archive.org/details/index-librorum-prohibitorum-catholic/page/129/mode/1up) | 24515 | Simon Gepiccus | Simon Gediccus |
| [130](https://archive.org/details/index-librorum-prohibitorum-catholic/page/130/mode/1up) | 24543 | Nicolaus Gensel | Nicolaus Gerbelius |
| [131](https://archive.org/details/index-librorum-prohibitorum-catholic/page/131/mode/1up) | 24554 | Innocenzo Gnaerardi | Innocenzo Gherardi |
| [131](https://archive.org/details/index-librorum-prohibitorum-catholic/page/131/mode/1up) | 24555 | Ranulfus Guerus | Ranutius Gherus |
| [132](https://archive.org/details/index-librorum-prohibitorum-catholic/page/132/mode/1up) | 24564 | Arthur Grey | Anthony Gilby |
| [132](https://archive.org/details/index-librorum-prohibitorum-catholic/page/132/mode/1up) | 24565 | Pierre Grès | Pierre Gilles |
| [133](https://archive.org/details/index-librorum-prohibitorum-catholic/page/133/mode/1up) | 24585 | Giorgio Egidio Mania | Egidio Maria Giulii |
| [133](https://archive.org/details/index-librorum-prohibitorum-catholic/page/133/mode/1up) | 24591 | Franciscus Gizzonius | Franciscus Glissonius |
| [134](https://archive.org/details/index-librorum-prohibitorum-catholic/page/134/mode/1up) | 24610 | Goranı los | Giuseppe Gorani |
| [134](https://archive.org/details/index-librorum-prohibitorum-catholic/page/134/mode/1up) | 24603 | Michael Goltz | Melchior Goldast |
| [135](https://archive.org/details/index-librorum-prohibitorum-catholic/page/135/mode/1up) | 24615 | Alphonsus Conran | Alphonsus Conrad |
| [135](https://archive.org/details/index-librorum-prohibitorum-catholic/page/135/mode/1up) | 24617 | Donatus Gervasius | Donatus Gotvisus |
| [135](https://archive.org/details/index-librorum-prohibitorum-catholic/page/135/mode/1up) | 24622 | Giovanni Maria Grimaldi | Giovanni Maria Gramaldi |
| [135](https://archive.org/details/index-librorum-prohibitorum-catholic/page/135/mode/1up) | 24619 | Johannes Ernestus Gragius | Johannes Ernestus Grabius |
| [135](https://archive.org/details/index-librorum-prohibitorum-catholic/page/135/mode/1up) | 24618 | Josephus Averbacensis | Josephus Grabius |
| [138](https://archive.org/details/index-librorum-prohibitorum-catholic/page/138/mode/1up) | 24648 | Raffaele Gallinzoni | Raffaele Grilinzoni |
| [138](https://archive.org/details/index-librorum-prohibitorum-catholic/page/138/mode/1up) | 24645 | Valentin Greiser | Valentinus Greserus |
| [138](https://archive.org/details/index-librorum-prohibitorum-catholic/page/138/mode/1up) | 24652 | Wigand Griesinger | Wigand Grischer |
| [141](https://archive.org/details/index-librorum-prohibitorum-catholic/page/141/mode/1up) | 24686 | Fra Guidisme | Fra Guidone |
| [143](https://archive.org/details/index-librorum-prohibitorum-catholic/page/143/mode/1up) | 24703 | Antonius Haueus | Antonius Halieus |
| [143](https://archive.org/details/index-librorum-prohibitorum-catholic/page/143/mode/1up) | 24700 | D. F. Hatz | D. F. Haiz |
| [143](https://archive.org/details/index-librorum-prohibitorum-catholic/page/143/mode/1up) | 24696 | Hermann Gutherlet | Henricus Guthberletus |
| [143](https://archive.org/details/index-librorum-prohibitorum-catholic/page/143/mode/1up) | 24704 | Johannes Haccerus | Johannes Hallerus |
| [143](https://archive.org/details/index-librorum-prohibitorum-catholic/page/143/mode/1up) | 24705 | Pierre Harloix | Pierre Halloix |
| [143](https://archive.org/details/index-librorum-prohibitorum-catholic/page/143/mode/1up) | 24698 | Thomas Gysson | Thomas Gybsonus |
| [144](https://archive.org/details/index-librorum-prohibitorum-catholic/page/144/mode/1up) | 24722 | Gedeon Hanveus | Gedeon Harveus |
| [144](https://archive.org/details/index-librorum-prohibitorum-catholic/page/144/mode/1up) | 24718 | Hanno Harkıng | Harro Harring |
| [144](https://archive.org/details/index-librorum-prohibitorum-catholic/page/144/mode/1up) | 24715 | Harpias Hexe | Henricus Harpius |
| [144](https://archive.org/details/index-librorum-prohibitorum-catholic/page/144/mode/1up) | 24724 | Hieronymus Havsolpus (Hamboldus) | Hieronymus Hauboldus |
| [144](https://archive.org/details/index-librorum-prohibitorum-catholic/page/144/mode/1up) | 24721 | Ioannes Hantuncus | Ioannes Hartungus |
| [144](https://archive.org/details/index-librorum-prohibitorum-catholic/page/144/mode/1up) | 24707 | Nicolaus Happe | Nicolaus Hampelius |
| [145](https://archive.org/details/index-librorum-prohibitorum-catholic/page/145/mode/1up) | 24731 | Gaspar Hepro | Gaspar Hedio |
| [145](https://archive.org/details/index-librorum-prohibitorum-catholic/page/145/mode/1up) | 24732 | Ioannes Heplerus | Ioannes Hedlerus |
| [145](https://archive.org/details/index-librorum-prohibitorum-catholic/page/145/mode/1up) | 24729 | Philipp Hepperich | Philipp Hedderich |
| [145](https://archive.org/details/index-librorum-prohibitorum-catholic/page/145/mode/1up) | 24737 | Wolfgang Helm | Wolfgang Ernest Heidel |
| [146](https://archive.org/details/index-librorum-prohibitorum-catholic/page/146/mode/1up) | 24747 | Balthasar Heller | Balduin Helenocceus |
| [146](https://archive.org/details/index-librorum-prohibitorum-catholic/page/146/mode/1up) | 24753 | Georg Henning | Georg Henninges |
| [146](https://archive.org/details/index-librorum-prohibitorum-catholic/page/146/mode/1up) | 24746 | Johann Philipp Heigelin | Johann Friedrich Hekelius |
| [146](https://archive.org/details/index-librorum-prohibitorum-catholic/page/146/mode/1up) | 24752 | Johannes Henckel | Johannes Libertus Hennebel |
| [146](https://archive.org/details/index-librorum-prohibitorum-catholic/page/146/mode/1up) | 24751 | Nicolaus Hering | Nicolaus Hemmingius |
| [146](https://archive.org/details/index-librorum-prohibitorum-catholic/page/146/mode/1up) | 24756 | Sebastian Hennings | Sebastian Henricpetri |
| [147](https://archive.org/details/index-librorum-prohibitorum-catholic/page/147/mode/1up) | 24764 | Antonio Herando | Antonio Heraudo |
| [147](https://archive.org/details/index-librorum-prohibitorum-catholic/page/147/mode/1up) | 24761 | Henriquez Her | Henricus Henriquez |
| [147](https://archive.org/details/index-librorum-prohibitorum-catholic/page/147/mode/1up) | 24767 | Johannes Hersinius | Johannes Herbinius |
| [148](https://archive.org/details/index-librorum-prohibitorum-catholic/page/148/mode/1up) | 24781 | Christian Hessianus | Christian Hessiander |
| [148](https://archive.org/details/index-librorum-prohibitorum-catholic/page/148/mode/1up) | 24783 | Henricus Heüez | Henricus Heüel |
| [148](https://archive.org/details/index-librorum-prohibitorum-catholic/page/148/mode/1up) | 24779 | Jacobus Hentelius | Jacobus Hertelius |
| [149](https://archive.org/details/index-librorum-prohibitorum-catholic/page/149/mode/1up) | 24794 | Guillaume Heros | Guilelmus Hieron |
| [149](https://archive.org/details/index-librorum-prohibitorum-catholic/page/149/mode/1up) | 24796 | Henricus Hipew | Henricus Hilden |
| [149](https://archive.org/details/index-librorum-prohibitorum-catholic/page/149/mode/1up) | 24798 | Michael Himmer | Michael Himmel |
| [149](https://archive.org/details/index-librorum-prohibitorum-catholic/page/149/mode/1up) | 24797 | Oswald Hirtserus | Oswald Hilligerus |
| [149](https://archive.org/details/index-librorum-prohibitorum-catholic/page/149/mode/1up) | 24792 | Thomas Hypponicus | Thomas Hibernicus |
| [150](https://archive.org/details/index-librorum-prohibitorum-catholic/page/150/mode/1up) | 24802 | Ioannes Barr. Hinschueg | Ioannes Baptist Hirscher |
| [152](https://archive.org/details/index-librorum-prohibitorum-catholic/page/152/mode/1up) | 24834 | Petrus Hockstetter | Petrus Paulus Hochstetter |
| [153](https://archive.org/details/index-librorum-prohibitorum-catholic/page/153/mode/1up) | 24837 | Bartholomaeus Hormann | Bartholomaeus Hofmann |
| [153](https://archive.org/details/index-librorum-prohibitorum-catholic/page/153/mode/1up) | 24843 | Federico Hortal | Frederick Hollick |
| [153](https://archive.org/details/index-librorum-prohibitorum-catholic/page/153/mode/1up) | 24847 | Johannes Homsurcius | Johannes Homburgius |
| [153](https://archive.org/details/index-librorum-prohibitorum-catholic/page/153/mode/1up) | 24844 | Nicolaus Horrius | Nicolaus Holtius |
| [153](https://archive.org/details/index-librorum-prohibitorum-catholic/page/153/mode/1up) | 24836 | Thomas Horen | Thomas ab Hofen |
| [154](https://archive.org/details/index-librorum-prohibitorum-catholic/page/154/mode/1up) | 24851 | Andreas Hoxporrrivs | Andreas Hondorff |
| [154](https://archive.org/details/index-librorum-prohibitorum-catholic/page/154/mode/1up) | 24859 | Carolus de Forvaran | Carolus Hornis |
| [154](https://archive.org/details/index-librorum-prohibitorum-catholic/page/154/mode/1up) | 24856 | Henricus Honcurts | Henricus Horchius |
| [154](https://archive.org/details/index-librorum-prohibitorum-catholic/page/154/mode/1up) | 24862 | Iohannes Honxuxeus | Iohannes Hornungus |
| [154](https://archive.org/details/index-librorum-prohibitorum-catholic/page/154/mode/1up) | 24866 | Johann Steinmann | Johann Hospinian |
| [154](https://archive.org/details/index-librorum-prohibitorum-catholic/page/154/mode/1up) | 24850 | Maddalena Hommerz | Maddalena Patina Hommetz |
| [154](https://archive.org/details/index-librorum-prohibitorum-catholic/page/154/mode/1up) | 24865 | Zacharias Hoswarius | Zacharias Hosmarius |
| [155](https://archive.org/details/index-librorum-prohibitorum-catholic/page/155/mode/1up) | 24873 | Balthasar Houst | Balduin de Housta |
| [155](https://archive.org/details/index-librorum-prohibitorum-catholic/page/155/mode/1up) | 24878 | F. Huer | F. Huet |
| [155](https://archive.org/details/index-librorum-prohibitorum-catholic/page/155/mode/1up) | 24880 | Johannes Hurssemann | Johannes Hulsemann |
| [155](https://archive.org/details/index-librorum-prohibitorum-catholic/page/155/mode/1up) | 24882 | Laurentius Huwrn | Laurentius Humfredus |
| [156](https://archive.org/details/index-librorum-prohibitorum-catholic/page/156/mode/1up) | 24889 | Pontos sechs | Elias Hutterus |
| [156](https://archive.org/details/index-librorum-prohibitorum-catholic/page/156/mode/1up) | 24890 | Joannes Hurrichius | Joannes Huttichius |
| [156](https://archive.org/details/index-librorum-prohibitorum-catholic/page/156/mode/1up) | 24894 | Leonardo Ippoccaio | Leonardo Indocchio |
| [156](https://archive.org/details/index-librorum-prohibitorum-catholic/page/156/mode/1up) | 24887 | Thomas Henrici | Thomas Hurtado |
| [157](https://archive.org/details/index-librorum-prohibitorum-catholic/page/157/mode/1up) | 24901 | Christophorus Imblerus | Christophorus Imlerus |
| [157](https://archive.org/details/index-librorum-prohibitorum-catholic/page/157/mode/1up) | 24900 | Iacobus Iwelius | Iacobus Imelius |
| [157](https://archive.org/details/index-librorum-prohibitorum-catholic/page/157/mode/1up) | 24906 | Ioannes Inpacino | Ioannes Indagino |
| [159](https://archive.org/details/index-librorum-prohibitorum-catholic/page/159/mode/1up) | 24909 | Ferdinand de Inrantas | Ferdinand de Infantas |
| [161](https://archive.org/details/index-librorum-prohibitorum-catholic/page/161/mode/1up) | 24932 | Interbocensis Amr | Ambrosius Interbocensis |
| [163](https://archive.org/details/index-librorum-prohibitorum-catholic/page/163/mode/1up) | 24953 | Jacobus Fnipe | Fridericus Jacob |
| [164](https://archive.org/details/index-librorum-prohibitorum-catholic/page/164/mode/1up) | 24977 | Alessandro Liserio | Liberius a Jesu |
| [164](https://archive.org/details/index-librorum-prohibitorum-catholic/page/164/mode/1up) | 24975 | Mariano Jesualdo | Marianus Jesuardus |
| [165](https://archive.org/details/index-librorum-prohibitorum-catholic/page/165/mode/1up) | 24988 | Joseph Alphonse | Alphonse Jobez |
| [165](https://archive.org/details/index-librorum-prohibitorum-catholic/page/165/mode/1up) | 24992 | Johannes de Jonsue | Johannes de Jonghe |
| [165](https://archive.org/details/index-librorum-prohibitorum-catholic/page/165/mode/1up) | 24987 | Petrus de Vira | Petrus Joannis de Villa |
| [166](https://archive.org/details/index-librorum-prohibitorum-catholic/page/166/mode/1up) | 25001 | Joannes Jupex | Joannes Judex |
| [166](https://archive.org/details/index-librorum-prohibitorum-catholic/page/166/mode/1up) | 25012 | Joannes Jursanus | Joannes Julianus |
| [166](https://archive.org/details/index-librorum-prohibitorum-catholic/page/166/mode/1up) | 25000 | UDAE Leo | Leo Judae |
| [166](https://archive.org/details/index-librorum-prohibitorum-catholic/page/166/mode/1up) | 24998 | M. de Joux | M. de Jouy |
| [168](https://archive.org/details/index-librorum-prohibitorum-catholic/page/168/mode/1up) | 25032 | Zacharias Kars | Z. A. Kalb |
| [169](https://archive.org/details/index-librorum-prohibitorum-catholic/page/169/mode/1up) | 25051 | Henricus Kippincius | Henricus Kippingius |
| [169](https://archive.org/details/index-librorum-prohibitorum-catholic/page/169/mode/1up) | 25043 | Iacobus Kaurius | Iacobus Kautius |
| [169](https://archive.org/details/index-librorum-prohibitorum-catholic/page/169/mode/1up) | 25048 | Iacobus Kimeponcius | Iacobus Kimedoncius |
| [169](https://archive.org/details/index-librorum-prohibitorum-catholic/page/169/mode/1up) | 25042 | Iohannes Karsch | Iohannes Katzschius |
| [169](https://archive.org/details/index-librorum-prohibitorum-catholic/page/169/mode/1up) | 25050 | Olaus Kiorninsius | Olaus Kiörningius |
| [170](https://archive.org/details/index-librorum-prohibitorum-catholic/page/170/mode/1up) | 25063 | Coran Kuiscius | Conrad Klingius |
| [170](https://archive.org/details/index-librorum-prohibitorum-catholic/page/170/mode/1up) | 25060 | Johannes Kueisaw | Johannes Kleinaw |
| [170](https://archive.org/details/index-librorum-prohibitorum-catholic/page/170/mode/1up) | 25056 | Laurentius Kirchnovius | Laurentius Kirchovius |
| [170](https://archive.org/details/index-librorum-prohibitorum-catholic/page/170/mode/1up) | 25055 | Timotheus Kincuxerus | Timotheus Kirchnerus |
| [170](https://archive.org/details/index-librorum-prohibitorum-catholic/page/170/mode/1up) | 25058 | Wilhelm Kiebitius | Wilhelm Klebitius |
| [171](https://archive.org/details/index-librorum-prohibitorum-catholic/page/171/mode/1up) | 25075 | Franciscus Kols(i)us | Franciscus Kolbius |
| [171](https://archive.org/details/index-librorum-prohibitorum-catholic/page/171/mode/1up) | 25076 | Iacobus Koch | Iacobus Kolch |
| [171](https://archive.org/details/index-librorum-prohibitorum-catholic/page/171/mode/1up) | 25074 | Ioannes Fridericus Koene | Ioannes Fridericus Koenig |
| [171](https://archive.org/details/index-librorum-prohibitorum-catholic/page/171/mode/1up) | 25065 | KxewsTUB Ioan | Ioannes Knewstub |
| [171](https://archive.org/details/index-librorum-prohibitorum-catholic/page/171/mode/1up) | 25068 | Ioannes Knipe? | Ioannes Knipstro |
| [171](https://archive.org/details/index-librorum-prohibitorum-catholic/page/171/mode/1up) | 25064 | Kurve los | Josephus Klug |
| [172](https://archive.org/details/index-librorum-prohibitorum-catholic/page/172/mode/1up) | 25085 | Andreas Kreck | Andreas Kreuch |
| [172](https://archive.org/details/index-librorum-prohibitorum-catholic/page/172/mode/1up) | 25088 | Georg Kurelich | Georg Kuppelich |
| [172](https://archive.org/details/index-librorum-prohibitorum-catholic/page/172/mode/1up) | 25089 | Gottlieb Kessel | Gottlieb Kypseler |
| [172](https://archive.org/details/index-librorum-prohibitorum-catholic/page/172/mode/1up) | 25082 | Nicolaus Kapp | Nicolaus Ambrosius Krapf |
| [172](https://archive.org/details/index-librorum-prohibitorum-catholic/page/172/mode/1up) | 25084 | Sebastian Knäzler | Sebastian Krenzer |
| [173](https://archive.org/details/index-librorum-prohibitorum-catholic/page/173/mode/1up) | 25096 | LacukEnRN lac | Iacobus Lachkern |
| [173](https://archive.org/details/index-librorum-prohibitorum-catholic/page/173/mode/1up) | 25097 | Iohannes Lacamannus | Iohannes Lachmannus |
| [174](https://archive.org/details/index-librorum-prohibitorum-catholic/page/174/mode/1up) | 25099 | Lacus Cownap | Conradus Lagus |
| [174](https://archive.org/details/index-librorum-prohibitorum-catholic/page/174/mode/1up) | 25111 | Franciscus Lamgertus | Franciscus Lambertus |
| [174](https://archive.org/details/index-librorum-prohibitorum-catholic/page/174/mode/1up) | 25101 | Lacus Iosva | Iosua Lagus |
| [174](https://archive.org/details/index-librorum-prohibitorum-catholic/page/174/mode/1up) | 25106 | Gérard Lalande | Jérôme Lalande |
| [174](https://archive.org/details/index-librorum-prohibitorum-catholic/page/174/mode/1up) | 25103 | Mlle de Lasolars | Mlle de Lajolais |
| [174](https://archive.org/details/index-librorum-prohibitorum-catholic/page/174/mode/1up) | 25109 | Nicolaus Lamsert | Nicolaus Lambert |
| [174](https://archive.org/details/index-librorum-prohibitorum-catholic/page/174/mode/1up) | 25110 | Lawgenr P | P. Lambert |
| [175](https://archive.org/details/index-librorum-prohibitorum-catholic/page/175/mode/1up) | 25126 | Andreas Lana | Andreas Lang |
| [175](https://archive.org/details/index-librorum-prohibitorum-catholic/page/175/mode/1up) | 25122 | Giuseppe Lanpi | Giuseppe Landi |
| [175](https://archive.org/details/index-librorum-prohibitorum-catholic/page/175/mode/1up) | 25124 | Hortensius Lanpus | Hortensius Landus |
| [175](https://archive.org/details/index-librorum-prohibitorum-catholic/page/175/mode/1up) | 25123 | Petrus Lawpssergius | Petrus Landsbergius |
| [175](https://archive.org/details/index-librorum-prohibitorum-catholic/page/175/mode/1up) | 25125 | Paul Lafargue | Pierre Lanfrey |
| [176](https://archive.org/details/index-librorum-prohibitorum-catholic/page/176/mode/1up) | 25133 | Jacques Launoy | Andreas Lao |
| [176](https://archive.org/details/index-librorum-prohibitorum-catholic/page/176/mode/1up) | 25130 | Ioannes Laxcus | Ioannes Langus |
| [176](https://archive.org/details/index-librorum-prohibitorum-catholic/page/176/mode/1up) | 25131 | I. Lansuiais | J. Lanjuinais |
| [176](https://archive.org/details/index-librorum-prohibitorum-catholic/page/176/mode/1up) | 25138 | Johannes Lannoy | Johannes Baptista Larrea |
| [176](https://archive.org/details/index-librorum-prohibitorum-catholic/page/176/mode/1up) | 25134 | Johannes Laprvs | Johannes Lapeus |
| [176](https://archive.org/details/index-librorum-prohibitorum-catholic/page/176/mode/1up) | 25135 | Johannes Cornelius Tansenius | Johannes a Lapide |
| [176](https://archive.org/details/index-librorum-prohibitorum-catholic/page/176/mode/1up) | 25129 | Josephus Lancius | Josephus Langius |
| [176](https://archive.org/details/index-librorum-prohibitorum-catholic/page/176/mode/1up) | 25136 | Pacifique de Lapierre | Pacificus a Lapide |
| [177](https://archive.org/details/index-librorum-prohibitorum-catholic/page/177/mode/1up) | 25146 | Christophorus Lasarus | Christophorus Lasius |
| [179](https://archive.org/details/index-librorum-prohibitorum-catholic/page/179/mode/1up) | 25177 | Jacques Leona | Jacques Legrand |
| [179](https://archive.org/details/index-librorum-prohibitorum-catholic/page/179/mode/1up) | 25172 | Lun. Lavaterus | Ludovicus Lavaterus |
| [179](https://archive.org/details/index-librorum-prohibitorum-catholic/page/179/mode/1up) | 25175 | Varenr. Lecparus | Valentinus Legdaeus |
| [180](https://archive.org/details/index-librorum-prohibitorum-catholic/page/180/mode/1up) | 25185 | Maximus Ropelhip | Rodolphus Lemannus |
| [181](https://archive.org/details/index-librorum-prohibitorum-catholic/page/181/mode/1up) | 25199 | Diego de Leoville | Diego de Lequile |
| [181](https://archive.org/details/index-librorum-prohibitorum-catholic/page/181/mode/1up) | 25198 | Leone F. M | I. F. M. Lequeux |
| [181](https://archive.org/details/index-librorum-prohibitorum-catholic/page/181/mode/1up) | 25202 | Johannes Lessius | Joachim Lesberus |
| [181](https://archive.org/details/index-librorum-prohibitorum-catholic/page/181/mode/1up) | 25193 | Livio Leonardi | Livio Leoni |
| [181](https://archive.org/details/index-librorum-prohibitorum-catholic/page/181/mode/1up) | 25203 | Nicolaus Lessius | Nicolaus Lessaeus |
| [188](https://archive.org/details/index-librorum-prohibitorum-catholic/page/188/mode/1up) | 25263 | Ioannes Leypis | Ioannes a Leydis |
| [191](https://archive.org/details/index-librorum-prohibitorum-catholic/page/191/mode/1up) | 25287 | Ioannes Lisurroorus | Ioannes Lightfootus |
| [192](https://archive.org/details/index-librorum-prohibitorum-catholic/page/192/mode/1up) | 25296 | Frivouinus Lixpoverus | Fridolinus Lindoverus |
| [192](https://archive.org/details/index-librorum-prohibitorum-catholic/page/192/mode/1up) | 25301 | Genaro Listrius | Gerardus Listrius |
| [192](https://archive.org/details/index-librorum-prohibitorum-catholic/page/192/mode/1up) | 25293 | Henricus Lixgens | Henricus Linkens |
| [192](https://archive.org/details/index-librorum-prohibitorum-catholic/page/192/mode/1up) | 25294 | Iacobus Lixcron | Iacobus Linctor |
| [192](https://archive.org/details/index-librorum-prohibitorum-catholic/page/192/mode/1up) | 25304 | Luigi Lirra | Luigi Litta |
| [192](https://archive.org/details/index-librorum-prohibitorum-catholic/page/192/mode/1up) | 25303 | Michael Lirsica | Michael Litsich |
| [192](https://archive.org/details/index-librorum-prohibitorum-catholic/page/192/mode/1up) | 25295 | Stephanus Lixprus | Stephanus Lindius |
| [193](https://archive.org/details/index-librorum-prohibitorum-catholic/page/193/mode/1up) | 25315 | Ambrosius Loswasser | Ambrosius Lobwasser |
| [193](https://archive.org/details/index-librorum-prohibitorum-catholic/page/193/mode/1up) | 25314 | Joan Losartus | Joannes Lobartus |
| [195](https://archive.org/details/index-librorum-prohibitorum-catholic/page/195/mode/1up) | 25331 | Antonius de Lorra | Antonius de Lorea |
| [195](https://archive.org/details/index-librorum-prohibitorum-catholic/page/195/mode/1up) | 25330 | Bertrand Loouagus | Bertrand Loquaeus |
| [195](https://archive.org/details/index-librorum-prohibitorum-catholic/page/195/mode/1up) | 25323 | Cars. Loxcinus | Caesar Longinus |
| [195](https://archive.org/details/index-librorum-prohibitorum-catholic/page/195/mode/1up) | 25324 | Francisco Lombardo | Francisco di Longobardi |
| [195](https://archive.org/details/index-librorum-prohibitorum-catholic/page/195/mode/1up) | 25332 | Giovanni Francesco Longepano | Giovanni Francesco Loredano |
| [196](https://archive.org/details/index-librorum-prohibitorum-catholic/page/196/mode/1up) | 25347 | Cano de Luca | Carlo Antonio de Luca |
| [196](https://archive.org/details/index-librorum-prohibitorum-catholic/page/196/mode/1up) | 25335 | Gnerarn Hadamarius | Gerhardus Lorichius |
| [196](https://archive.org/details/index-librorum-prohibitorum-catholic/page/196/mode/1up) | 25337 | Ioannes Hadamarius | Ioannes Lorichius |
| [196](https://archive.org/details/index-librorum-prohibitorum-catholic/page/196/mode/1up) | 25345 | Ioannes Lumicensis | Ioannes Lubicensis |
| [196](https://archive.org/details/index-librorum-prohibitorum-catholic/page/196/mode/1up) | 25343 | Simone de Lessines | Sibrandus Lubbertus |
| [197](https://archive.org/details/index-librorum-prohibitorum-catholic/page/197/mode/1up) | 25358 | Lupovicus Laurent. Leobergen | Laurentius Ludovicus |
| [197](https://archive.org/details/index-librorum-prohibitorum-catholic/page/197/mode/1up) | 25354 | Lucius Lupus | Ludovicus Lucius |
| [197](https://archive.org/details/index-librorum-prohibitorum-catholic/page/197/mode/1up) | 25356 | Lupecus, seu Luprke Marra | Matthaeus Ludecus |
| [197](https://archive.org/details/index-librorum-prohibitorum-catholic/page/197/mode/1up) | 25366 | Orto Lupano | Otto Lupano |
| [197](https://archive.org/details/index-librorum-prohibitorum-catholic/page/197/mode/1up) | 25365 | Luracius Procor | Procopius Lupacius |
| [197](https://archive.org/details/index-librorum-prohibitorum-catholic/page/197/mode/1up) | 25361 | Raymond Lumsden | Raymundus Lumbier |
| [197](https://archive.org/details/index-librorum-prohibitorum-catholic/page/197/mode/1up) | 25360 | Lupoldus Varemund | Varemundus Luitholdus |
| [198](https://archive.org/details/index-librorum-prohibitorum-catholic/page/198/mode/1up) | 25367 | Lurulus Heyr | Henricus Lupulus |
| [198](https://archive.org/details/index-librorum-prohibitorum-catholic/page/198/mode/1up) | 25368 | Lupulus Sebast | Sebastianus Lupulus |
| [199](https://archive.org/details/index-librorum-prohibitorum-catholic/page/199/mode/1up) | 25383 | Andreas Macenpeus | Andreas Magendeus |
| [199](https://archive.org/details/index-librorum-prohibitorum-catholic/page/199/mode/1up) | 25381 | Conradus Maris | Carolus de Maets |
| [199](https://archive.org/details/index-librorum-prohibitorum-catholic/page/199/mode/1up) | 25384 | Francesco Maria Maccio | Francesco Maria Maggio |
| [199](https://archive.org/details/index-librorum-prohibitorum-catholic/page/199/mode/1up) | 25388 | Giovanni Battista Macnante | Giovanni Battista Magnante |
| [199](https://archive.org/details/index-librorum-prohibitorum-catholic/page/199/mode/1up) | 25382 | Iohannes Macpesurgius | Joachim Magdeburgius |
| [200](https://archive.org/details/index-librorum-prohibitorum-catholic/page/200/mode/1up) | 25400 | Augustinus Maivardus | Augustinus Mainardus |
| [200](https://archive.org/details/index-librorum-prohibitorum-catholic/page/200/mode/1up) | 25401 | Filippo Maiseri | Filippo Maineri |
| [200](https://archive.org/details/index-librorum-prohibitorum-catholic/page/200/mode/1up) | 25391 | Johannes Marius | Johannes Mahusius |
| [201](https://archive.org/details/index-librorum-prohibitorum-catholic/page/201/mode/1up) | 25419 | Antonius Mancuerrus | Antonius Manchettus |
| [201](https://archive.org/details/index-librorum-prohibitorum-catholic/page/201/mode/1up) | 25413 | M. C. Mater | M. C. Mallet |
| [201](https://archive.org/details/index-librorum-prohibitorum-catholic/page/201/mode/1up) | 25411 | M. L. Mazet | M. L. Malet |
| [201](https://archive.org/details/index-librorum-prohibitorum-catholic/page/201/mode/1up) | 25418 | Paolo Manasse | Paolo Manassei |
| [202](https://archive.org/details/index-librorum-prohibitorum-catholic/page/202/mode/1up) | 25423 | Furcenzio Manfredi | Fulgenzio Manfredi |
| [202](https://archive.org/details/index-librorum-prohibitorum-catholic/page/202/mode/1up) | 25422 | Iacobus Naclantus | Iannotius Nanettus |
| [202](https://archive.org/details/index-librorum-prohibitorum-catholic/page/202/mode/1up) | 25430 | Ioannes Maxilius | Ioannes Manlius |
| [203](https://archive.org/details/index-librorum-prohibitorum-catholic/page/203/mode/1up) | 25437 | Iohannes Margaomius | Iohannes Marbachius |
| [203](https://archive.org/details/index-librorum-prohibitorum-catholic/page/203/mode/1up) | 25439 | Nicolaus de Margais | Nicolaus de Marbais |
| [203](https://archive.org/details/index-librorum-prohibitorum-catholic/page/203/mode/1up) | 25438 | Pair. Marpacaius | Philippus Marbachius |
| [204](https://archive.org/details/index-librorum-prohibitorum-catholic/page/204/mode/1up) | 25463 | Ioannes Oconen | Ioannes Marin |
| [204](https://archive.org/details/index-librorum-prohibitorum-catholic/page/204/mode/1up) | 25457 | Sicismundus Mania | Sigismundus a Sancta Maria |
| [205](https://archive.org/details/index-librorum-prohibitorum-catholic/page/205/mode/1up) | 25471 | Clemens Manor | Clemens Marot |
| [205](https://archive.org/details/index-librorum-prohibitorum-catholic/page/205/mode/1up) | 25473 | Marta Honar | Horatius Marta |
| [206](https://archive.org/details/index-librorum-prohibitorum-catholic/page/206/mode/1up) | 25482 | Martin Eobanus | Eucharius Martinius |
| [206](https://archive.org/details/index-librorum-prohibitorum-catholic/page/206/mode/1up) | 25486 | Gino Mascagni | Girolamo Mascagni |
| [206](https://archive.org/details/index-librorum-prohibitorum-catholic/page/206/mode/1up) | 25483 | Martin Ruland | Matthias Martinius |
| [207](https://archive.org/details/index-librorum-prohibitorum-catholic/page/207/mode/1up) | 25507 | Christian Marmas | Christian Mathias |
| [207](https://archive.org/details/index-librorum-prohibitorum-catholic/page/207/mode/1up) | 25505 | E. Marrhar | E. von Matthai |
| [207](https://archive.org/details/index-librorum-prohibitorum-catholic/page/207/mode/1up) | 25501 | Johannes Schmalz | Johannes Matthaeus |
| [207](https://archive.org/details/index-librorum-prohibitorum-catholic/page/207/mode/1up) | 25495 | Laurentius Maraesius | Laurentius Mathesius |
| [207](https://archive.org/details/index-librorum-prohibitorum-catholic/page/207/mode/1up) | 25496 | M. F. Marmeu | M. F. Mathieu |
| [208](https://archive.org/details/index-librorum-prohibitorum-catholic/page/208/mode/1up) | 25511 | Maximus Maurus | Maximilianus Maurus |
| [209](https://archive.org/details/index-librorum-prohibitorum-catholic/page/209/mode/1up) | 25520 | Grote Meckard | Georg Meckard |
| [209](https://archive.org/details/index-librorum-prohibitorum-catholic/page/209/mode/1up) | 25517 | Z. P. Mays | Z. P. Mayst |
| [210](https://archive.org/details/index-librorum-prohibitorum-catholic/page/210/mode/1up) | 25538 | Dominicus Melovitius | Dominicus Melguitius |
| [210](https://archive.org/details/index-librorum-prohibitorum-catholic/page/210/mode/1up) | 25525 | Livius Mediolani | Iulius Mediolanensis |
| [213](https://archive.org/details/index-librorum-prohibitorum-catholic/page/213/mode/1up) | 25562 | Hieronymus Meccelius | Hieronymus Mencelius |
| [213](https://archive.org/details/index-librorum-prohibitorum-catholic/page/213/mode/1up) | 25568 | Marcus Mexineus | Marcus Menningus |
| [214](https://archive.org/details/index-librorum-prohibitorum-catholic/page/214/mode/1up) | 25579 | Pipinus Merzitius | Philippus Merzilius |
| [214](https://archive.org/details/index-librorum-prohibitorum-catholic/page/214/mode/1up) | 25584 | Pierre Auguste Méray | Pierre Auguste Metay |
| [216](https://archive.org/details/index-librorum-prohibitorum-catholic/page/216/mode/1up) | 25609 | Muerot Bexrene | Bénigne Milletot |
| [216](https://archive.org/details/index-librorum-prohibitorum-catholic/page/216/mode/1up) | 25602 | Johannes Michaelis | Johannes Micraelius |
| [217](https://archive.org/details/index-librorum-prohibitorum-catholic/page/217/mode/1up) | 25615 | Franco Misrali | Franco Mistrali |
| [218](https://archive.org/details/index-librorum-prohibitorum-catholic/page/218/mode/1up) | 25621 | Axel Fricius Mopper | Andreas Fricius Modrevius |
| [218](https://archive.org/details/index-librorum-prohibitorum-catholic/page/218/mode/1up) | 25619 | Henricus Mopec | Henricus Modec |
| [218](https://archive.org/details/index-librorum-prohibitorum-catholic/page/218/mode/1up) | 25618 | Perrus Mocnivs | Petrus Mochius |
| [219](https://archive.org/details/index-librorum-prohibitorum-catholic/page/219/mode/1up) | 25629 | Arcangelo Mocenigo | Aegidius Molarcha |
| [219](https://archive.org/details/index-librorum-prohibitorum-catholic/page/219/mode/1up) | 25628 | Antonius Moxerius | Antonius Mokerius |
| [219](https://archive.org/details/index-librorum-prohibitorum-catholic/page/219/mode/1up) | 25627 | B. Moron | B. Moion |
| [219](https://archive.org/details/index-librorum-prohibitorum-catholic/page/219/mode/1up) | 25630 | Christophorus Morhusiensis | Christophorus Molhusensis |
| [219](https://archive.org/details/index-librorum-prohibitorum-catholic/page/219/mode/1up) | 25639 | Franciscus Moncagius | Franciscus Moncaeius |
| [219](https://archive.org/details/index-librorum-prohibitorum-catholic/page/219/mode/1up) | 25638 | Jacques de Mongron | Jacques de Monbron |
| [220](https://archive.org/details/index-librorum-prohibitorum-catholic/page/220/mode/1up) | 25645 | Johannes Moxnemius | Johannes Monhemius |
| [220](https://archive.org/details/index-librorum-prohibitorum-catholic/page/220/mode/1up) | 25642 | Pietro Moxeni | Pietro Mongini |
| [221](https://archive.org/details/index-librorum-prohibitorum-catholic/page/221/mode/1up) | 25666 | M. le comte de Montrosier | M. le comte de Montlosier |
| [222](https://archive.org/details/index-librorum-prohibitorum-catholic/page/222/mode/1up) | 25681 | Morcexsrerx Bexen | Benedictus Morgenstern |
| [222](https://archive.org/details/index-librorum-prohibitorum-catholic/page/222/mode/1up) | 25680 | Domenico Morana | Domenico Morgana |
| [222](https://archive.org/details/index-librorum-prohibitorum-catholic/page/222/mode/1up) | 25676 | Filia Mordechai | Filip Mordechai |
| [222](https://archive.org/details/index-librorum-prohibitorum-catholic/page/222/mode/1up) | 25686 | Ioachim Mortinus | Ioachimus Morlinus |
| [223](https://archive.org/details/index-librorum-prohibitorum-catholic/page/223/mode/1up) | 25693 | Fray-Eugène Morronval | Fray-Eugène Mortonval |
| [223](https://archive.org/details/index-librorum-prohibitorum-catholic/page/223/mode/1up) | 25703 | Gaspar Schmalz | Gaspar Motthaeus |
| [223](https://archive.org/details/index-librorum-prohibitorum-catholic/page/223/mode/1up) | 25689 | Mono Maurit | Maurizio Moro |
| [223](https://archive.org/details/index-librorum-prohibitorum-catholic/page/223/mode/1up) | 25698 | Mosxaim (a) Rosent | Robertus a Moshaim |
| [223](https://archive.org/details/index-librorum-prohibitorum-catholic/page/223/mode/1up) | 25690 | Robert Morton | Rodericus Morsius |
| [224](https://archive.org/details/index-librorum-prohibitorum-catholic/page/224/mode/1up) | 25718 | Abraham Muxsnolt | Abraham a Munsholt |
| [224](https://archive.org/details/index-librorum-prohibitorum-catholic/page/224/mode/1up) | 25716 | F. D. Muxier | F. D. Munier |
| [224](https://archive.org/details/index-librorum-prohibitorum-catholic/page/224/mode/1up) | 25717 | S. Muxx | S. Munk |
| [224](https://archive.org/details/index-librorum-prohibitorum-catholic/page/224/mode/1up) | 25713 | Virgil Mucerus | Vitus Mullerus |
| [225](https://archive.org/details/index-librorum-prohibitorum-catholic/page/225/mode/1up) | 25734 | Gracian Narra | Giacomo Natta |
| [225](https://archive.org/details/index-librorum-prohibitorum-catholic/page/225/mode/1up) | 25725 | Johannes Musculus | Johannes Muslerus |
| [225](https://archive.org/details/index-librorum-prohibitorum-catholic/page/225/mode/1up) | 25728 | Narr Mancanton | Marcantonio Nali |
| [226](https://archive.org/details/index-librorum-prohibitorum-catholic/page/226/mode/1up) | 25740 | Melchior Neoraxius | Melchior Neofanius |
| [226](https://archive.org/details/index-librorum-prohibitorum-catholic/page/226/mode/1up) | 25742 | Nesexus WinnukLM | Wilhelm Nesenus |
| [227](https://archive.org/details/index-librorum-prohibitorum-catholic/page/227/mode/1up) | 25756 | Adam Nieświecki | Adam Niesielski |
| [227](https://archive.org/details/index-librorum-prohibitorum-catholic/page/227/mode/1up) | 25751 | C. F. Nicop | C. F. Nicod |
| [227](https://archive.org/details/index-librorum-prohibitorum-catholic/page/227/mode/1up) | 25754 | Iohannes Nicolaus | Iohannes Georg Nicolai |
| [227](https://archive.org/details/index-librorum-prohibitorum-catholic/page/227/mode/1up) | 25753 | Iohannes Nicozar | Iohannes Nicolai |
| [228](https://archive.org/details/index-librorum-prohibitorum-catholic/page/228/mode/1up) | 25764 | Christianus Nolbius | Christianus Noldius |
| [228](https://archive.org/details/index-librorum-prohibitorum-catholic/page/228/mode/1up) | 25762 | Franciscus Nora | Francesco Noia |
| [228](https://archive.org/details/index-librorum-prohibitorum-catholic/page/228/mode/1up) | 25763 | Iosias Nolpen | Iosias Nolden |
| [230](https://archive.org/details/index-librorum-prohibitorum-catholic/page/230/mode/1up) | 25795 | Christiani Friderici Franckensteinii | Christian Friedrich Franckenstein |
| [231](https://archive.org/details/index-librorum-prohibitorum-catholic/page/231/mode/1up) | 25801 | Franz Ostertag | Franz Oberthür |
| [232](https://archive.org/details/index-librorum-prohibitorum-catholic/page/232/mode/1up) | 25810 | Onevsacn Ov | Ioannes Odenbach |
| [232](https://archive.org/details/index-librorum-prohibitorum-catholic/page/232/mode/1up) | 25807 | Ocuestus WozrGaxc | Wolfgang Ochesius |
| [233](https://archive.org/details/index-librorum-prohibitorum-catholic/page/233/mode/1up) | 25819 | Feliciano de Souza de Oliveira | Feliciano de Oliva |
| [233](https://archive.org/details/index-librorum-prohibitorum-catholic/page/233/mode/1up) | 25814 | Ocerius Danus | Ogerius Danus |
| [233](https://archive.org/details/index-librorum-prohibitorum-catholic/page/233/mode/1up) | 25815 | Paul Johann Ner | Paul Johann Nepomuk Oischinger |
| [233](https://archive.org/details/index-librorum-prohibitorum-catholic/page/233/mode/1up) | 25817 | Petrus Orrnms | Petrus Olerius |
| [235](https://archive.org/details/index-librorum-prohibitorum-catholic/page/235/mode/1up) | 25834 | Henricus Onaeus | Henricus Oraeus |
| [237](https://archive.org/details/index-librorum-prohibitorum-catholic/page/237/mode/1up) | 25844 | Ioas Orsara | Ioannes de Orbara |
| [238](https://archive.org/details/index-librorum-prohibitorum-catholic/page/238/mode/1up) | 25852 | Félix Onésime | Félix Orsières |
| [238](https://archive.org/details/index-librorum-prohibitorum-catholic/page/238/mode/1up) | 25851 | Gnaeus Ioannes | Ioannes Ornaeus |
| [239](https://archive.org/details/index-librorum-prohibitorum-catholic/page/239/mode/1up) | 25876 | Casimir Oupinus | Casimir Oudin |
| [239](https://archive.org/details/index-librorum-prohibitorum-catholic/page/239/mode/1up) | 25877 | Guilielmus Ourramus | Guilielmus Outramus |
| [239](https://archive.org/details/index-librorum-prohibitorum-catholic/page/239/mode/1up) | 25869 | Henri Oro | Henricus Otho |
| [239](https://archive.org/details/index-librorum-prohibitorum-catholic/page/239/mode/1up) | 25875 | Lenard Oupin | Ignace Oudin |
| [239](https://archive.org/details/index-librorum-prohibitorum-catholic/page/239/mode/1up) | 25870 | Johannes Baptista Orrius | Johannes Baptista Ottius |
| [239](https://archive.org/details/index-librorum-prohibitorum-catholic/page/239/mode/1up) | 25871 | Johannes Henricus Orrius | Johannes Heinrich Ott |
| [240](https://archive.org/details/index-librorum-prohibitorum-catholic/page/240/mode/1up) | 25882 | Hermann Pacifich | Hermannus Pacificus |
| [240](https://archive.org/details/index-librorum-prohibitorum-catholic/page/240/mode/1up) | 25884 | Macario de Papua | Macario Padua Melato |
| [240](https://archive.org/details/index-librorum-prohibitorum-catholic/page/240/mode/1up) | 25887 | Manco Pacani | Marco Pagani |
| [240](https://archive.org/details/index-librorum-prohibitorum-catholic/page/240/mode/1up) | 25886 | Mario Pagani | Mario Paganetti |
| [240](https://archive.org/details/index-librorum-prohibitorum-catholic/page/240/mode/1up) | 25885 | Pierro Pacanetti | Pietro Paganetti |
| [242](https://archive.org/details/index-librorum-prohibitorum-catholic/page/242/mode/1up) | 25909 | Georg Pareus | Friedrich Georg Pape |
| [243](https://archive.org/details/index-librorum-prohibitorum-catholic/page/243/mode/1up) | 25925 | Ioannes Baptista Pasovavius | Giovanni Battista Pasquali |
| [243](https://archive.org/details/index-librorum-prohibitorum-catholic/page/243/mode/1up) | 25926 | Giuseppe Pasovavi | Giuseppe Pasquali |
| [244](https://archive.org/details/index-librorum-prohibitorum-catholic/page/244/mode/1up) | 25935 | Pasrnaxa Axt. los | Antonio José Pastrana |
| [244](https://archive.org/details/index-librorum-prohibitorum-catholic/page/244/mode/1up) | 25938 | Franciscus Parnicius | Franciscus Patricius |
| [244](https://archive.org/details/index-librorum-prohibitorum-catholic/page/244/mode/1up) | 25940 | Pauur Grecor | Gregorius Pauli |
| [244](https://archive.org/details/index-librorum-prohibitorum-catholic/page/244/mode/1up) | 25936 | Ioannes Paraviensis | Ioannes Pataviensis |
| [244](https://archive.org/details/index-librorum-prohibitorum-catholic/page/244/mode/1up) | 25939 | Olivier Parru | Olivier Patru |
| [244](https://archive.org/details/index-librorum-prohibitorum-catholic/page/244/mode/1up) | 25937 | Paresuui Perr | Petrus Pateshul |
| [245](https://archive.org/details/index-librorum-prohibitorum-catholic/page/245/mode/1up) | 25951 | Angelo Perticari | Angelo Pelliccia |
| [245](https://archive.org/details/index-librorum-prohibitorum-catholic/page/245/mode/1up) | 27448 | Bernardinus Pignorius | Bernardus Penotus |
| [245](https://archive.org/details/index-librorum-prohibitorum-catholic/page/245/mode/1up) | 25946 | Nicolas Prévet | Nicolaus Peguleti |
| [245](https://archive.org/details/index-librorum-prohibitorum-catholic/page/245/mode/1up) | 25943 | Pera Payne | Petrus Payne |
| [245](https://archive.org/details/index-librorum-prohibitorum-catholic/page/245/mode/1up) | 25941 | Pauti Simon Suerinen | Simon Pauli |
| [245](https://archive.org/details/index-librorum-prohibitorum-catholic/page/245/mode/1up) | 25944 | Taom. Payserı | Thomas Paynell |
| [246](https://archive.org/details/index-librorum-prohibitorum-catholic/page/246/mode/1up) | 25968 | Perez Axt | Antonio Pérez |
| [246](https://archive.org/details/index-librorum-prohibitorum-catholic/page/246/mode/1up) | 25969 | Manuel Pérez de Guevara | Martín Pérez de Guevara |
| [247](https://archive.org/details/index-librorum-prohibitorum-catholic/page/247/mode/1up) | 25975 | Georgius Perutius | Georgius Perlitius |
| [247](https://archive.org/details/index-librorum-prohibitorum-catholic/page/247/mode/1up) | 25978 | Perrucius lusrix | Iustinus Pertuchius |
| [248](https://archive.org/details/index-librorum-prohibitorum-catholic/page/248/mode/1up) | 25985 | A. Piverar | A. Peyerat |
| [248](https://archive.org/details/index-librorum-prohibitorum-catholic/page/248/mode/1up) | 25987 | Abraham Pizzani | André Pezzani |
| [248](https://archive.org/details/index-librorum-prohibitorum-catholic/page/248/mode/1up) | 25988 | Antonio Pezzi Canto | Carlo Antonio Pezzi |
| [248](https://archive.org/details/index-librorum-prohibitorum-catholic/page/248/mode/1up) | 25981 | Hermann Petraeus | Henricus Petraeus |
| [249](https://archive.org/details/index-librorum-prohibitorum-catholic/page/249/mode/1up) | 26000 | Dirk Pruis | Dirk Philips |
| [249](https://archive.org/details/index-librorum-prohibitorum-catholic/page/249/mode/1up) | 25995 | PriacHenUS Ms | Moses Pflacher |
| [249](https://archive.org/details/index-librorum-prohibitorum-catholic/page/249/mode/1up) | 25999 | Paulus Philippi | Paulus Philipponi |
| [249](https://archive.org/details/index-librorum-prohibitorum-catholic/page/249/mode/1up) | 25991 | Iosephus Praw | Yso Pfaw |
| [250](https://archive.org/details/index-librorum-prohibitorum-catholic/page/250/mode/1up) | 26001 | Christian Philiremos | Christianus Philirenus |
| [250](https://archive.org/details/index-librorum-prohibitorum-catholic/page/250/mode/1up) | 26008 | Paul Constantin | Paulus Constantinus Phrygio |
| [251](https://archive.org/details/index-librorum-prohibitorum-catholic/page/251/mode/1up) | 26025 | Francisco de la Peña | Francisco de la Piedad |
| [252](https://archive.org/details/index-librorum-prohibitorum-catholic/page/252/mode/1up) | 26037 | Antonio Pirani | Carlantonio Pilati |
| [252](https://archive.org/details/index-librorum-prohibitorum-catholic/page/252/mode/1up) | 26030 | Pasquino Pignotti | Pasquino Pignoni |
| [253](https://archive.org/details/index-librorum-prohibitorum-catholic/page/253/mode/1up) | 26053 | Iohannes Perronius | Giovanni Battista Pittoni |
| [253](https://archive.org/details/index-librorum-prohibitorum-catholic/page/253/mode/1up) | 26041 | Giuseppe Prora | Giuseppe Piola |
| [253](https://archive.org/details/index-librorum-prohibitorum-catholic/page/253/mode/1up) | 26051 | Iohannes Prsrorius | Iohannes Pistorius |
| [253](https://archive.org/details/index-librorum-prohibitorum-catholic/page/253/mode/1up) | 26046 | Lucius Piseus | Lucius Pisaeus |
| [253](https://archive.org/details/index-librorum-prohibitorum-catholic/page/253/mode/1up) | 26045 | Rocchus Priamus | Rocchus Pirrus |
| [254](https://archive.org/details/index-librorum-prohibitorum-catholic/page/254/mode/1up) | 26071 | Fascio di Poccio | Francesco di Poggio |
| [254](https://archive.org/details/index-librorum-prohibitorum-catholic/page/254/mode/1up) | 26074 | Ioannes Poixetus | Ioannes Poinetus |
| [254](https://archive.org/details/index-librorum-prohibitorum-catholic/page/254/mode/1up) | 26063 | Iohannes Nottingham | John Plough |
| [254](https://archive.org/details/index-librorum-prohibitorum-catholic/page/254/mode/1up) | 26073 | Visconte Poiaxa | Vincenzo Poiana |
| [255](https://archive.org/details/index-librorum-prohibitorum-catholic/page/255/mode/1up) | 26080 | Antonio Porzio | Antonius Polus |
| [255](https://archive.org/details/index-librorum-prohibitorum-catholic/page/255/mode/1up) | 26094 | Connan Porta | Conradus Porta |
| [255](https://archive.org/details/index-librorum-prohibitorum-catholic/page/255/mode/1up) | 26083 | Franciscus Polyeranus | Franciscus Polygranus |
| [255](https://archive.org/details/index-librorum-prohibitorum-catholic/page/255/mode/1up) | 26092 | Joannes Powrisella | Joannes Pontisella |
| [255](https://archive.org/details/index-librorum-prohibitorum-catholic/page/255/mode/1up) | 26081 | Antonio Maria Porzio | Matthaeus Polus |
| [255](https://archive.org/details/index-librorum-prohibitorum-catholic/page/255/mode/1up) | 26082 | Valentino Polidoro | Valerius Polydorus |
| [255](https://archive.org/details/index-librorum-prohibitorum-catholic/page/255/mode/1up) | 26093 | Vittore de Poroy | Vittore de Popoli |
| [256](https://archive.org/details/index-librorum-prohibitorum-catholic/page/256/mode/1up) | 26097 | Aemilius Portes | Aemilius Portus |
| [256](https://archive.org/details/index-librorum-prohibitorum-catholic/page/256/mode/1up) | 26100 | Porron d'Avillet et Travers | Pothouin d'Avillet |
| [257](https://archive.org/details/index-librorum-prohibitorum-catholic/page/257/mode/1up) | 26105 | Hieronymus de Prato | Hieronymus de Praga |
| [258](https://archive.org/details/index-librorum-prohibitorum-catholic/page/258/mode/1up) | 26115 | Jean-Baptiste de Pémontval | de Prémontval |
| [259](https://archive.org/details/index-librorum-prohibitorum-catholic/page/259/mode/1up) | 26131 | Giovanni Battista Pronti | Giovanni Battista Pritoni |
| [259](https://archive.org/details/index-librorum-prohibitorum-catholic/page/259/mode/1up) | 26129 | Wenceslaus Piusbachius | Wolfgang Prisbachius |
| [260](https://archive.org/details/index-librorum-prohibitorum-catholic/page/260/mode/1up) | 26145 | I. H. R. Proxuxzıa | J. H. R. Prompsault |
| [260](https://archive.org/details/index-librorum-prohibitorum-catholic/page/260/mode/1up) | 26152 | Luigi Prora | Luigi Prota |
| [261](https://archive.org/details/index-librorum-prohibitorum-catholic/page/261/mode/1up) | 26169 | Purci Lurer | Luigi Pulci |
| [262](https://archive.org/details/index-librorum-prohibitorum-catholic/page/262/mode/1up) | 26184 | Quisos Bauso | Bruno Quinos |
| [262](https://archive.org/details/index-librorum-prohibitorum-catholic/page/262/mode/1up) | 26171 | Nicolaus Quanus | Nicolaus Quadus |
| [263](https://archive.org/details/index-librorum-prohibitorum-catholic/page/263/mode/1up) | 26188 | Rasus Lun | Ludovicus Rabus |
| [263](https://archive.org/details/index-librorum-prohibitorum-catholic/page/263/mode/1up) | 26186 | Michael Rasarpeus | Michael Rabardeus |
| [263](https://archive.org/details/index-librorum-prohibitorum-catholic/page/263/mode/1up) | 26193 | Bapcur. RopuLeH | Rodulphus Radclif |
| [264](https://archive.org/details/index-librorum-prohibitorum-catholic/page/264/mode/1up) | 26200 | Antoine Racquet | Antonius Ragucius |
| [264](https://archive.org/details/index-librorum-prohibitorum-catholic/page/264/mode/1up) | 26205 | Antonius de Ragogolis | Antonius de Rampelogis |
| [264](https://archive.org/details/index-librorum-prohibitorum-catholic/page/264/mode/1up) | 26210 | Claudianus Rancoltus | Claudius Rangolius |
| [264](https://archive.org/details/index-librorum-prohibitorum-catholic/page/264/mode/1up) | 26204 | Emmanuel Ralpi | Emmanuel Ralph |
| [264](https://archive.org/details/index-librorum-prohibitorum-catholic/page/264/mode/1up) | 26207 | Ferdinando Razzaboni | Ferdinando Ranalli |
| [264](https://archive.org/details/index-librorum-prohibitorum-catholic/page/264/mode/1up) | 26206 | Giovanni Razzaboni | Giovanni Battista Rampoldi |
| [265](https://archive.org/details/index-librorum-prohibitorum-catholic/page/265/mode/1up) | 26219 | Georg Raud | Georg Raudt |
| [265](https://archive.org/details/index-librorum-prohibitorum-catholic/page/265/mode/1up) | 26220 | Jacobus Rauscher | Iacobus Rauppius |
| [266](https://archive.org/details/index-librorum-prohibitorum-catholic/page/266/mode/1up) | 26231 | Recexp Banrnor | Bartholomaeus Recend |
| [266](https://archive.org/details/index-librorum-prohibitorum-catholic/page/266/mode/1up) | 26223 | Neophytus Raxmundus | Neophytus Raymundus |
| [268](https://archive.org/details/index-librorum-prohibitorum-catholic/page/268/mode/1up) | 26263 | Alexandre Recius | Alexander Regius |
| [268](https://archive.org/details/index-librorum-prohibitorum-catholic/page/268/mode/1up) | 26258 | G. Recaldi | G. Regaldi |
| [268](https://archive.org/details/index-librorum-prohibitorum-catholic/page/268/mode/1up) | 26261 | M. de Schio | M. Reghellini |
| [269](https://archive.org/details/index-librorum-prohibitorum-catholic/page/269/mode/1up) | 26273 | Cassiopeus Remus | Cassiodorus Reinius |
| [269](https://archive.org/details/index-librorum-prohibitorum-catholic/page/269/mode/1up) | 26266 | Giovanni RecuLèas | Giovanni Regulèas |
| [269](https://archive.org/details/index-librorum-prohibitorum-catholic/page/269/mode/1up) | 26270 | Iacobus Reina | Iacobus Reihing |
| [269](https://archive.org/details/index-librorum-prohibitorum-catholic/page/269/mode/1up) | 26269 | Jeremias Reicheltus | Iulius Reicheltus |
| [271](https://archive.org/details/index-librorum-prohibitorum-catholic/page/271/mode/1up) | 26304 | Renarus eques Gallobelgicus | Renatus eques Gallobelgicus |
| [272](https://archive.org/details/index-librorum-prohibitorum-catholic/page/272/mode/1up) | 26309 | RexouLr mr | M. Renoult |
| [272](https://archive.org/details/index-librorum-prohibitorum-catholic/page/272/mode/1up) | 26306 | Michael Renwerus | Michael Rennerus |
| [272](https://archive.org/details/index-librorum-prohibitorum-catholic/page/272/mode/1up) | 26308 | Michael Rensiger | Michael Rennigerus |
| [274](https://archive.org/details/index-librorum-prohibitorum-catholic/page/274/mode/1up) | 26335 | Amen Revpevivs | Ambrosius Reudenius |
| [274](https://archive.org/details/index-librorum-prohibitorum-catholic/page/274/mode/1up) | 26334 | Axt RevcuLines | Antonius Reuchlinus |
| [274](https://archive.org/details/index-librorum-prohibitorum-catholic/page/274/mode/1up) | 26336 | Erasmus Reusner | Elias Reusner |
| [274](https://archive.org/details/index-librorum-prohibitorum-catholic/page/274/mode/1up) | 26339 | Qurrix Reurerus | Quirinus Reuterus |
| [275](https://archive.org/details/index-librorum-prohibitorum-catholic/page/275/mode/1up) | 26354 | Henricus Raurus | Henricus Rhotus |
| [275](https://archive.org/details/index-librorum-prohibitorum-catholic/page/275/mode/1up) | 26350 | Ioannes Rao | Ioannes Rho |
| [275](https://archive.org/details/index-librorum-prohibitorum-catholic/page/275/mode/1up) | 26355 | Ioannes Rimirrus | Ioannes Ribittus |
| [275](https://archive.org/details/index-librorum-prohibitorum-catholic/page/275/mode/1up) | 26353 | Lucius Paulus Roscius | Lucius Paulus Rhosellus |
| [275](https://archive.org/details/index-librorum-prohibitorum-catholic/page/275/mode/1up) | 26341 | Tristram Revert | Tristram Revell |
| [276](https://archive.org/details/index-librorum-prohibitorum-catholic/page/276/mode/1up) | 26361 | Antelmo Ricuenanp | Antelmo Richerand |
| [276](https://archive.org/details/index-librorum-prohibitorum-catholic/page/276/mode/1up) | 26366 | Cristoforo Riccati | Christoph Philipp Richter |
| [276](https://archive.org/details/index-librorum-prohibitorum-catholic/page/276/mode/1up) | 26359 | Ioannes Bartholomaeus Riccioli | Giovanni Battista Riccioli |
| [276](https://archive.org/details/index-librorum-prohibitorum-catholic/page/276/mode/1up) | 26367 | Gregorius Ricnrencs | Gregorius Richter |
| [277](https://archive.org/details/index-librorum-prohibitorum-catholic/page/277/mode/1up) | 26381 | Johannes Rimentus | Johannes Rihelius |
| [277](https://archive.org/details/index-librorum-prohibitorum-catholic/page/277/mode/1up) | 26383 | Rınch Melcmor | Melchior Rinch |
| [277](https://archive.org/details/index-librorum-prohibitorum-catholic/page/277/mode/1up) | 26382 | Rinaw Pera | Petrus Rinaw |
| [278](https://archive.org/details/index-librorum-prohibitorum-catholic/page/278/mode/1up) | 26384 | Fulgentius Russnocius | Fulgentius Risbrochius |
| [279](https://archive.org/details/index-librorum-prohibitorum-catholic/page/279/mode/1up) | 26407 | Roserrus Anglus | Robertus Anglus |
| [279](https://archive.org/details/index-librorum-prohibitorum-catholic/page/279/mode/1up) | 26393 | Ritterus Srepx | Stephanus Ritterus |
| [280](https://archive.org/details/index-librorum-prohibitorum-catholic/page/280/mode/1up) | 26414 | Roccus Axt | Antonius Roccus |
| [280](https://archive.org/details/index-librorum-prohibitorum-catholic/page/280/mode/1up) | 26413 | Paolo Rocco | Giovanni Paolo Rocchi |
| [280](https://archive.org/details/index-librorum-prohibitorum-catholic/page/280/mode/1up) | 26417 | Iohannes Rocquerfort | Iohannes de Rochefort |
| [281](https://archive.org/details/index-librorum-prohibitorum-catholic/page/281/mode/1up) | 26425 | Antonius Roras | Antonio Roias |
| [281](https://archive.org/details/index-librorum-prohibitorum-catholic/page/281/mode/1up) | 26422 | Ropvulpavs Gasp | Gaspar Rodulphus |
| [281](https://archive.org/details/index-librorum-prohibitorum-catholic/page/281/mode/1up) | 26420 | Ropincus Gut. Hassus | Guilielmus Rodingus |
| [281](https://archive.org/details/index-librorum-prohibitorum-catholic/page/281/mode/1up) | 26427 | Guilelmus Rorlicmius | Guilielmus Rolichius |
| [281](https://archive.org/details/index-librorum-prohibitorum-catholic/page/281/mode/1up) | 26426 | Ioannes Roregravius | Ioannes Rolegravius |
| [281](https://archive.org/details/index-librorum-prohibitorum-catholic/page/281/mode/1up) | 26433 | Perr. Romanus | Petrus Romanus |
| [282](https://archive.org/details/index-librorum-prohibitorum-catholic/page/282/mode/1up) | 26447 | Anna Roser | Anna Roselli |
| [282](https://archive.org/details/index-librorum-prohibitorum-catholic/page/282/mode/1up) | 26443 | Immanuel B. F. Y. Rosates | Immanuel Rosales |
| [282](https://archive.org/details/index-librorum-prohibitorum-catholic/page/282/mode/1up) | 26438 | Iohannes Herman | Iohannes Hermann Romswinckel |
| [284](https://archive.org/details/index-librorum-prohibitorum-catholic/page/284/mode/1up) | 26467 | Arminius Ruckaber | Aemilius Ruckgaber |
| [284](https://archive.org/details/index-librorum-prohibitorum-catholic/page/284/mode/1up) | 26471 | Ioannes Len | Ioannes Ludwig Ruelius |
| [284](https://archive.org/details/index-librorum-prohibitorum-catholic/page/284/mode/1up) | 26470 | Kilian Reuter | Kilian Rudrauff |
| [284](https://archive.org/details/index-librorum-prohibitorum-catholic/page/284/mode/1up) | 26460 | Michel Rousse | Michel Roussel |
| [284](https://archive.org/details/index-librorum-prohibitorum-catholic/page/284/mode/1up) | 26469 | Nicolaus Ruminensis | Nicolaus Rudingerus |
| [284](https://archive.org/details/index-librorum-prohibitorum-catholic/page/284/mode/1up) | 26473 | Rulandus Rulandus | Rutger Rulandt |
| [285](https://archive.org/details/index-librorum-prohibitorum-catholic/page/285/mode/1up) | 26480 | Canto Rusconi | Carlo Rusconi |
| [285](https://archive.org/details/index-librorum-prohibitorum-catholic/page/285/mode/1up) | 26489 | Georgius Sapinus | Georgius Sabinus |
| [285](https://archive.org/details/index-librorum-prohibitorum-catholic/page/285/mode/1up) | 26475 | Iacobus Runerus | Iacobus Rungius |
| [285](https://archive.org/details/index-librorum-prohibitorum-catholic/page/285/mode/1up) | 26476 | Justus Rurtrus | Iustus Rupeius |
| [285](https://archive.org/details/index-librorum-prohibitorum-catholic/page/285/mode/1up) | 26485 | Joannes Rycges | Joannes Ryckes |
| [285](https://archive.org/details/index-librorum-prohibitorum-catholic/page/285/mode/1up) | 26484 | Rusticus Pur | Philippus Rusticus |
| [285](https://archive.org/details/index-librorum-prohibitorum-catholic/page/285/mode/1up) | 26486 | Valerius Anselmus Ryp | Valerius Anselmus Ryd |
| [285](https://archive.org/details/index-librorum-prohibitorum-catholic/page/285/mode/1up) | 26481 | Vorraane Russ | Wolfgang Rüss |
| [286](https://archive.org/details/index-librorum-prohibitorum-catholic/page/286/mode/1up) | 26506 | Thomas Samuy | Thomas Sailly |
| [287](https://archive.org/details/index-librorum-prohibitorum-catholic/page/287/mode/1up) | 26509 | Francisco de Sarazán | Francisco de Salazar |
| [287](https://archive.org/details/index-librorum-prohibitorum-catholic/page/287/mode/1up) | 26515 | Grus Saliceti | Giuseppe Saliceti |
| [287](https://archive.org/details/index-librorum-prohibitorum-catholic/page/287/mode/1up) | 26512 | Guilielmus Sarpenus | Guilielmus Saldenus |
| [287](https://archive.org/details/index-librorum-prohibitorum-catholic/page/287/mode/1up) | 26510 | Martin Salsaca | Martin Salbach |
| [288](https://archive.org/details/index-librorum-prohibitorum-catholic/page/288/mode/1up) | 27467 | Johannes Sanc(t)orius | Johannes Donatus Sanctorus |
| [288](https://archive.org/details/index-librorum-prohibitorum-catholic/page/288/mode/1up) | 26530 | Antonio Pérez Sánchez | Pedro Sánchez Arroyo |
| [288](https://archive.org/details/index-librorum-prohibitorum-catholic/page/288/mode/1up) | 26532 | Ros. Saxpenson | Robert Sanderson |
| [288](https://archive.org/details/index-librorum-prohibitorum-catholic/page/288/mode/1up) | 26531 | Wilhelm Saxpe | Wilhelm Sandaeus |
| [289](https://archive.org/details/index-librorum-prohibitorum-catholic/page/289/mode/1up) | 26545 | Iohannes Sapmus | Iohannes Sapidus |
| [289](https://archive.org/details/index-librorum-prohibitorum-catholic/page/289/mode/1up) | 26541 | L. de Sanris | L. de Santis |
| [290](https://archive.org/details/index-librorum-prohibitorum-catholic/page/290/mode/1up) | 26556 | Sanroni A | A. Sartori |
| [290](https://archive.org/details/index-librorum-prohibitorum-catholic/page/290/mode/1up) | 26558 | Bartholomaeus Santorius | Balthasar Sartorius |
| [290](https://archive.org/details/index-librorum-prohibitorum-catholic/page/290/mode/1up) | 26557 | Iohannes Uten | Guilielmus Sartorius |
| [292](https://archive.org/details/index-librorum-prohibitorum-catholic/page/292/mode/1up) | 26559 | Johann Salmuth | Johann Saubert |
| [293](https://archive.org/details/index-librorum-prohibitorum-catholic/page/293/mode/1up) | 26564 | Iacobus Scalar | Iacobus Scala |
| [294](https://archive.org/details/index-librorum-prohibitorum-catholic/page/294/mode/1up) | 26577 | Elias Schepits | Elias Schedius |
| [294](https://archive.org/details/index-librorum-prohibitorum-catholic/page/294/mode/1up) | 26581 | Iohannes Sc(h)enck | Iohannes Adam Scherzer |
| [294](https://archive.org/details/index-librorum-prohibitorum-catholic/page/294/mode/1up) | 26576 | Iohannes Schecustus | Iohannes Schechsius |
| [294](https://archive.org/details/index-librorum-prohibitorum-catholic/page/294/mode/1up) | 26583 | Nicolaus Schnev(e)sius | Nicolaus Scheubelius |
| [295](https://archive.org/details/index-librorum-prohibitorum-catholic/page/295/mode/1up) | 26600 | Johannes Schorlius | Johannes Schollius |
| [297](https://archive.org/details/index-librorum-prohibitorum-catholic/page/297/mode/1up) | 26621 | Mica Schultheis | Michael Schultheis |
| [298](https://archive.org/details/index-librorum-prohibitorum-catholic/page/298/mode/1up) | 26631 | Carlo Francesco Scavini | Carl Franz Schwind |
| [298](https://archive.org/details/index-librorum-prohibitorum-catholic/page/298/mode/1up) | 26634 | Gasp. Sciopprus | Caspar Scioppius |
| [298](https://archive.org/details/index-librorum-prohibitorum-catholic/page/298/mode/1up) | 26635 | Giovanni Scriorro-Pinror | Giovanni Sciotto-Pintor |
| [299](https://archive.org/details/index-librorum-prohibitorum-catholic/page/299/mode/1up) | 26642 | Antonius Albertus Scortellius | Antonius Albertus Scottellius |
| [299](https://archive.org/details/index-librorum-prohibitorum-catholic/page/299/mode/1up) | 26640 | Henricus Scoranus | Henricus Scotanus |
| [299](https://archive.org/details/index-librorum-prohibitorum-catholic/page/299/mode/1up) | 26643 | Henricus Scorus | Henricus Scotus |
| [299](https://archive.org/details/index-librorum-prohibitorum-catholic/page/299/mode/1up) | 26644 | Scorus Iur. Clem | Iulius Clemens Scotus |
| [299](https://archive.org/details/index-librorum-prohibitorum-catholic/page/299/mode/1up) | 26648 | Micael Scrinius | Michael Scrinius |
| [300](https://archive.org/details/index-librorum-prohibitorum-catholic/page/300/mode/1up) | 26653 | Gregorius de Sesena | Gregorius de Sebenico |
| [300](https://archive.org/details/index-librorum-prohibitorum-catholic/page/300/mode/1up) | 26668 | Johannes Heinrich Servus | Johannes Heinrich Seipius |
| [300](https://archive.org/details/index-librorum-prohibitorum-catholic/page/300/mode/1up) | 26655 | L. Q. Secranus | L. Q. Sectanus |
| [300](https://archive.org/details/index-librorum-prohibitorum-catholic/page/300/mode/1up) | 26654 | Petrus de Sevilla | Petrus Sebivilla |
| [301](https://archive.org/details/index-librorum-prohibitorum-catholic/page/301/mode/1up) | 26677 | Henn. Senensis | Henricus Senensis |
| [302](https://archive.org/details/index-librorum-prohibitorum-catholic/page/302/mode/1up) | 26696 | Theodor Sibert | Adam Theodor Siber |
| [302](https://archive.org/details/index-librorum-prohibitorum-catholic/page/302/mode/1up) | 26688 | Alexander Scotus | Alexander Seton |
| [302](https://archive.org/details/index-librorum-prohibitorum-catholic/page/302/mode/1up) | 26682 | Hieronymus Serna | Hieronymus Serra |
| [302](https://archive.org/details/index-librorum-prohibitorum-catholic/page/302/mode/1up) | 26697 | Lorenzo Sipione | Luigi Sidereo |
| [302](https://archive.org/details/index-librorum-prohibitorum-catholic/page/302/mode/1up) | 26698 | Simon Siperus | Simon Siderus |
| [303](https://archive.org/details/index-librorum-prohibitorum-catholic/page/303/mode/1up) | 26704 | Ave Maria Christ, et peuple | Auguste Siguier |
| [303](https://archive.org/details/index-librorum-prohibitorum-catholic/page/303/mode/1up) | 26706 | Benedictus Siresius | Benedictus Erasmus Silesius |
| [303](https://archive.org/details/index-librorum-prohibitorum-catholic/page/303/mode/1up) | 26717 | Lun. Simonzini | Ludovicus Simonzin |
| [303](https://archive.org/details/index-librorum-prohibitorum-catholic/page/303/mode/1up) | 26707 | Sig. Sirhon | de Silhon |
| [304](https://archive.org/details/index-librorum-prohibitorum-catholic/page/304/mode/1up) | 26723 | Michael Sirnicrus | Michael Siricius |
| [304](https://archive.org/details/index-librorum-prohibitorum-catholic/page/304/mode/1up) | 26728 | Sixtinus Recnarus | Regnerus Sixtinus |
| [304](https://archive.org/details/index-librorum-prohibitorum-catholic/page/304/mode/1up) | 26730 | Severinus Waltherus | Severinus Waltherus Slüterus |
| [305](https://archive.org/details/index-librorum-prohibitorum-catholic/page/305/mode/1up) | 26735 | Rudolph Que | Rudolph Snellius |
| [306](https://archive.org/details/index-librorum-prohibitorum-catholic/page/306/mode/1up) | 26751 | Acario de Somma | Agazio di Somma |
| [306](https://archive.org/details/index-librorum-prohibitorum-catholic/page/306/mode/1up) | 26749 | Zephirin de Soweine | Zephirin de Someire |
| [307](https://archive.org/details/index-librorum-prohibitorum-catholic/page/307/mode/1up) | 26757 | Franciscus Soxnius | Franciscus Sonnius |
| [307](https://archive.org/details/index-librorum-prohibitorum-catholic/page/307/mode/1up) | 26756 | Johann Michael Soxwer | Johann Michael Sonner |
| [308](https://archive.org/details/index-librorum-prohibitorum-catholic/page/308/mode/1up) | 26760 | Joannes Sorer | Joannes Soter |
| [310](https://archive.org/details/index-librorum-prohibitorum-catholic/page/310/mode/1up) | 26797 | Franciscus Sraxcarus | Franciscus Stancarus |
| [310](https://archive.org/details/index-librorum-prohibitorum-catholic/page/310/mode/1up) | 26803 | Franciscus Stramus | Franciscus Statius |
| [310](https://archive.org/details/index-librorum-prohibitorum-catholic/page/310/mode/1up) | 26791 | Henri Spoon | Henricus Spoor |
| [310](https://archive.org/details/index-librorum-prohibitorum-catholic/page/310/mode/1up) | 26790 | Jacques Spox | Jacques Spon |
| [310](https://archive.org/details/index-librorum-prohibitorum-catholic/page/310/mode/1up) | 26804 | Martin Stratius | Martin Statius |
| [310](https://archive.org/details/index-librorum-prohibitorum-catholic/page/310/mode/1up) | 26805 | Perrus Straton | Petrus Statorius |
| [311](https://archive.org/details/index-librorum-prohibitorum-catholic/page/311/mode/1up) | 26808 | Ioachimus Sraupius | Ioachimus Staubius |
| [311](https://archive.org/details/index-librorum-prohibitorum-catholic/page/311/mode/1up) | 26809 | Ioannes Sraurrrius | Ioannes Staupitius |
| [311](https://archive.org/details/index-librorum-prohibitorum-catholic/page/311/mode/1up) | 26820 | Marx Stephan | Matthias Stephani |
| [313](https://archive.org/details/index-librorum-prohibitorum-catholic/page/313/mode/1up) | 26859 | Carolus Lun. Stromeyer | Carolus Ludovicus Stromeyer |
| [313](https://archive.org/details/index-librorum-prohibitorum-catholic/page/313/mode/1up) | 26858 | Tiro Strocchi | Tito Strocchi |
| [314](https://archive.org/details/index-librorum-prohibitorum-catholic/page/314/mode/1up) | 26863 | Bernardus Srusrockius | Bernardus Stubrockius |
| [314](https://archive.org/details/index-librorum-prohibitorum-catholic/page/314/mode/1up) | 26871 | Christoph Spymmeli | Christophorus Stymmelius |
| [314](https://archive.org/details/index-librorum-prohibitorum-catholic/page/314/mode/1up) | 26872 | Franciscus Srypmannus | Franciscus Stypmannus |
| [314](https://archive.org/details/index-librorum-prohibitorum-catholic/page/314/mode/1up) | 26869 | Ioannes Perr | Ioannes Peter Stupanus |
| [314](https://archive.org/details/index-librorum-prohibitorum-catholic/page/314/mode/1up) | 26866 | Ioannes Sruccius | Ioannes Stuckius |
| [314](https://archive.org/details/index-librorum-prohibitorum-catholic/page/314/mode/1up) | 26865 | Ioannes Srvcgius Tigurinus | Ioannes Stuckius Tigurinus |
| [314](https://archive.org/details/index-librorum-prohibitorum-catholic/page/314/mode/1up) | 26861 | Leonard Srrupin | Leonard Strubin |
| [314](https://archive.org/details/index-librorum-prohibitorum-catholic/page/314/mode/1up) | 26867 | Ulric Gdes | Ulricus Studerius |
| [316](https://archive.org/details/index-librorum-prohibitorum-catholic/page/316/mode/1up) | 26894 | Iohannes Surel | Iohannes Sutel |
| [317](https://archive.org/details/index-librorum-prohibitorum-catholic/page/317/mode/1up) | 26912 | Johannes Tarrant | Johannes Taffin |
| [318](https://archive.org/details/index-librorum-prohibitorum-catholic/page/318/mode/1up) | 26927 | Pater Tessier | Philippus Teissier |
| [320](https://archive.org/details/index-librorum-prohibitorum-catholic/page/320/mode/1up) | 26940 | Bexen Thalmannus | Benedictus Thalmannus |
| [320](https://archive.org/details/index-librorum-prohibitorum-catholic/page/320/mode/1up) | 26947 | Emanuel da Fonseca | Emanuel Themudo da Fonseca |
| [320](https://archive.org/details/index-librorum-prohibitorum-catholic/page/320/mode/1up) | 26939 | L’abbé Tesrory | L'abbé Testory |
| [320](https://archive.org/details/index-librorum-prohibitorum-catholic/page/320/mode/1up) | 26942 | Thow Thanholtzen | Thomas Thanholtzener |
| [320](https://archive.org/details/index-librorum-prohibitorum-catholic/page/320/mode/1up) | 26948 | Virus Tusoroncs | Vitus Theodorus |
| [322](https://archive.org/details/index-librorum-prohibitorum-catholic/page/322/mode/1up) | 26958 | C. Tus | C. Thions |
| [322](https://archive.org/details/index-librorum-prohibitorum-catholic/page/322/mode/1up) | 26961 | David Tostatus | David Thoner |
| [322](https://archive.org/details/index-librorum-prohibitorum-catholic/page/322/mode/1up) | 26962 | I. C. Tuorey | I. C. Thorey |
| [323](https://archive.org/details/index-librorum-prohibitorum-catholic/page/323/mode/1up) | 26972 | Antiochus Tissertus | Antiochus Tibertus |
| [323](https://archive.org/details/index-librorum-prohibitorum-catholic/page/323/mode/1up) | 26968 | Dr. Taürmer | Dr. Thürmer |
| [323](https://archive.org/details/index-librorum-prohibitorum-catholic/page/323/mode/1up) | 26973 | Georg Tirenus | Georgius Tilenus |
| [323](https://archive.org/details/index-librorum-prohibitorum-catholic/page/323/mode/1up) | 26969 | Henri Tayco | Henricus Thylo |
| [323](https://archive.org/details/index-librorum-prohibitorum-catholic/page/323/mode/1up) | 26970 | M. Tuywolk | M. Thymoleon |
| [323](https://archive.org/details/index-librorum-prohibitorum-catholic/page/323/mode/1up) | 26975 | Martin Tinctorius | Matthias Tinctorius |
| [323](https://archive.org/details/index-librorum-prohibitorum-catholic/page/323/mode/1up) | 26980 | Ster. Torr | Stefano Tofi |
| [324](https://archive.org/details/index-librorum-prohibitorum-catholic/page/324/mode/1up) | 26994 | Giovanni Torri | Giovanni Torti |
| [324](https://archive.org/details/index-librorum-prohibitorum-catholic/page/324/mode/1up) | 26989 | Ioannes Toxiola | Ioannes Toniola |
| [324](https://archive.org/details/index-librorum-prohibitorum-catholic/page/324/mode/1up) | 26995 | Ioannes Sartorius | Ioannes Tosarrius |
| [324](https://archive.org/details/index-librorum-prohibitorum-catholic/page/324/mode/1up) | 26992 | Torxerrus Narat | Natalis Tornettus |
| [324](https://archive.org/details/index-librorum-prohibitorum-catholic/page/324/mode/1up) | 26991 | Sebastianus Tonellatius | Sebastianus Torellatius |
| [326](https://archive.org/details/index-librorum-prohibitorum-catholic/page/326/mode/1up) | 27019 | Hortensius Tancovillus | Hortensius Tranquillus |
| [327](https://archive.org/details/index-librorum-prohibitorum-catholic/page/327/mode/1up) | 27032 | Leopold Tresyca | Leopold Trebych |
| [328](https://archive.org/details/index-librorum-prohibitorum-catholic/page/328/mode/1up) | 27038 | Anam Trispec(h)ovius | Adam Tribbechovius |
| [328](https://archive.org/details/index-librorum-prohibitorum-catholic/page/328/mode/1up) | 27049 | Giovanni Tusa | Giovanni Tuba |
| [328](https://archive.org/details/index-librorum-prohibitorum-catholic/page/328/mode/1up) | 27051 | Laurentius Tupper | Laurentius Tuppius |
| [328](https://archive.org/details/index-librorum-prohibitorum-catholic/page/328/mode/1up) | 27050 | Lupus Tusero | Ludovicus Tubero |
| [328](https://archive.org/details/index-librorum-prohibitorum-catholic/page/328/mode/1up) | 27048 | Truserus Primus | Primus Truberus |
| [328](https://archive.org/details/index-librorum-prohibitorum-catholic/page/328/mode/1up) | 27046 | Troisi Tow | Tommaso Troisi |
| [329](https://archive.org/details/index-librorum-prohibitorum-catholic/page/329/mode/1up) | 27068 | Guilielmus Upalus | Guilielmus Udalus |
| [330](https://archive.org/details/index-librorum-prohibitorum-catholic/page/330/mode/1up) | 27072 | Iohannes Conradus Unmerts | Iohannes Conradus Ulmerus |
| [330](https://archive.org/details/index-librorum-prohibitorum-catholic/page/330/mode/1up) | 27074 | Iohannes ab Urmo | Iohannes ab Ulmo |
| [331](https://archive.org/details/index-librorum-prohibitorum-catholic/page/331/mode/1up) | 27084 | Antonius Unsava | Antonius Ursava |
| [332](https://archive.org/details/index-librorum-prohibitorum-catholic/page/332/mode/1up) | 27107 | Joannes Vaxius | Joannes Vannius |
| [332](https://archive.org/details/index-librorum-prohibitorum-catholic/page/332/mode/1up) | 27105 | Leonhard Vax-Ess | Leander van Ess |
| [332](https://archive.org/details/index-librorum-prohibitorum-catholic/page/332/mode/1up) | 27098 | Perrin Valesius | Petrus Valesius |
| [332](https://archive.org/details/index-librorum-prohibitorum-catholic/page/332/mode/1up) | 27102 | Perm. a Valle Clausa | Petrus a Valle Clausa |
| [332](https://archive.org/details/index-librorum-prohibitorum-catholic/page/332/mode/1up) | 27108 | Valentin Vaxius | Valentinus Vannius |
| [333](https://archive.org/details/index-librorum-prohibitorum-catholic/page/333/mode/1up) | 27116 | Abraham Vechners | Abraham Vechnerus |
| [333](https://archive.org/details/index-librorum-prohibitorum-catholic/page/333/mode/1up) | 27121 | Garofalo de Vei | Carolus Maria de Veil |
| [333](https://archive.org/details/index-librorum-prohibitorum-catholic/page/333/mode/1up) | 27124 | Ioannes Maria Vilmatius | Ioannes Maria Velmatius |
| [333](https://archive.org/details/index-librorum-prohibitorum-catholic/page/333/mode/1up) | 27118 | Marta da Veslia | Matteo da Veglia |
| [334](https://archive.org/details/index-librorum-prohibitorum-catholic/page/334/mode/1up) | 27135 | Franciscus Venne | Francesco Verde |
| [334](https://archive.org/details/index-librorum-prohibitorum-catholic/page/334/mode/1up) | 27126 | Iustus Versus Haganus | Iustus Velsius |
| [334](https://archive.org/details/index-librorum-prohibitorum-catholic/page/334/mode/1up) | 27133 | Luigi Verardi | Lisimaco Verati |
| [334](https://archive.org/details/index-librorum-prohibitorum-catholic/page/334/mode/1up) | 27134 | Reginald Verheyen | Renatus Verdaeus |
| [336](https://archive.org/details/index-librorum-prohibitorum-catholic/page/336/mode/1up) | 27165 | Marc Viper | Marc Vidal |
| [337](https://archive.org/details/index-librorum-prohibitorum-catholic/page/337/mode/1up) | 27181 | Giovanni Barrera de Viera | Giovanni Battista de Vilela |
| [337](https://archive.org/details/index-librorum-prohibitorum-catholic/page/337/mode/1up) | 27178 | Simon Viconius | Simon Vigorius |
| [338](https://archive.org/details/index-librorum-prohibitorum-catholic/page/338/mode/1up) | 27188 | Giovanni Mania Vincenti | Giovanni Maria Vincenti |
| [338](https://archive.org/details/index-librorum-prohibitorum-catholic/page/338/mode/1up) | 27185 | Lun. Hassus | Ludovicus Villebois |
| [338](https://archive.org/details/index-librorum-prohibitorum-catholic/page/338/mode/1up) | 27194 | Vixerius Orno | Otho Vinerius |
| [338](https://archive.org/details/index-librorum-prohibitorum-catholic/page/338/mode/1up) | 27196 | Petrus Vinetus | Petrus Viretus |
| [338](https://archive.org/details/index-librorum-prohibitorum-catholic/page/338/mode/1up) | 27193 | Perrinus de Viners | Petrus de Vineis |
| [338](https://archive.org/details/index-librorum-prohibitorum-catholic/page/338/mode/1up) | 27189 | Vincentius Ligerius | Vincentius Liberius |
| [339](https://archive.org/details/index-librorum-prohibitorum-catholic/page/339/mode/1up) | 27202 | Vincenzo de Vita | Vincenzo de Vit |
| [340](https://archive.org/details/index-librorum-prohibitorum-catholic/page/340/mode/1up) | 27220 | Andreas Vorstius | Andreas Volanus |
| [340](https://archive.org/details/index-librorum-prohibitorum-catholic/page/340/mode/1up) | 27218 | David Vorstius | David Voitus |
| [340](https://archive.org/details/index-librorum-prohibitorum-catholic/page/340/mode/1up) | 27216 | Maria Vogl | Matthaeus Vogel |
| [340](https://archive.org/details/index-librorum-prohibitorum-catholic/page/340/mode/1up) | 27224 | Volrapus comes Mansfelden | Volradus comes Mansfeldensis |
| [341](https://archive.org/details/index-librorum-prohibitorum-catholic/page/341/mode/1up) | 27231 | Joachim von Bomhower | Ioachimus Vomburg |
| [341](https://archive.org/details/index-librorum-prohibitorum-catholic/page/341/mode/1up) | 27233 | Paru de Vos | Philippus de Vos |
| [342](https://archive.org/details/index-librorum-prohibitorum-catholic/page/342/mode/1up) | 27239 | Angelo da Montepiloso | Angelus Vulpes |
| [342](https://archive.org/details/index-librorum-prohibitorum-catholic/page/342/mode/1up) | 27251 | Johannes Warchius | Johannes Georg Walch |
| [342](https://archive.org/details/index-librorum-prohibitorum-catholic/page/342/mode/1up) | 27249 | Ros. Waxgereldus | Robertus Wakefeldus |
| [342](https://archive.org/details/index-librorum-prohibitorum-catholic/page/342/mode/1up) | 27248 | Ioseph Wacker | Tobias Wagner |
| [343](https://archive.org/details/index-librorum-prohibitorum-catholic/page/343/mode/1up) | 27253 | Georg Warlherus | Georgius Waltherus |
| [343](https://archive.org/details/index-librorum-prohibitorum-catholic/page/343/mode/1up) | 27264 | Henricus Werrius | Henricus Welpius |
| [343](https://archive.org/details/index-librorum-prohibitorum-catholic/page/343/mode/1up) | 27252 | Jean Warloux | Jean Wallon |
| [343](https://archive.org/details/index-librorum-prohibitorum-catholic/page/343/mode/1up) | 27257 | Leonardus Wanmundus | Leonardus Warmundus |
| [343](https://archive.org/details/index-librorum-prohibitorum-catholic/page/343/mode/1up) | 27254 | Michael Warlherus | Michael Waltherus |
| [344](https://archive.org/details/index-librorum-prohibitorum-catholic/page/344/mode/1up) | 27276 | David Werenfels | David Wetterus |
| [344](https://archive.org/details/index-librorum-prohibitorum-catholic/page/344/mode/1up) | 27272 | Ioannes de Ursalia | Ioannes de Wesalia |
| [344](https://archive.org/details/index-librorum-prohibitorum-catholic/page/344/mode/1up) | 27266 | Marcus Fridericus Wexlerinus | Marcus Fridericus Wendelinus |
| [345](https://archive.org/details/index-librorum-prohibitorum-catholic/page/345/mode/1up) | 27289 | Guilelmus Wiperaus | Guilielmus Widephus |
| [345](https://archive.org/details/index-librorum-prohibitorum-catholic/page/345/mode/1up) | 27299 | Iacobus Winper | Iacobus Windet |
| [345](https://archive.org/details/index-librorum-prohibitorum-catholic/page/345/mode/1up) | 27295 | Johannes Wicprius | Johannes Ulrich Wildtius |
| [345](https://archive.org/details/index-librorum-prohibitorum-catholic/page/345/mode/1up) | 27291 | Johannes Wignars | Johannes Wierts |
| [345](https://archive.org/details/index-librorum-prohibitorum-catholic/page/345/mode/1up) | 27293 | Johannes Wicanpus | Johannes Wigandus |
| [345](https://archive.org/details/index-librorum-prohibitorum-catholic/page/345/mode/1up) | 27298 | Thomas Waizsoxus | Thomas Wilsonus |
| [345](https://archive.org/details/index-librorum-prohibitorum-catholic/page/345/mode/1up) | 27301 | Valentinus Wiwschemius | Valentinus Winschemius |
| [346](https://archive.org/details/index-librorum-prohibitorum-catholic/page/346/mode/1up) | 27315 | Ambrosius Weller | Ambrosius Wolfius |
| [346](https://archive.org/details/index-librorum-prohibitorum-catholic/page/346/mode/1up) | 27303 | Donatus Wisantus | Donatus Wisartus |
| [346](https://archive.org/details/index-librorum-prohibitorum-catholic/page/346/mode/1up) | 27311 | Franciscus Woxenius | Franciscus Wokenius |
| [346](https://archive.org/details/index-librorum-prohibitorum-catholic/page/346/mode/1up) | 27309 | Herman Wirsius | Herman Witsius |
| [346](https://archive.org/details/index-librorum-prohibitorum-catholic/page/346/mode/1up) | 27307 | Herman Wirerixpus | Hermannus Witekindus |
| [346](https://archive.org/details/index-librorum-prohibitorum-catholic/page/346/mode/1up) | 27308 | Ioannes Wirlisgits | Ioannes Witlingius |
| [346](https://archive.org/details/index-librorum-prohibitorum-catholic/page/346/mode/1up) | 27310 | Joannes Barr. van der Worssen | Joannes Baptista van der Woestyn |
| [346](https://archive.org/details/index-librorum-prohibitorum-catholic/page/346/mode/1up) | 27314 | Martin Weller | Martin Wolfius |
| [346](https://archive.org/details/index-librorum-prohibitorum-catholic/page/346/mode/1up) | 27302 | Virus Winsemius | Vitus Winsemius |
| [347](https://archive.org/details/index-librorum-prohibitorum-catholic/page/347/mode/1up) | 27319 | Christophorus Wolff | Christophorus Wollus |
| [347](https://archive.org/details/index-librorum-prohibitorum-catholic/page/347/mode/1up) | 27320 | Johann Caspar Worpuius | Johann Caspar Wolphius |
| [347](https://archive.org/details/index-librorum-prohibitorum-catholic/page/347/mode/1up) | 27316 | Johann Christoph Wörner | Johann Christoph Wolf |
| [347](https://archive.org/details/index-librorum-prohibitorum-catholic/page/347/mode/1up) | 27321 | Johann Wurzer | Johann Wurmser |
| [347](https://archive.org/details/index-librorum-prohibitorum-catholic/page/347/mode/1up) | 27317 | Michael Wernedus | Michael Wolfredus |
| [349](https://archive.org/details/index-librorum-prohibitorum-catholic/page/349/mode/1up) | 27332 | Benedetto Zaroso | Benedetto Zaioso |
| [349](https://archive.org/details/index-librorum-prohibitorum-catholic/page/349/mode/1up) | 27335 | Martín de Zárate | Martín de Zearrote |
| [349](https://archive.org/details/index-librorum-prohibitorum-catholic/page/349/mode/1up) | 27339 | Matthias of Kaysersberg | Matthias Zellius |
| [350](https://archive.org/details/index-librorum-prohibitorum-catholic/page/350/mode/1up) | 27353 | Axt Zosı | Antonio Zobi |
| [350](https://archive.org/details/index-librorum-prohibitorum-catholic/page/350/mode/1up) | 27352 | EpEnHanp Zirngiebel | Eberhard Zirngiebel |
| [350](https://archive.org/details/index-librorum-prohibitorum-catholic/page/350/mode/1up) | 27356 | Iosephus Zora | Giuseppe Zola |
| [350](https://archive.org/details/index-librorum-prohibitorum-catholic/page/350/mode/1up) | 27360 | Huloric. ZuiseLies, seu ZwisaLivs | Huldrych Zwingli |
| [350](https://archive.org/details/index-librorum-prohibitorum-catholic/page/350/mode/1up) | 27348 | Martin Zier | Matthaeus Zifer |
| [350](https://archive.org/details/index-librorum-prohibitorum-catholic/page/350/mode/1up) | 27355 | Perr. Zloixius seu Zorxits | Petrus Zornius |
| [350](https://archive.org/details/index-librorum-prohibitorum-catholic/page/350/mode/1up) | 27358 | Theodorus Zuingero | Theodorus Zwingerus |
| [351](https://archive.org/details/index-librorum-prohibitorum-catholic/page/351/mode/1up) | 27361 | Guglielmo Aunisio | Guglielmo Audisio |
| [352](https://archive.org/details/index-librorum-prohibitorum-catholic/page/352/mode/1up) | 27365 | José del Perozo | José del Perojo |
