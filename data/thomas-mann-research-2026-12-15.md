# Thomas Mann (1875-1955) — censorship research, 2026-12-15

Read-only research. Nothing in the repo or database was changed; this file is the only output.

Labels: **CONFIRMED** = primary source, or two independent reliable sources. **PROBABLE** = one reliable source. **UNVERIFIED** = lead only.
"Opened" says how far I actually read the source: **yes** (full text or the relevant page), **snippet** (only search-hit extracts from archive.org full-text search, a few lines either side of the hit), **no** (blocked or not reached).

## Headline findings

1. **Germany.** The existing "Magic Mountain, Germany 1933" row is wrong on year and on its text. What the sources support:
   - 1933: only two political texts (*Von deutscher Republik*, *Deutsche Ansprache*) were blacklisted and burned. That is a book burning, not a legal ban, and it does not concern the novel.
   - 1934: the Bavarian Political Police banned *Der Zauberberg* and *Königliche Hoheit* plus some speeches and essays (Barbian). This is a regional ban.
   - 4 Dec 1936: two days after the expatriation of 2 Dec 1936, the Reich Chamber of Literature had all his writings in the Reich seized through the Gestapa (Barbian).
   - 31 Dec 1938: the Reich list reads "Mann, Thomas: Sämtliche Schriften." This entry is in our own raw Berlin data (id 453, p. 91) but was **not imported**.
2. **France.** "Toutes ses œuvres" is the wording of the 3rd edition of the Liste Otto, dated 10 May 1943, not of the 1940 list. The 1940 list appears to name individual French titles instead.
3. **Norway.** The 1944 list names "Mann, Thomas" in Section I ("all books by the following authors"). We only imported the three books about him from Section II.
4. **Ireland.** *The Holy Sinner* is on Paul Blanshard's 1953 survey of the Irish banned list. No prohibition date found, so it is not importable yet.
5. **Everything else** (Spain, Portugal, Italy, USSR, Eastern bloc, US, Australia, NZ, Canada, South Africa, Japan, Greece, Turkey, China, Arab states, India): nothing citable found. See section (d) for how hard each was searched.

---

## (a) Verdict table

