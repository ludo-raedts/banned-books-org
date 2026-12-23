# Index 1877 import: ban data that the page scan contradicts (2026-12-23)

**Applied to the database on 2026-12-23** (user approved). Backup of the old rows:
`data/index-1877-split-rows-backup-2026-12-23.json`. New records: book 40771 (Conring), authors
35350–35355. Rows after applying: 89 of 89 ban years/actions, 8 of 8 Clement XI bans, 9 of 9
titles, 7 of 7 moved books and 5 of 5 renames match the change list; integrity audit exit 0.
The "Now" columns below are the values before applying. Every "printed" value below was read on the scan of
archive.org item `index-librorum-prohibitorum-catholic` (printed page numbers, linked).
Change list: `data/index-1877-split-rows-2026-12-23.json`. Script (dry-run by default):
`scripts/archive/_fix_index_1877_split_rows_2026_12.ts`.

## What changed

111 existing books, plus 1 new record. 90 bans get a new year and/or action (89 from the tables
below plus the merged Guerrazzi ban), 8 bans lose a wrong year (Clement XI), 2 bans are deleted
(1 not in print, 1 duplicate), 1 ban moves to Hermann Conring, 9 books are retitled, 5 authors
renamed, 6 authors created (7 books moved to them), 4 authors left without books deleted, 1 book
deleted (duplicate).

## Ban years and actions

"Tridentine" = the entry has no decree; it is in the 1564 Index. Descriptions are rewritten to match.

### Rows shifted one entry, page 47 (11 books)

Stage rows 922–932 carried the author and title of the entry before.

| Book | Title | Now | Printed | Scan page |
|---|---|---|---|---|
| 28989 | Guide du magnétiseur ou procédés magnétiques d'après Mesmer,… | 1646 | 1851 | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 28990 | De religiosa s. Ignatii, sive s. Enneconis fundatoris societ… | 1874 | 1646 | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 28991 | Caius Ioan — All works | 1651 | 1564 (Tridentine) | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 28992 | De contrabannis clericorum in rebus extrahi prohibitis a reg… | 1564 | 1651 | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 28993 | Nicolaus de Calabria — All works | 1655 restricted | 1564 (Tridentine) banned | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 28994 | O valoroso Lucideno, e triumpho da liberdade, primeira Parte | 1605 | 1655 restricted | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 28995 | Trattato dell'origine delle eresie, e degli scismi, che sono… | 1840 | 1605 | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 28996 | Saggio di cosmogonia, e cosmologia, ovvero dell'origine ed o… | 1690 | 1840 | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 28997 | Del sacrosanto sacrificio della Messa per li sacerdoti novel… | 1603 | 1690 | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 28998 | Calendarium gregorianum perpetuum | 1722 | 1603 | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 28999 | Calendarium tirnaviense ad annum Iesu Christi 1721, primum p… | 1651 | 1722 | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |

### Rows shifted one entry, page 162 (6 books)

Stage rows 3138–3145 carried the author and title of the row after.

