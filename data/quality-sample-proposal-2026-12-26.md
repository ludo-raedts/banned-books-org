# Proposed corrections for books with a serious error (17 of 20 changed) (2026-12-26)

Dry run only; nothing applied. Script: `scripts/_fix_sample_errors_2026_12_26.ts --apply`.

| Book | Proposed change | Basis |
|---|---|---|
| Mingguan Pop (Features) | delete: a weekly, not a book | KDN list |
| Arena | delete: Emap magazine | KDN list publisher |
| Eadem publicata ann. 1756 | retitle to "Nova acta eruditorum Lipsiae (1756)" (real decree) | Index 1877 scan |
| Brave New World: A Graphic Novel | clear German blurb about the 1932 novel | record itself |
| October Revolution | clear blurb about an Arctic island | record itself |
| Lenz, un relato | clear motorcycle-racer blurb; year 1973; German | library records |
| Bleach, Vol. 9 | clear ISBN, work id, cover, blurb, year (all 3-in-1 omnibus) | Open Library; cover viewed |
| Xianggang wu de jiu | ISBN 9789628612291, year 2011, foreign work id removed; public library | Google Books; Wikipedia |
| Nothing But Your Skin | year 2008, French; remove inferred LGBTQ+ tag | 2008 confirmed by search; theme from agent check |
| Tafsir-e Soorabadi | author Abu Bakr Atiq Surabadi; status historical | ensani.ir |
| Cartas de Estalinegrado | author Anonymous (Sacramento wrote the preface) | library record |
| Избранные Хадисы | link existing authors Kandhlawi (#12123, #35070) | FSEM extract |
| Les loups entre eux (and 10 more) | author Charles Robert-Dumas | BnF, per agent |
| Tian'an Men … | public library, not government | Wikipedia table |
| Scythe (Windsor USD) | 2025, restricted, rescinded | KRCB |
| The Cape | moral/violence out, sexual (inferred) in | Missouri SB 775 |
| Islam: A Concept … | reason religious instead of political | court reporting |

Reviewed by the parallel session; its points are in. Cleared blurbs are marked `flagged`, so description
enrichment skips them (unless run with `--process-flagged`; a re-scoring run may reset the flag).

## Left open
- New Kid: 435 Central York rows are dated 2021, the freeze was adopted in November 2020. Decide for all rows at once.
- Marxism: Jacobsens lists 62-71 give 107 South African rows dated 1961 that cannot predate 1962. Whole series or none.
- Finland "II": the series title rests on sort order only, not proven; sister rows have the same problem.
- Selected Hadith (#16839, Kazakhstan) may be the same work as Избранные Хадисы.
- Hidden `description_ban` texts keep their old claims; they do not render.
- Bhasin status, The Cape permanent removal, the Hong Kong import's government scope (613 of 614 rows).

Toegepast op 2026-12-26 (met `fix-art14`-correctie voor Frankrijk: 137 rijen). Backups: `quality-sample-fix-backup-2026-12-26.json`, `fr-art14-backup-2026-12-26.json`.
