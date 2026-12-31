# Voorstel: auteursbrede verboden van Marx en Shakespeare (31 december 2026)

Niets gewijzigd. Aanbevolen: **A**.

## A. Per auteur één record "alle werken" (bestaande werkwijze van de site)

De site legt een verbod op een heel oeuvre vast als één record met `is_blanket_works`, niet per boek.
Zo staan er al 5 Duitse (o.a. Thomas en Heinrich Mann) en 37 Franse, waaronder Marx.
Die records tellen niet mee als boek in de ranglijsten.

| Nieuw record | Land | Jaar | Bron |
|---|---|---|---|
| Sämtliche Schriften (Karl Marx) | DE | 1938–1945 | naziliijst 31-12-1938, p. 93 (scan gelezen) |
| Sämtliche Schriften (John Reed) | DE | 1938–1945 | dezelfde lijst, p. 115 (scan gelezen) |
| All works (William Shakespeare) | CN | 1966–1976 | Folger Shakespeare Library, aflevering 51 |

Effect: 3 boekrecords en 3 verboden erbij; de auteurspagina meldt "Complete works banned".

Eén tekst moet dan mee: die melding zegt "no individual titles are catalogued for it"
(`src/app/authors/[slug]/page.tsx`). Naast 27 titels van Shakespeare leest dat als fout.
Dat is app-code en gaat pas live bij een release.

## B. Per boek een verbod (niet aanbevolen)

Dit zet verboden op uitgaven die toen niet bestonden (vertalingen, manga, latere bundels)
en verhoogt de landentellingen.

**Marx, zonder Duitsland (28 titels):** A Guerra Civil em França · A Luta de Classes em França ·
Acerca del colonialismo (1967) · As Filosofias da Natureza · Contribuição para a Crítica da Economia
Política · Das Kapital · Das Kapital; Kritik · El Capital I–III · El materialismo histórico ·
Escritos económicos · Escritos sobre literatura · Formaciones económicas precapitalistas (1969) ·
Formações Económicas · History of Theories of Surplus Value · Introducción a la crítica · La
acumulación originaria · La ideología alemana · La sagrada familia · Manifesto Komunis · Os
Manuscritos · Revolução e Contra-Revolução · Shihonron e no jo · Sobre a Emancipação da Mulher (1971) ·
Sobre arte y literatura · The Class Struggles in France · The Poverty of Philosophy · Theories of
Surplus Value (2020) · Trabalho Assalariado e Capital

**Shakespeare, zonder China (23 records):** As You Like It · Hamlet · King Henry IV Part II · King Lear ·
Macbeth · Manga Shakespeare: The Tempest (2007) · Much Ado About Nothing · Orthello · Richard II ·
Romeo and Juliet · Shakespeare Sonnets and Poems · Hamlet: The Manga Edition · Henry V · The Merchant of
Venice · The Sonnets · The Taming of the Shrew · Julius Caesar · King Lear · King Richard II ·
King Richard III · Romeo and Juliet · Hamlet · Three Tragedies

## Terzijde gezien

Onder Shakespeare staan dubbele records (Hamlet, King Lear, Romeo and Juliet, Richard II) en
"Orthello". Dat is een aparte opschoonklus.