| # | Country | Scope | Nature | Start | End | Instrument / list and reference | Source | Opened | Confidence | What to store |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Germany | Two titles: *Von deutscher Republik* (1922), *Deutsche Ansprache. Ein Appell an die Vernunft* (1930) | Blacklisting and book burning (not a legal ban) | May 1933 | n/a | Student "Aktion wider den undeutschen Geist"; Wolfgang Herrmann's blacklist, section "Politik und Staatswissenschaften". USHMM: "In 1933 only his political writings were blacklisted and burned" and names these two titles. | USHMM https://encyclopedia.ushmm.org/content/en/article/thomas-mann ; de.wikipedia transcription of the Herrmann lists (pointer only) https://de.wikipedia.org/wiki/Liste_der_1933_verbrannten_Bücher ; berlin.de Herrmann page | USHMM yes; Wikipedia yes (pointer); berlin.de no (HTTP 403) | PROBABLE | Do not store as a ban. Use in author text as "book burning". |
| 2 | Germany (Bavaria) | *Der Zauberberg*, *Königliche Hoheit*, "eine Reihe seiner Reden und Essays" | Regional police ban | 1934 | not stated | Bayerische Politische Polizei. Barbian: "Nur die Bayerische Politische Polizei hatte bereits 1934 die Romane »Der Zauberberg« und »Königliche Hoheit« sowie eine Reihe seiner Reden und Essays verboten." Barbian cites BDC/RSK/Mann, T. | Jan-Pieter Barbian, *Literaturpolitik im "Dritten Reich"* (dtv 1995), https://archive.org/details/literaturpolitik0000barb ; repeated from Barbian's 2010 edition (pp. 287f) in C. Scholz, MA thesis, JKU Linz 2018, p. 32, https://epub.jku.at/obvulihs/download/pdf/2581852 | Barbian snippet; Scholz yes | PROBABLE (one source; Scholz depends on Barbian) | The Magic Mountain / DE / banned / 1934 / reported (regional: Bavaria). Royal Highness / DE / banned / 1934 / reported. |
| 3 | Germany | Author-wide, all writings in the Reich | Seizure order | 4 Dec 1936 (two days after the expatriation of 2 Dec 1936) | not stated | Reichsschrifttumskammer via Gestapa: "Dagegen ordnete die RSK erst zwei Tage nach der am 2. 12. 1936 erfolgten Ausbürgerung Thomas Manns beim Gestapa die »Einziehung und Sicherstellung sämtlicher im Reichsgebiet vorkommender […]«" (the snippet breaks off here). The wholesaler Koehler & Volckmar stopped deliveries the same day (Scholz after Barbian). | Barbian as above; Scholz p. 32; expatriation date: P. E. Hübinger, APuZ 43/1974, https://www.bpb.de/shop/zeitschriften/apuz/archiv/529660/ | Barbian snippet; Scholz yes; Hübinger yes (first 100k characters) | PROBABLE for the order; CONFIRMED for the 2 Dec 1936 expatriation | Fold into the description of row 4. |
| 4 | Germany | Author-wide: "Mann, Thomas: Sämtliche Schriften." | National ban list | List as of 31 Dec 1938 | 1945 (end of the regime; no source gives a formal end) | *Liste des schädlichen und unerwünschten Schrifttums*, Stand 31.12.1938, p. 91. Raw data id 453. Corroborated by *Schriftsteller und Politik in Deutschland* (Droste 1979), p. 186: the 1935 list "enthält kein Buch von Thomas Mann! Erst 1938 sind sämtliche Schriften von ihm verboten." | Local file `data/source-research/berlin-verbannte-raw.json` (berlin.de dataset, CC-BY); https://www.berlin.de/verbannte-buecher/suche/ ; https://archive.org/details/bwb_0D-DJR-344 | Dataset yes; berlin.de site no (HTTP 403); Droste snippet | CONFIRMED | New author-wide record "Sämtliche Schriften (Thomas Mann)" / DE / banned / 1938 / verified. Description should mention the Dec 1936 seizure. |
| 5 | Germany | Books about Mann: F. Lion, *Thomas Mann in seiner Zeit* (Zürich: Niehans 1935); W. Schaber, *Thomas Mann zu seinem 60. Geburtstag* (Zürich: Oprecht 1935) | National ban list | List as of 31 Dec 1938 | 1945 | Same list, pp. 86 and 126. Raw data ids 5057 and 3017. | Local file as row 4 | Dataset yes | CONFIRMED | Keep both rows; may be raised to verified. |
| 6 | France (occupied) | Author-wide: "MANN Thomas. — Toutes ses œuvres." | Occupation ban list | 3rd edition dated 10 May 1943 | 1944 (Liberation; no source gives a formal end) | *Ouvrages littéraires non désirables en France* (Liste Otto, 3e édition complétée et corrigée, Syndicat des éditeurs), list A-Z, same page as "MANN Heinrich. — Toutes ses œuvres." Whether the entry was already in the 2nd edition (8 July 1942) was not checked. | https://fr.wikisource.org/wiki/Page:Ouvrages_littéraires_non_désirables_en_France,_Syndicat_des_éditeurs,_1943.djvu/14 (validated transcription beside the scan) | yes | CONFIRMED | Existing record "Toutes ses œuvres (Thomas Mann)" / FR / banned / 1943 / verified. |
| 7 | France (occupied) | Titles: *Avertissement à l'Europe* (1937); *Les histoires de Jacob: Joseph et ses frères* (1935); *Le jeune Joseph* (1938); *Joseph en Égypte* (1938); *Les Buddenbrook*, 2 vol. (Coll. Univers); *Désordre* (Coll. Univers); *Mario et le Magicien*; *Tonio Kröger*; *Pages immortelles de Schopenhauer* | Occupation ban list, ordered by publisher | Published Sept/Oct 1940 | 1944 | First Liste Otto, "Ouvrages retirés de la vente par les éditeurs ou interdits par les autorités allemandes". The entries appear in the reproduction of the lists in *L'édition française sous l'Occupation*. The snippets do not show which list or which publisher heading each line sits under, so the attribution to the 1940 list rests on its publisher-ordered layout. A BnF exhibition page says the 1940 list includes "Thomas et Heinrich Mann". | https://archive.org/details/leditionfrancais0000unse ; scan of the 1940 list: https://gallica.bnf.fr/ark:/12148/btv1b8626072f ; BnF page https://expositions.bnf.fr/lecture/anthologie/06_6.htm | Reproduction snippet (OCR is rough); Gallica no (HTTP 403); BnF page no (redirect; search summary only) | PROBABLE that these titles are on a Liste Otto; UNVERIFIED that every one is on the 1940 edition | Hold until a human reads the Gallica scan, then title-level rows / FR / banned / 1940 / verified. |
| 8 | Norway (occupied) | Author-wide: "Mann, Thomas" under "I. Alle bøker av følgende forfattere" (Heinrich and Klaus Mann are on the same list) | Confiscation list | 1944 | 1945 (Liberation; not stated) | "Beslaglagte bøker", Bilag til PM nr. 8, Nasjonal samling, 1944. Header: "Beslagleggelsen gjelder alle eksemplarer av de enkelte bøker som er nevnt og alle bøker av de under I oppførte forfattere". | Local OCR `data/source-research/norway-beslaglagte-1944-ocr.txt` line 460; scan https://urn.nb.no/URN:NBN:no-nb_digibok_2021032348574 | OCR yes; scan not re-opened | CONFIRMED | New author-wide record, e.g. "Alle bøker (Thomas Mann)" / NO / banned / 1944 / verified. |
| 9 | Norway (occupied) | Books about Mann: Elversen, Artur: «Thomas Mann»; Havenstein, Martin: «Thomas Mann»; Kragelund, A.: «Thomas Mann». København | Confiscation list, Section II (individual titles) | 1944 | 1945 | Same list (OCR lines 955, 1053, 1132) | as row 8 | OCR yes | CONFIRMED that the list names them | Keep the three rows; may be raised to verified. See the note on "Elversen" in (b). |
| 10 | Ireland | *The Holy Sinner* | Prohibition by the Censorship of Publications Board | Not found. Blanshard's banned list is "compiled as of June 1953". | Not found | Blanshard's appendix of banned books lists "Thomas Mann / The Holy Sinner / The Transposed Heads*". Adams confirms that continental books banned included titles "by Marcel Proust, Thomas Mann, Mikhail Sholokhov, Anatole France", and "MANN, Thomas" appears in both of his appendices of authors banned (1930-1946 and 1946-1966), compiled from the Register of Prohibited Publications. Neither gives a date. | Blanshard, *The Irish and Catholic Power* (1953), https://archive.org/details/irishcatholicpow0000blan ; Adams, *Censorship: The Irish Experience* (1968), https://archive.org/details/censorshipirishe0000mich | snippet (both) | PROBABLE that it was banned; year UNVERIFIED | Not yet. After a date is found: The Holy Sinner / IE / banned / year / reported. |
| 11 | Ireland | *The Transposed Heads* | Prohibition, apparently revoked on appeal | Not found | Not found. Blanshard's reversals are "as of February 1953". | Same appendix. The title carries an asterisk and the appendix note speaks of books "unbanned" by the Appeal Board, but I did not see the sentence that defines the asterisk. | Blanshard as above | snippet | UNVERIFIED | Nothing. |
| 12 | Belgium (occupied) | Unclear (author-wide or titles) | Occupation ban list | 1941 | 1944 | "Tegen ophitsing en wanorde / Contre l'excitation à la haine et au désordre", about 1,500 books, based on the Liste Otto. A secondary source says it included "Heinrich and Thomas Mann". The list itself was not seen. | *Responses: On Paul de Man's Wartime Journalism* (Nebraska 1989), https://archive.org/details/responsesonpauld0000unse | snippet | UNVERIFIED | Nothing. |
| 13 | Austria | Publisher stock, not Mann-specific | Seizure | 1938 | n/a | After the Anschluss the Vienna stock of the Bermann-Fischer Verlag (Mann's publisher) was seized: "ein Lagerbestand von 400 000 Bänden wurde als Beute beschlagnahmt". German rules applied in Austria from 1938; no separate Austrian instrument naming Mann was found. | https://archive.org/details/diehumanistische0000walt | snippet | UNVERIFIED as a Mann ban | Nothing. |
| 14 | Italy (fascist) | *Mario und der Zauberer* | Not published in Italian until 1945; no ban document found | n/a | n/a | Fondazione Mondadori: the story "non trovò il consenso della critica fascista del tempo" and "poté essere pubblicato soltanto dopo la guerra" (1945, as *Mario e l'incantatore*). The 1942 list of "autori non graditi" was not seen; the article on it that I opened does not name Mann. | https://www.fondazionemondadori.it/rivista/thomas-mann-in-italia-parte-prima/la-ricezione-di-mario-e-il-mago/ ; https://www.bibliotecheoggi.it/it/articolo/1584/la-censura-bibliotecaria-nell-italia-fascista | yes (both) | UNVERIFIED | Nothing. |
| 15 | Spain, Portugal, USSR, GDR, Hungary, Poland, Czechoslovakia, Yugoslavia, Netherlands, Denmark, occupied Poland and Czech lands, US, Australia, NZ, Canada, South Africa, Japan, Greece, Turkey, China, Arab states, India | — | — | — | — | Nothing citable found. See (d) for what was and was not searched. | — | — | NOT FOUND | Nothing. |

---

## (b) Corrections to existing rows

**Ban 4785 — The Magic Mountain (book 6260), DE, 1933, reported.**
Current text: "Banned by Nazi Germany after Mann's December 1936 stripping of his German citizenship and the formal proscription of his work by the Reich Chamber of Literature. Earlier, on 10 May 1933, Mann's books were among those publicly burned in Berlin's Opernplatz alongside those of his brother Heinrich Mann."

- `year_started` 1933 has no support. The supported start is **1934** (Bavarian Political Police, a regional ban), followed by the Reich-wide seizure of all his works from **4 Dec 1936** and the "Sämtliche Schriften" entry in the list of **31 Dec 1938**.
- The Opernplatz sentence should go. No source I opened places this novel, or Mann's fiction, in the Berlin burning. The 1933 blacklist named two political texts. German Wikipedia (a pointer, not a source) says burnings of Mann's works are documented for Hannover, Hamburg, Göttingen and Cologne, that he was not on the "Schöne Literatur" list, and that only Heinrich Mann was among the 15 authors named in the fire oaths.
- "Formal proscription by the Reich Chamber of Literature" is close to Barbian, but the precise act was an order for seizure and securing of all his writings through the Gestapa.
- Proposed text: "The Bavarian Political Police banned The Magic Mountain and Royal Highness in 1934, along with some of Mann's speeches and essays; elsewhere in Germany his books stayed on sale. Two days after he was stripped of German citizenship on 2 December 1936, the Reich Chamber of Literature had all his writings in the Reich seized. The Reich list of harmful and undesirable writing as of 31 December 1938 lists 'all writings' by Thomas Mann."
- Proposed values: year 1934, confidence reported (one scholarly source, read in snippet).

**Ban 28924 — Toutes ses œuvres (Thomas Mann) (book 15908), FR, 1940, reported.**
- The row's own text cites the 3rd edition (May 1943), yet `year_started` is 1940. The wording "Toutes ses œuvres" is confirmed for the edition dated **10 May 1943**. I could not confirm it for 1940, and the 1940 list appears to give individual titles (row 7).
- Either set the year to 1943, or keep 1940 only if the site's rule is "start of the Liste Otto regime", and then say so in the text. The entry may be raised to verified with the Wikisource page as source.
- Small text fix: the 3rd edition is dated 10 May 1943.

**Bans 57981, 58382, 58384 — three "Thomas Mann" rows, NO, 1944.**
- Real. They come from Section II (individual titles) of "Beslaglagte bøker", annex to NS Propaganda Message no. 8, 1944. They may be raised to verified.
- The same list names Thomas Mann author-wide in Section I. That entry is missing from the database (row 8).
- Author-name check: "Elversen, Artur" is what the list prints. My guess, not a finding, is that this is Arthur Eloesser, whose *Thomas Mann. Sein Leben und sein Werk* appeared in 1925. Do not change the name without a catalogue check. Martin Havenstein's 1927 Mann monograph fits the second row. "A. Kragelund", Copenhagen, was not identified.

**Bans 37827 and 39092 — Schaber and Lion, DE, 1938.**
- Real. Both are in the berlin.de dataset of the list as of 31 Dec 1938 (ids 3017 and 5057, pp. 126 and 86), with matching publisher and year. They may be raised to verified.
- The year 1938 is the list date, not the date of the original prohibition.

**Import gap.**
- `data/berlin-verbannte-1938-2026-06-17.json` holds no "Sämtliche Schriften" rows at all. The raw file has them for Thomas (id 453), Heinrich (3714), Klaus (1764) and Erika Mann (3374).
- The author-wide entries of this list look to have been left out of the import as a class. That is worth a separate decision; it reaches well beyond Mann.

**Author page.** "Their work has been subject to censorship" can be replaced by the text in (e).

---

## (c) Safe new rows

| Record | Country | action_type | Year | Confidence | Source |
|---|---|---|---|---|---|
| "Sämtliche Schriften (Thomas Mann)" — author-wide, same model as the French record | DE | banned | 1938 (list date; mention the Dec 1936 seizure in the text) | verified | *Liste des schädlichen und unerwünschten Schrifttums*, Stand 31.12.1938, p. 91; berlin.de dataset id 453 |
| "Alle bøker (Thomas Mann)" — author-wide | NO | banned | 1944 | verified | "Beslaglagte bøker", Bilag til PM nr. 8 (Nasjonal samling, 1944), Section I; https://urn.nb.no/URN:NBN:no-nb_digibok_2021032348574 |
| Royal Highness (*Königliche Hoheit*, 1909) | DE (Bavaria) | banned | 1934 | reported | Barbian 1995 (snippet); Scholz 2018 p. 32 after Barbian 2010 pp. 287f |

Plus the two edits in (b): The Magic Mountain to 1934, and the French row to 1943 or with its year explained.

The two author-wide rows should carry the `is_blanket_works` flag so they are not counted as titles.

---

## (d) Not importable

**Book burning, not a ban**
- May 1933: *Von deutscher Republik* and *Deutsche Ansprache* blacklisted and burned (USHMM). Use in prose only.

**Leads that need one more step**
- **Ireland, *The Holy Sinner*.** Banned per Blanshard (list as of June 1953); the date is missing. The date should be in *Iris Oifigiúil* 1952-53 or in the Register of Prohibited Publications. The first English edition is from 1951-52, so the window is narrow, but I did not infer a year.
- **Ireland, *The Transposed Heads*.** Listed with an asterisk in Blanshard, probably meaning revoked on appeal. Date and outcome unverified.
- **Ireland, *Confessions of Felix Krull*.** Not a ban. A Dublin Review of Books blog post (opened) recalls that Penguin did not supply it to Ireland in the late 1970s and 1980s, with invoices marked "NOT AVAILABLE IN YOUR TERRITORY". That is publisher practice. The Irish Examiner (opened) lists Mann among "ten Nobel laureates in literature" on the register, with no title.
- **France 1940, title level.** Nine French titles (row 7). Needs a read of the Gallica scan, or of the Léautaud site's spreadsheet of the 1940 lists (https://leautaud.com/liste-otto1/, opened; it reproduces no entries on the page).
- **Belgium 1941.** List not seen.
- **Germany, list of October 1935.** Said to contain no book by Mann (Droste 1979, snippet). This is context, not a row.
- **Austria 1938.** Seizure of the Bermann-Fischer stock in Vienna. A publisher seizure, not a Mann-specific measure.

**Searched, nothing found**
- **Spain.** Three web searches and two archive.org full-text searches for AGA censorship files on *La montaña mágica*, *Doktor Faustus*, *Carlota en Weimar*, *La muerte en Venecia*. No study or file reference surfaced. Mann wrote against Franco in 1936, so files may well exist; they would have to be requested from the AGA or found in the TRACE project's publications.
- **Italy.** No ban document found (row 14).
- **USSR.** One English and one Russian web search plus full-text search. Only publication dates surfaced: a ten-volume edition around 1959-61 and *Joseph and His Brothers* in 1968. No source states a ban, a delay or restricted circulation.
- **Occupied Netherlands.** One full-text search, no hits.
- **Occupied Poland** (the 1940 "Liste des deutschfeindlichen, schädlichen und unerwünschten polnischen Schrifttums"). One full-text search, no hits.
- **GDR.** One full-text search, nothing usable.
- **United States.** One web search and one full-text search for customs, post-office, school or library action on *Death in Venice*, *The Magic Mountain*, *Buddenbrooks* or *Doctor Faustus*. Nothing found. The only "censorship" that surfaced is editorial: the Lowe-Porter English translations toned down passages. That is translator practice, not a ban.
- **Australia and South Africa.** One web search and one full-text search each. No Mann title surfaced.

**Not searched** (ran out of scope for one session; absence here means nothing)
- Portugal, Denmark, the Czech lands, Hungary, post-war Poland, Czechoslovakia, Yugoslavia.
- New Zealand (Papers Past), Canada, Trove for Australia.
- Japan, Greece (one full-text search with no relevant hit), Turkey, China, Arab states, India.

---

## (e) Author-page text (150 words)

Thomas Mann, winner of the 1929 Nobel Prize in Literature, was censored chiefly by Nazi Germany and its occupation regimes.

**Book burning.** In May 1933 two political texts, *Von deutscher Republik* and *Deutsche Ansprache*, were blacklisted and burned by Nazi students. His novels remained on sale in Germany.

**Banned.** The Bavarian Political Police banned *The Magic Mountain* and *Royal Highness* in 1934. Two days after Mann was stripped of German citizenship on 2 December 1936, the Reich Chamber of Literature had all his works seized.

**Author-wide listings.** The Reich list of harmful and undesirable writing, as of 31 December 1938, names "all writings" by Mann. The 1943 Liste Otto in occupied France names "all his works", and a 1944 confiscation list in occupied Norway names all his books.

**Elsewhere.** A 1953 survey of Ireland's banned list includes *The Holy Sinner*.

**Challenges.** We have found no documented school or library challenge.

### Sources
- *Liste des schädlichen und unerwünschten Schrifttums*, Stand 31. Dezember 1938, p. 91 ("Mann, Thomas: Sämtliche Schriften."), via the Berlin.de "Verbannte Bücher" dataset (CC-BY): https://www.berlin.de/verbannte-buecher/suche/
- Syndicat des éditeurs, *Ouvrages littéraires non désirables en France*, 3e édition, 10 May 1943 ("MANN Thomas. — Toutes ses œuvres."): https://fr.wikisource.org/wiki/Ouvrages_littéraires_non_désirables_en_France/Liste_Kl-Z
- Nasjonal samling, "Beslaglagte bøker", Bilag til PM nr. 8, 1944, Section I: https://urn.nb.no/URN:NBN:no-nb_digibok_2021032348574
- Jan-Pieter Barbian, *Literaturpolitik im "Dritten Reich"* (dtv, 1995), on the 1934 Bavarian bans and the December 1936 seizure order: https://archive.org/details/literaturpolitik0000barb
- Christiane Scholz, *Literaturpolitik im Nationalsozialismus* (MA thesis, JKU Linz, 2018), p. 32, after Barbian 2010 pp. 287f: https://epub.jku.at/obvulihs/download/pdf/2581852
- Paul Egon Hübinger, "Thomas Mann, die Universität Bonn und die Zeitgeschichte", APuZ 43/1974 (expatriation, 2 Dec 1936): https://www.bpb.de/shop/zeitschriften/apuz/archiv/529660/
- United States Holocaust Memorial Museum, "Thomas Mann" (1933 blacklisting and burning): https://encyclopedia.ushmm.org/content/en/article/thomas-mann
- *Schriftsteller und Politik in Deutschland* (Düsseldorf: Droste, 1979), p. 186: https://archive.org/details/bwb_0D-DJR-344
- Paul Blanshard, *The Irish and Catholic Power* (1953), appendix of banned books: https://archive.org/details/irishcatholicpow0000blan
- Michael Adams, *Censorship: The Irish Experience* (1968), appendices 2 and 6: https://archive.org/details/censorshipirishe0000mich

### Check by a human
1. **Barbian, full page.** Read the passage in print (1995 dtv edition, or 2010 Fischer edition pp. 287f). I saw only search snippets. Confirm the wording "1934", "Der Zauberberg", "Königliche Hoheit", and the end of the sentence on the RSK order. Note that Scholz writes "Ausbürgerung im September 1936", a slip for December.
2. **"His novels remained on sale in Germany."** This rests on the Barbian snippet ("… in Deutschland erscheinen. Nur die Bayerische Politische Polizei …") and on secondary statements that *Joseph in Ägypten* still appeared in Germany in October 1936 (taz, 19 Dec 1996, opened). Check it against Barbian's full paragraph.
3. **Herrmann blacklist of 1933.** Confirm the two Mann titles on the "Politik und Staatswissenschaften" list from a primary reproduction (the berlin.de page returned 403; the originals are in Staatsarchiv Würzburg, files of the Deutsche Studentenschaft). German Wikipedia prints the second title as "Deutsche Aussprache", evidently for *Deutsche Ansprache*.
4. **Expatriation date.** Hübinger gives 2 December 1936 and, in one later passage, 3 December; taz gives 6 December. 2 December is the date of the decree as used by Barbian and Hübinger. Check the *Reichsanzeiger* notice if an exact publication date is wanted.
5. **Liste Otto 1940.** Open the Gallica scan (https://gallica.bnf.fr/ark:/12148/btv1b8626072f) and confirm the nine titles and their publishers. Also check whether the 2nd edition (8 July 1942) already had "Toutes ses œuvres".
6. **Ireland.** Find the prohibition dates for *The Holy Sinner* and *The Transposed Heads* in *Iris Oifigiúil* or the Register of Prohibited Publications, and read Blanshard's appendix note to confirm what the asterisk means. The Ireland sentence in the author text should be dropped if this cannot be confirmed.
7. **Norway.** Compare OCR line 460 ("Mann, Thomas") with the scan, and identify "Elversen, Artur" and "A. Kragelund".
8. **Berlin import.** Decide whether the "Sämtliche Schriften" entries of the 1938 list should be imported as a class.
