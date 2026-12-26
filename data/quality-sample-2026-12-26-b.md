# Quality sample 2: 100 random book pages (2026-12-26, after the fixes)

Draw: `order by md5(books.id::text || 'steekproef-2026-12-26-b') limit 100`, of 37,382 books
(179 ban rows, no overlap with sample 1). Same method and counting rules as
`quality-sample-2026-12-26.md`; four new subagents, read-only. Findings: `quality-sample-2026-12-26-b.json`.

| Worst finding per book | Sample 1 | Sample 2 |
|---|---|---|
| Serious demonstrable error | 20 | 13 |
| Serious claim the source does not support (no such error) | 12 | 9 |
| Minor errors or unsupported claims only | 31 | 34 |
| No error or unsupported claim found | 37 | 44 |

| Books with an error type (all severities) | Sample 1 | Sample 2 |
|---|---|---|
| Title, author, ISBN, not a book | 14 | 29 |
| Reason tags | 34 | 20 |
| Ban year | 21 | 17 |
| Publication year wrong | 11 | 10 |
| Book description wrong | 7 | 8 |
| Other ban data | 11 | 6 |

Missing: publication year 45 → 50 books, book description 68 → 70.

Reading it: with 100 books per draw, 13% means roughly 7-21% and 20% roughly 13-29%, so the drop in
serious errors is not proof. The drop in reason-tag findings is large enough to be likely real.
Different agents judged the two draws, which adds noise (notably in the title/ISBN row).

Re-checked by hand: The Fixer (both PEN rows are Jennifer Lynn Barnes), the Index line naming Johann
Peter Miller, four wrong ISBNs (Open Library), Under the Banner of Heaven (2003), The Alchemist (no
ban or challenge in the cited article). Not re-checked: the rest, including the Bersih 4 court ruling.
