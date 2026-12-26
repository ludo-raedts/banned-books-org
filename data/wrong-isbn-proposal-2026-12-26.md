# Wrong ISBNs: proposal (2026-12-26, nothing changed)

All 14,495 ISBNs in the catalogue were looked up at Open Library and compared with our title and
author. 13,193 were found; 1,302 are unknown there and could not be checked.

## Clearly wrong: 204 books (the ISBN belongs to an unrelated book)

Mismatch list reviewed by hand; translations and unclear cases left out. 196 of them got
their ISBN in May 2026.

- 92 of these show a blurb that mentions neither our author nor our title (a heuristic): clear it.
- 119 have a cover; 7 demonstrably come from the wrong ISBN. The other 112 must be looked at one by one.
- 5 have a publication year equal to the wrong edition's year: check.

Proposed: clear the ISBN (`isbn_status='no_match'` so enrichment does not refill it), clear the
wrong blurbs and covers, keep a backup.

## Needs review (not proposed for change yet)

| Group | Books |
|---|---|
| Same title, other author (includes harmless illustrators and pen names, but also biographies about the work) | 387 |
| ISBN of a summary, study guide or box set | 48 |
| Other volume of the series | 24 |

Not listed: 320 books with the same author and another title (mostly translations).
