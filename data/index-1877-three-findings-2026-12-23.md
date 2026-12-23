# Index 1877: three more errors in the import (2026-12-23)

**Applied 2026-12-23** (backup: `index-1877-three-findings-backup-2026-12-23.json`). Script: `scripts/archive/_fix_index_1877_three_findings_2026_12.ts` (dry-run by default).

## 1. #30290 *Assertio septem sacramentorum adversus Lutherum* — remove

[p. 146](https://archive.org/details/index-librorum-prohibitorum-catholic/page/146/mode/1up): "Henricus VIII. Anglus. 1. Cl. Ind. Trid. — *Permittitur tamen* Assertio septem sacramentorum adversus Lutherum. App. Ind. Trid."

We record it as banned since 1564; the Index says it is allowed. Its only ban is this one, so the book goes too (1 book, 1 ban, its source and reason link, its author link). The "All works" entry for Henry VIII stays. The old URL will return 404.

## 2. #29913 Ferus, commentaries and *Examen ordinandorum* — restricted

[p. 118](https://archive.org/details/index-librorum-prohibitorum-catholic/page/118/mode/1up): "Ferus Ioan. *Opera omnia. Donec corrig. App. Ind. Trid.* — *Excipiuntur tamen* Commentaria in s. Matthaeum: Commentaria in evangelium Iohannis; et in Iohannis epistolam primam, editionis Romae, et Examen ordinandorum, impressum post annum 1587."

New action `restricted`, new text: "All works of Johann Ferus are prohibited until corrected (Appendix to the Tridentine Index); the Index excepts these commentaries in the Rome edition and the Examen ordinandorum as printed after 1587. Still listed so in the 1877 edition of the Index Librorum Prohibitorum." The year stays 1564 (see below).

## 3. #28987 *Quaresimale* — other author

[p. 46](https://archive.org/details/index-librorum-prohibitorum-catholic/page/46/mode/1up): "Cadana Salvat. Dubbii scritturali. *Donec corrig. Decr. 8. Mart. 1662.* — Quaresimale. *Decr. 10. Iun. 1669.*"

New author record Salvatore Cadana (a Franciscan of Turin; library records list a *Quaresimale* by him, Venice 1644). The book moves from Damiano Caccini to him; slug `quaresimale-caccini` → `quaresimale-cadana`, old slug kept as alias. Caccini keeps 2 books.

## Seen along the way, not checked

The importer dates "App. Ind. Trid." entries 1564, like "Ind. Trid.". The appendix may be later: the Ferus entry above carries that mark and names an edition printed after 1587. 725 of the 6,802 parsed rows have the mark in their own text.
