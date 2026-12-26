# Quality sample: 100 random book pages (2026-12-26)

Draw: `order by md5(books.id::text || 'steekproef-2026-12-26') limit 100`, of 37,433 books (121 ban rows).
Checked by four subagents against sources; read-only, nothing changed. Findings per book:
`quality-sample-2026-12-26.json`. Only a few examples were re-checked by hand.

Counted below: only what the book page shows (`description_ban` renders only when human_curated,
`censorship_context` only when curated or source_verified).

| Worst finding per book | Books |
|---|---|
| Serious demonstrable error | 20 |
| Serious claim the source does not support (no such error) | 12 |
| Minor errors or unsupported claims only | 31 |
| No error or unsupported claim found | 37 |

A sample of 100 gives roughly 13-29% for the first row (95% interval).

| Error type (errors + unsupported) | Books | of which serious |
|---|---|---|
| Reason tags | 34 | 12 |
| Ban year (often a list or edition year) | 21 | 4 |
| Title, author, ISBN, not a book | 14 | 9 |
| Other ban data (status, scope, actor) | 11 | 8 |
| Publication year wrong | 11 | 4 |
| Book description wrong | 7 | 3 |

Missing: publication year on 45 books, book description on 68.
A book can appear in more than one row.

Limits: some sources could not be fetched (see `not_verifiable` per book). "No finding" means no
contradiction found; some records could only be checked against the local import file.