| Book | Title | Now | Printed | Scan page |
|---|---|---|---|---|
| 30478 | Istruzioni intorno la santa Sede, tradotte dal francese | 1827 restricted | 1765 banned | [162](https://archive.org/details/index-librorum-prohibitorum-catholic/page/162/mode/1up) |
| 30479 | Istruzioni secrete della compagnia di Gesù con aggiunte impo… | 1765 | 1836 | [162](https://archive.org/details/index-librorum-prohibitorum-catholic/page/162/mode/1up) |
| 30480 | All'Italia nelle tenebre l'aurora porta la luce | 1836 | 1817 | [162](https://archive.org/details/index-librorum-prohibitorum-catholic/page/162/mode/1up) |
| 30481 | Interpretatio operis inscripti: Exposition de la doctrine ch… | 1817 | 1761 | [162](https://archive.org/details/index-librorum-prohibitorum-catholic/page/162/mode/1up) |
| 30482 | Itinerario della corte di Roma, o teatro della Sede apostoli… | 1761 | 1647 | [162](https://archive.org/details/index-librorum-prohibitorum-catholic/page/162/mode/1up) |
| 30483 | De haeresiarchis aevi apostolici, et apostolico proximi, dis… | 1647 | 1714 | [162](https://archive.org/details/index-librorum-prohibitorum-catholic/page/162/mode/1up) |

Also on page [162](https://archive.org/details/index-librorum-prohibitorum-catholic/page/162/mode/1up): book 30484 has bans of 1714 and 1757. Only 1757 is printed; the 1714 ban is deleted.

### A neighbour's year, an imprint year or a year in the title (50 books)

| Book | Title | Now | Printed | Scan page |
|---|---|---|---|---|
| 6553 | Giordano Bruno — All works | 1608 | 1603 | [42](https://archive.org/details/index-librorum-prohibitorum-catholic/page/42/mode/1up) |
| 28365 | Sendschreiben an einen deutschen Bischof des Vaticanischen C… | 1870 | 1871 | [4](https://archive.org/details/index-librorum-prohibitorum-catholic/page/4/mode/1up) |
| 28368 | Decades duae continentes vitas theologorum exterorum princip… | 1725 | 1644 | [4](https://archive.org/details/index-librorum-prohibitorum-catholic/page/4/mode/1up) |
| 28426 | De utilitate, necessitate, et antiquitate scholarum admodum… | 1621 | 1619 | [8](https://archive.org/details/index-librorum-prohibitorum-catholic/page/8/mode/1up) |
| 28589 | Lettres, anecdotes, et mémoires historiques du nonce Viscont… | 1752 | 1746 | [20](https://archive.org/details/index-librorum-prohibitorum-catholic/page/20/mode/1up) |
| 28744 | Theodoreti episcopi Cypri dialogi tres, cum versione latina… | 1564 | 1603 | [30](https://archive.org/details/index-librorum-prohibitorum-catholic/page/30/mode/1up) |
| 28767 | Bibliothèque raisonnée des ouvrages des savans de l'Europe | 1757 | 1742 | [32](https://archive.org/details/index-librorum-prohibitorum-catholic/page/32/mode/1up) |
| 28796 | David Blondel — All works | 1751 | 1757 | [34](https://archive.org/details/index-librorum-prohibitorum-catholic/page/34/mode/1up) |
| 28847 | Essais sur la réforme catholique | 1856 | 1866 | [37](https://archive.org/details/index-librorum-prohibitorum-catholic/page/37/mode/1up) |
| 28932 | De silentio sacrae Scripturae, sive de iis, quae in verbo di… | 1756 | 1755 | [42](https://archive.org/details/index-librorum-prohibitorum-catholic/page/42/mode/1up) |
| 29040 | Inclinatione, e natura de’ sette pianeti, e de’ dodici segni… | 1680 | 1623 | [50](https://archive.org/details/index-librorum-prohibitorum-catholic/page/50/mode/1up) |
| 29057 | Notae in Wilhelmum Schickardum | 1739 | 1678 | [294](https://archive.org/details/index-librorum-prohibitorum-catholic/page/294/mode/1up) |
| 29450 | Ioannes Crispinus — All works | 1742 | 1564 (Tridentine) | [80](https://archive.org/details/index-librorum-prohibitorum-catholic/page/80/mode/1up) |
| 29455 | Traité du beau | 1742 restricted | 1742 banned | [81](https://archive.org/details/index-librorum-prohibitorum-catholic/page/81/mode/1up) |
| 29460 | Gaspar Cruciger — All works | 1684 | 1564 (Tridentine) | [81](https://archive.org/details/index-librorum-prohibitorum-catholic/page/81/mode/1up) |
| 29477 | Secunda pars diversorii, seu Compensorii juris feudalis | 1603 | 1605 | [82](https://archive.org/details/index-librorum-prohibitorum-catholic/page/82/mode/1up) |
| 29555 | Johannes Diaz — All works | 1624 | 1564 (Tridentine) | [89](https://archive.org/details/index-librorum-prohibitorum-catholic/page/89/mode/1up) |
| 29604 | Dissertatio de sanguine Domini nostri Iesu Christi ad epistu… | 1708 | 1703 | [93](https://archive.org/details/index-librorum-prohibitorum-catholic/page/93/mode/1up) |
| 29615 | Distinction abrégée des cinq propositions, qui regardent la… | 1824 | 1654 | [94](https://archive.org/details/index-librorum-prohibitorum-catholic/page/94/mode/1up) |
| 29897 | La résurrection dans le système de la régénération du monde.… | 1564 | 1876 | [117](https://archive.org/details/index-librorum-prohibitorum-catholic/page/117/mode/1up) |
| 29901 | Explication des maximes des saints sur la vie intérieure | 1655 restricted | 1699 banned | [117](https://archive.org/details/index-librorum-prohibitorum-catholic/page/117/mode/1up) |
| 29953 | Saggio sulla natura; Dante, il poeta del pensiero | 1866 | 1875 | [120](https://archive.org/details/index-librorum-prohibitorum-catholic/page/120/mode/1up) |
| 29987 | Priapea | 1714 | 1564 (Tridentine) | [123](https://archive.org/details/index-librorum-prohibitorum-catholic/page/123/mode/1up) |
| 30050 | Theorie der Seelsorger | 1693 | 1850 | [129](https://archive.org/details/index-librorum-prohibitorum-catholic/page/129/mode/1up) |
| 30198 | Due scritti: cioè I. Lettera al Giornalista romano, sopra il… | 1790 | 1791 | [139](https://archive.org/details/index-librorum-prohibitorum-catholic/page/139/mode/1up) |
| 30343 | Histoire abrégée de la paix de l'Église et du formulaire qu'… | 1668 | 1734 | [150](https://archive.org/details/index-librorum-prohibitorum-catholic/page/150/mode/1up) |
| 30639 | Souvenirs, impressions, pensées et paysages, pendant un voya… | 1833 | 1836 | [174](https://archive.org/details/index-librorum-prohibitorum-catholic/page/174/mode/1up) |
| 30791 | Johannes Leunclavius — All works | 1686 | 1564 (Tridentine) | [187](https://archive.org/details/index-librorum-prohibitorum-catholic/page/187/mode/1up) |
| 30804 | Nichts Mehreres von Ehedispensen, als was Religion, Recht, N… | 1788 | 1783 | [189](https://archive.org/details/index-librorum-prohibitorum-catholic/page/189/mode/1up) |
| 30852 | Loci multi integri sacrae doctrinae veteris et novi testamen… | 1739 | 1564 (Tridentine) | [194](https://archive.org/details/index-librorum-prohibitorum-catholic/page/194/mode/1up) |
| 30999 | Summus pontifex Innocentius X. de duplici instituto societat… | 1564 | 1674 | [205](https://archive.org/details/index-librorum-prohibitorum-catholic/page/205/mode/1up) |
| 31042 | Le pape et l'évangile, ou encore des adieux à Rome | 1845 restricted | 1845 banned | [208](https://archive.org/details/index-librorum-prohibitorum-catholic/page/208/mode/1up) |
| 31048 | Zweyter Theil, Erste Abtheilung: Vertheidigung der Christlic… | 1739 | 1792 | [208](https://archive.org/details/index-librorum-prohibitorum-catholic/page/208/mode/1up) |
| 31050 | Medica sacra, sive de morbis insignioribus qui in bibliis me… | 1700 | 1754 | [209](https://archive.org/details/index-librorum-prohibitorum-catholic/page/209/mode/1up) |
| 31052 | Georg Meckard — All works | 1863 | 1564 (Tridentine) | [209](https://archive.org/details/index-librorum-prohibitorum-catholic/page/209/mode/1up) |
| 31219 | La storia del papato | 1621 | 1818 | [222](https://archive.org/details/index-librorum-prohibitorum-catholic/page/222/mode/1up) |
| 31257 | Johannes Muslerus — All works | 1840 | 1564 (Tridentine) | [225](https://archive.org/details/index-librorum-prohibitorum-catholic/page/225/mode/1up) |
| 31655 | Modus solemnis, et authenticus ad inquirendum, et inveniendu… | 1654 | 1564 (Tridentine) | [258](https://archive.org/details/index-librorum-prohibitorum-catholic/page/258/mode/1up) |
| 31777 | Réflexions chrétiennes adressées à monseigneur l'Évêque de S… | 1694 | 1701 | [267](https://archive.org/details/index-librorum-prohibitorum-catholic/page/267/mode/1up) |
| 31903 | La ricomposizione delle due sovranità, orazione scritturale… | 1739 | 1850 | [276](https://archive.org/details/index-librorum-prohibitorum-catholic/page/276/mode/1up) |
| 32449 | Praelectiones, quas (ille) habuit in academia Ticinensi, ant… | 1792 | 1796 | [318](https://archive.org/details/index-librorum-prohibitorum-catholic/page/318/mode/1up) |
| 32450 | De verbo Dei scripto, ac tradito. Vol. tres | 1789 | 1796 | [318](https://archive.org/details/index-librorum-prohibitorum-catholic/page/318/mode/1up) |
| 32708 | Compendio de la defensa de la autoridad de los gobiernos con… | 1852 | 1853 | [337](https://archive.org/details/index-librorum-prohibitorum-catholic/page/337/mode/1up) |
| 32727 | Item. Editio novissima iuxta exemplar lugdunense correcta | 1712 | 1725 restricted | [338](https://archive.org/details/index-librorum-prohibitorum-catholic/page/338/mode/1up) |
| 32728 | Petrus Viretus — All works | 1833 | 1564 (Tridentine) | [338](https://archive.org/details/index-librorum-prohibitorum-catholic/page/338/mode/1up) |
| 32744 | Scuola catolica morale, in tre parti principali, e dialoghi… | 1564 | 1603 | [340](https://archive.org/details/index-librorum-prohibitorum-catholic/page/340/mode/1up) |
| 32770 | Zedelyke overweginge van het Decreet der Roomische Inquisiti… | 1704 | 1707 | [341](https://archive.org/details/index-librorum-prohibitorum-catholic/page/341/mode/1up) |
| 32779 | Stephan Wacker — All works | 1686 | 1564 (Tridentine) | [342](https://archive.org/details/index-librorum-prohibitorum-catholic/page/342/mode/1up) |
| 32841 | Exercitationum academicarum maxima ex parte historico et cri… | 1708 | 1703 | [346](https://archive.org/details/index-librorum-prohibitorum-catholic/page/346/mode/1up) |
| 32888 | Theologicarum praelectionum, quas olim habuit in seminario B… | 1785 | 1797 | [350](https://archive.org/details/index-librorum-prohibitorum-catholic/page/350/mode/1up) |

### A misread digit (19 books)

| Book | Title | Now | Printed | Scan page |
|---|---|---|---|---|
| 28779 | Origines, sive antiquitates ecclesiasticae | 1784 | 1734 | [33](https://archive.org/details/index-librorum-prohibitorum-catholic/page/33/mode/1up) |
| 29298 | Summae philosophicae pars prima, tribus tomis distincta, tot… | 1678 restricted | 1673 restricted | [70](https://archive.org/details/index-librorum-prohibitorum-catholic/page/70/mode/1up) |
| 29699 | Specchio spirituale del principio, e fine della vita umana | 1748 | 1718 | [101](https://archive.org/details/index-librorum-prohibitorum-catholic/page/101/mode/1up) |
| 29701 | Notae in Gennadii Massiliensis librum de ecclesiasticis dogm… | 1697 | 1627 | [101](https://archive.org/details/index-librorum-prohibitorum-catholic/page/101/mode/1up) |
| 29868 | Facetiae facetiarum, hoc est ioco-seriorum fasciculus novus… | 1664 | 1661 | [115](https://archive.org/details/index-librorum-prohibitorum-catholic/page/115/mode/1up) |
| 30987 | Praelectiones de locis theologicis Senis habitae | 1798 | 1793 | [204](https://archive.org/details/index-librorum-prohibitorum-catholic/page/204/mode/1up) |
| 31014 | Epistola ad Mathiam Hoeneg comitem lateranensem | 1624 | 1621 | [206](https://archive.org/details/index-librorum-prohibitorum-catholic/page/206/mode/1up) |
| 31130 | Assertum responsivum pro defensione castitatis coniugalis | 1708 restricted | 1703 restricted | [215](https://archive.org/details/index-librorum-prohibitorum-catholic/page/215/mode/1up) |
| 31167 | La monaca ammaestrata del diritto, che ha il principe sopra… | 1788 | 1783 | [219](https://archive.org/details/index-librorum-prohibitorum-catholic/page/219/mode/1up) |
| 31232 | Dissertationum ad historiam ecclesiasticam pertinentium vol.… | 1758 restricted | 1753 restricted | [223](https://archive.org/details/index-librorum-prohibitorum-catholic/page/223/mode/1up) |
| 31266 | Riflessioni sopra il libro intitolato: Della scienza chiamat… | 1713 | 1718 | [225](https://archive.org/details/index-librorum-prohibitorum-catholic/page/225/mode/1up) |
| 31602 | Poesie italiane tratte da una stampa a penna | 1849 | 1845 | [254](https://archive.org/details/index-librorum-prohibitorum-catholic/page/254/mode/1up) |
| 31883 | Ad Ioannem Baptistam Castaldum. Interrogationes apologeticae… | 1698 | 1693 | [275](https://archive.org/details/index-librorum-prohibitorum-catholic/page/275/mode/1up) |
| 31984 | Sullo spirito antipapale, che produsse la riforma, e sulla s… | 1838 | 1833 | [283](https://archive.org/details/index-librorum-prohibitorum-catholic/page/283/mode/1up) |
| 32057 | Mali della chiesa e rimedii. Analisi e proposte | 1564 | 1864 | [288](https://archive.org/details/index-librorum-prohibitorum-catholic/page/288/mode/1up) |
| 32109 | De diis germanis, sive de veteri germanorum, gallorum, brita… | 1634 | 1654 | [294](https://archive.org/details/index-librorum-prohibitorum-catholic/page/294/mode/1up) |
| 32375 | Storia universale dal principio del mondo sino al presente,… | 1787 | 1737 | [313](https://archive.org/details/index-librorum-prohibitorum-catholic/page/313/mode/1up) |
| 32415 | Historia della città, e regno di Napoli | 1698 restricted | 1693 restricted | [315](https://archive.org/details/index-librorum-prohibitorum-catholic/page/315/mode/1up) |
| 32627 | Vade mecum piorum christianorum, sive varia pietatis exercit… | 1787 | 1737 | [331](https://archive.org/details/index-librorum-prohibitorum-catholic/page/331/mode/1up) |

### The record belongs to another entry, or lost "Donec corrig." (3 books)

| Book | Title | Now | Printed | Scan page |
|---|---|---|---|---|
| 29516 | Essai sur la validité des ordinations des Anglais, avec les… | 1722 | 1728 | [86](https://archive.org/details/index-librorum-prohibitorum-catholic/page/86/mode/1up) |
| 30219 | Reconteglebiera | 1787 | 1757 | [141](https://archive.org/details/index-librorum-prohibitorum-catholic/page/141/mode/1up) |
| 31943 | Tratado dividido en cuatro libros | 1700 | 1700 restricted | [280](https://archive.org/details/index-librorum-prohibitorum-catholic/page/280/mode/1up) |

### Appendix to the Index of Clement XI filed as Clement VIII, 1596 (8 books)

The entries print "App. Ind. Clem. XI". Books 28416, 29347, 29686, 29741, 30090, 30708, 31357, 32738: year cleared (the appendix entry prints no
year) and the description now names Clement XI.

## Guerrazzi, `L'assedio di Firenze` (books 33103 and 28550)

The 1877 Index prints a decree of 14 February **1837** for "Capitoli XXX" and files it under
"F. di Firenze". Book 28550 is that entry; book 33103 is the same work from the 1938 Index, which
reads 1887. 28550 is merged into 33103: one VA ban of 1837 with both sources, a slug alias for the
old URL, and the author "F. di Firenze" (23018) folded into Guerrazzi (24673).

## Hermann Conring under Alphonsus Conradus (book 29353)

Ban 50817 (decree of 10 May 1757) is Conring's "Et cetera eius opera" (page [74](https://archive.org/details/index-librorum-prohibitorum-catholic/page/74/mode/1up)). It moves
to a new record "Hermann Conring — All works". The slug `hermann-conring-all-works` is now an alias
of 29353 and is given to the new record.

## Titles

| Book | Now | Printed | Scan page |
|---|---|---|---|
| 29354 | De republica acroamata sex historico-politica | De imperii germanici republica acroamata sex historico-politica | [74](https://archive.org/details/index-librorum-prohibitorum-catholic/page/74/mode/1up) |
| 29516 | Essai sur la validité des ordinations des Anglais, avec les différentes réponses qui y ont été faites | Défense de la dissertation sur la validité des ordinations des Anglais, contre les différentes réponses qui y ont été faites | [86](https://archive.org/details/index-librorum-prohibitorum-catholic/page/86/mode/1up) |
| 30219 | Reconteglebiera | Seconda lettera a frate Zaccaria gesuita | [141](https://archive.org/details/index-librorum-prohibitorum-catholic/page/141/mode/1up) |
| 30427 | La vera teologia della storia ecclesiastica sociata, sive quaestiones iuris et facti theologicae | Vera idea della s. Sede | [157](https://archive.org/details/index-librorum-prohibitorum-catholic/page/157/mode/1up) |
| 30436 | Il primo di Tordinona. Poema eroicomico | L'incendio di Tordinona. Poema eroicomico | [157](https://archive.org/details/index-librorum-prohibitorum-catholic/page/157/mode/1up) |
| 31903 | La ricomposizione delle due sovranità, orazione scritturale all'assemblea romana | La ricuperazione delle due sovranità, orazione scritturale all'assemblea romana | [276](https://archive.org/details/index-librorum-prohibitorum-catholic/page/276/mode/1up) |

"All works" records retitled after their author: 30051, 30409, 30416.

## Authors

Renames:

| Author | Now | Printed | Scan page |
|---|---|---|---|
| 23460 | Cara Canor | Carolus Cala | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 23462 | Manuel Carano | Manuel Calado | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 23465 | Carlo Calpori | Carlo Caldori | [47](https://archive.org/details/index-librorum-prohibitorum-catholic/page/47/mode/1up) |
| 25063 | Conrad Klingius | Melchior Kling | [170](https://archive.org/details/index-librorum-prohibitorum-catholic/page/170/mode/1up) |
| 24877 | Caspar Huberinus; Balthasar Hubmaier | Caspar Huberinus |  |

`Conrad Klingius` was itself a rename applied on 2026-12-22 and is wrong: the book is Melchior
Kling's; Conrad Klingius is a separate entry (page 65). For 24877 the record joins two people;
Hubmaier already has his own record.

Books moved to another author:

| Books | Now | Printed | Scan page |
|---|---|---|---|
| 28976 | Nicola Burlamacchi | Gilbert Burnet | [45](https://archive.org/details/index-librorum-prohibitorum-catholic/page/45/mode/1up) |
| 30051 | Jos. Gehringer | Martin Geierus | [129](https://archive.org/details/index-librorum-prohibitorum-catholic/page/129/mode/1up) |
| 30415, 30416 | Aegidius Hunnius | Helfric Ulrich Hunnius | [155](https://archive.org/details/index-librorum-prohibitorum-catholic/page/155/mode/1up) |
| 32410 | Simon Sulzer | Sulpice | [314](https://archive.org/details/index-librorum-prohibitorum-catholic/page/314/mode/1up) |
| 32626 | Horatius Vaccherius | Étienne Vacherot | [331](https://archive.org/details/index-librorum-prohibitorum-catholic/page/331/mode/1up) |
| 32744 | Campegius Vitringa | Martín Alfonso de Vivaldo | [340](https://archive.org/details/index-librorum-prohibitorum-catholic/page/340/mode/1up) |

## Not changed by the script

### The printed book itself looks wrong

The import copies the print correctly; the print cannot be right. These need another edition.

| Book | Printed | Why it looks wrong | Scan page |
|---|---|---|---|
| 28438 Amaya | 1846 | seventeenth-century jurist; probably 1646 | [9](https://archive.org/details/index-librorum-prohibitorum-catholic/page/9/mode/1up) |
| 30582 Kiörning | 1850 | disputation under J. L. Mosheim (died 1755); probably 1750 | [169](https://archive.org/details/index-librorum-prohibitorum-catholic/page/169/mode/1up) |
| 32363 Stigliani, Rime | 1805 | published 1605 | [312](https://archive.org/details/index-librorum-prohibitorum-catholic/page/312/mode/1up) |
| 32513 Toland, Adeisidaemon | 1625 | published 1709; probably 1725 | [323](https://archive.org/details/index-librorum-prohibitorum-catholic/page/323/mode/1up) |
| 32876 Ziegler, De episcopis | 1787 | seventeenth-century author; possibly 1687 | [349](https://archive.org/details/index-librorum-prohibitorum-catholic/page/349/mode/1up) |

### Other duplicates seen

30342 and 30823 (Limiers, page [150](https://archive.org/details/index-librorum-prohibitorum-catholic/page/150/mode/1up)); 31723 duplicates 31722 (page [263](https://archive.org/details/index-librorum-prohibitorum-catholic/page/263/mode/1up));
32221 and 32222 are two volumes of Settembrini.

### Printed entries that have no record

Seen on the scan while checking other rows. A database search for each was **not** run.

- First class: Gernhard Bartholom. (page [130](https://archive.org/details/index-librorum-prohibitorum-catholic/page/130/mode/1up)), Suevius Sigismund. and Sulzer Simon
  (page [314](https://archive.org/details/index-librorum-prohibitorum-catholic/page/314/mode/1up)), Hunnius Aegidius (page [155](https://archive.org/details/index-librorum-prohibitorum-catholic/page/155/mode/1up)).
- Single works: Union générale (Caillet, 1874); Calendrier des heures (1651); Cahagnet,
  Magnétisme and Le magnétiseur spiritualiste (1851); Istruzione generale sulle verità (1827,
  restricted); Bibliotheca patrum apostolicorum (1714); Cornelius Adamus, Exercitationes (1725);
  Vitae germanorum theologorum (1644); Addison (1729); Althusius, Dicaeologiae (1621); Beugnot
  (1837); Buul, Instruction pastorale (1844); Burnet, Histoire de la réformation (1699); Geier,
  De hebraeorum luctu (1693); Vacherot, Histoire de l'école d'Alexandrie (1850); Vivaldo,
  Candelabrum (1603); Vitringa, Typus and Essai (1725); Conring, De finibus and De pace civili
  (1682); Kling, Commentarii on the decretals; Alfieri, Panegirico and Del principe (1827);
  Addio al Papa; Rationes of Mechlin (1651); Roccaberti, Tomo primero and Tomo tercero (1700);
  Idea (vera) theologiae (Clement XI appendix); Guidone, Terza lettera (1757).
- Also: A.S.G. Dissertatio (1658), Baylone (1752), Bourelly (1868), Carboni (1680), Carré de
  Montgeron (1739), Cristiano occupato (1742), Crousers Lectiones (1656), Curti (1860),
  Dichiaratione (1624), Erotemata (1683), Ferchius (1655), Franco Fernandez Blas (1714), Mazure,
  Mazzius (1700), Malfi (1689), Mediatore (1863), Vives Commentarii, Virey (1833), Wagenseil (1686).

### Missed restrictions

The importer marked a ban "restricted" only for "Donec corr…" and "Donec expurg…". Entries with
"Donec emend.", "Nisi corrig.", "Nisi fuerit correct…", "Suspensus donec" or "Non permittitur,
nisi…" are recorded as plain bans. Not swept.

### Authors noted in passing

28953 should be Buhle, 28972 Burdach; also look at 32337 and the namesake records in 31164.

## How far this sweep goes

- Checked: the rows the parser visibly split badly; years with no day and month in front of them;
  and every year whose day and month is rare while the same date with one other digit is common.
- **Not caught:** a misread year on a date that no other entry shares, a misread day or month, and
  a wrong year where both readings are common dates. The second check found a wrong year in about
  half its hits, so some errors of these kinds probably remain.
- Titles and authors were not swept as such; the ones listed here turned up while checking years.
