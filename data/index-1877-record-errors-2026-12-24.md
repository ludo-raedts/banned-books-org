# Index 1877: record errors found along the way (2026-12-24)

Review list for `scripts/archive/_fix_index_1877_record_errors_2026_12.ts`. **Applied on 2026-12-24** (backup: `data/index-1877-record-errors-backup-2026-12-24.json`). Result: books 37,455 → 37,458, bans 58,084 → 58,088, authors 22,661 → 22,663, VA bans 5,525 → 5,529. Page numbers are printed pages of the 1877 edition, read on the scan (the Hortensius and Wesselus second headings, pp. 326 and 344, rest on the first scan reading plus the OCR text).

## Dry-run counts

| Change | Rows |
| --- | --- |
| Bans redated | 5 |
| Source link swapped from Wikipedia to the 1877 Index | 2 |
| Authors inserted / renamed / deleted | 6 / 5 / 4 |
| Books inserted / updated / deleted as duplicate | 5 / 21 / 2 |
| `book_authors` inserted / re-pointed | 5 / 4 |
| Bans inserted (with source and reason link) | 6 |
| Slug aliases: books inserted / re-pointed | 10 / 1 |
| Slug aliases: authors inserted / re-pointed | 9 / 1 |

Totals would go from 37,455 to 37,458 books, 58,084 to 58,088 bans, 22,661 to 22,663 authors; VA bans 5,525 to 5,529.

## Wrong years

| Record | Stored | Proposed | Page prints |
| --- | --- | --- | --- |
| #32147 Schroteisen | 1596 | 1564 | "1. Cl. Ind. Trid." (p. 296) |
| #31229 Ioannes Mosellanus | 1564 | 1596 | "1. Cl. App." (p. 223); the line with "Ind. Trid." is Petrus Mosellanus |
| #6592 Hobbes, all works | 1649 | 1709 | "Et cetera eiusdem opera omnia. Decr. 4. Mart. 1709" (p. 152); Leviathan (1703) is already its own record |
| #6598 Hume, all works | 1761 | 1827 | "…et cetera eiusdem opera omnia. Decr. 10. Sept. 1827" (p. 155); 1761 was the Essais, already its own record |
| #31220 Mornay | 1621 | 1621 **and** 1596 | "Opera omnia. 1. Cl. App. Ind. Trid., et Decr. 16. Mart. 1621" (p. 222) |

Hobbes and Hume came from the Wikipedia list (1649 and 1761). The script replaces that source link with the 1877 Index, because Wikipedia does not support the new year.

## Combined or misread names

| Record | Now | Proposed | Page |
| --- | --- | --- | --- |
| #31255 | two Musaeus + two Musculus, 1596 | Raphael Musaeus, **1564**; new: Simon Musaeus, Andreas Musculus (Wolfgang already has #31258) | 225 |
| #31504 | two Peristerius | Hieronymus Peristerius; new: Wolfgang Peristerius | 246 |
| #30273 | Heiland; Heilbrunner | Valentin Heiland; new: Philipp Heilbrunner | 145 |
| #32651 | Hieronymus Venus; Matthaeus Venus | Matthaeus **Vehus**. The missing-authors run of this morning added Hieronymus Vehus, so that man is now in the database twice | 333 |
| #30034 | Ioannes Ganca(e)us | Johannes Garcaeus | 127 |
| #30499 | by Cornelius Jansen | by Humilis Romanus (new author) | 164 |
| #30502 | by Cornelius Jansen | by Philippus Jansenius (new author) | 164 |
| #6661 | author "Afred Loisy" | the existing author Alfred Loisy | — |
| #29392 | author "S. Abydenus Corallus (Ulrich Hutten)" | the existing author Ulrich von Hutten | 77, 156 |

## One person, two records

| Removed | Kept | Why |
| --- | --- | --- |
| #32551 Hortensius Tranquillus | #30656 Hortensius Landus | "Tranquillus Hortensius, qui et Hortensius Landus" (pp. 175, 326) |
| #28657 Basilius of Groningen (Wessel Gansfort) | #32806 Wessel Gansfort | "Basilius Groningen, qui et Wesselus Gansfortius" (pp. 24, 344) |

Both pairs carry the same single ban, which goes with the removed record. Old addresses forward.

## Not all works

#32573 (Patricius Tricassus): the page prints two titles, "Chiromantia" and "Expositio in Chiromantiam", App. Ind. Trid. (p. 328). The record becomes the first title; the second is added.

## Missing flag on older records

Fourteen older "All works" records lack `is_blanket_works`: #6525 Gioberti, #6529 Proudhon, #6548 Machiavelli, #6553 Bruno, #6589 Zola, #6592 Hobbes, #6598 Hume, #6636 Leti, #6638 Maeterlinck, #6644 France, #6661 Loisy, #6666 Sartre, #6671 Gide, #6678 Moravia.

**Effect to weigh:** their book pages then forward to the author page, like every other "All works" record. Some of those book pages have a description or cover, which is no longer shown (Hume's describes the *Dialogues*, not the whole oeuvre). Country counts do not change. To leave this out, empty `FLAG` in the script (Hobbes, Hume and Loisy are still fixed).

## Looked at and left alone

- #28723 Bernardi (1564): the page prints "1. Cl. Ind. Trid." and, on a second line, "— Idem 1. Cl. App." The stored year is the first listing.
- #32764 Vorstius (p. 341), #29894 Felde (p. 117), #29051 Raymond Caron (p. 50): the page prints a bare name with "App. Ind. Trid." or "Donec corrig.", without "1. Cl." and without a title. What exactly was listed cannot be read from it.

## After applying

Done: `refresh_all_materialized_views()`, `scripts/audit-integrity.ts` (exit 0, all invariants hold), 78 pages busted including the Cloudflare purge.
