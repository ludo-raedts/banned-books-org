# Classics verification r3b: open items, earlier classics (2026-12-15)

Read-only pass. Nothing written to the DB or repo except this file. Closes (or narrows) the open items from `classics-verification-r2-ulysses`, `-afl`, `-catcher-zhivago` and `context-drafts-2026-12-15-a/b/c`.

## Method, and what "opened" means here

- **Blocked, not circumvented:** live Trove (Anubis bot check), AustLit (403 / "human verification"), Papers Past (Incapsula), Miranda via curl, archive.org "search inside" endpoint (403). Irish Times archive not attempted (paywall).
- **Routes that worked:**
  - Wayback Machine copy of a Trove article (full OCR text read). Wayback rate-limits hard; only one Trove article was archived.
  - DigitalNZ API (`api.digitalnz.org`), which returns Papers Past OCR full text for part of the corpus (mostly Evening Post). Read as OCR text, not page image.
  - archive.org full-text search, filtered to one book. **This returns short highlighted snippets only (about 150-250 characters).** Where I cite a book "IA snippet", I read the quoted words and nothing around them; no page number was visible.
  - Catalogue APIs read directly: Polish National Library (`data.bn.org.pl`), NDL Search (Japan).
  - PDFs fetched and read with pdftotext: CFLA 2018-2019 list, Hikma 18(1), Lyster PhD (UCT), Watanabe (Waseda).
  - WebFetch digests (model summary of the page, flagged as "digest").
- Confidence vocabulary: verified | reported | unverified, as in the DB.

---

## 1. Ulysses: Australia, New Zealand, Ireland

### 1a. Australia: re-ban of September 1941 — RESOLVED

- **Store:** AU, year_started 1941, action `banned` (import prohibition; minister said the ban was "not complete": universities etc. exempt, so `restricted` is also defensible), authority Minister for Customs E. J. Harrison, announced Canberra **Thursday 18 September 1941**, reported 19 September. Confidence **verified** for the 1941 start.
- **Source, opened (full OCR text via Wayback):** Courier-Mail (Brisbane), 19 Sep 1941, p. 3, "'ULYSSES' BANNED AFTER 20 YEARS", http://nla.gov.au/nla.news-article41953554 (read at web.archive.org/web/2020/https://trove.nla.gov.au/newspaper/article/41953554).
  - Text: dateline "CANBERRA, Thursday"; the book "has been banned by the Minister for Customs (Mr. Harrison)"; imported copies "can be seized by officers of the Federal Government and destroyed"; Harrison acted "because of complaints made to him that it was indecent"; the complaint "was forwarded through the committee of literary censors, who were aware of the action he proposed to take".
- **The "20 years" question is settled as a journalist's error, not evidence against a 1929 ban.** The article opens "After having been freely available to the public of Australia for the last 20 years". Three independent older accounts contradict it (see 1b). Do not use the headline as a fact.
- **Not opened:** Sun News-Pictorial 20 Sep 1941 (nla.news-article279243716): not in the Wayback Machine.
- **New, bearing on the "Evatt lifted it within weeks" claim (Jones only):** Evening Post (Wellington), 8 Aug 1945, "'FOREVER AMBER' BANNED", https://paperspast.natlib.govt.nz/newspapers/EP19450808.2.102 (OCR text opened via DigitalNZ): Customs Minister Senator R. V. Keane "said he had banned other books in the last few years; the last major book was James Joyce's Ulysses, which had previously been banned by the former Minister of Customs, Mr E. J. Harrison". So the Labor minister who took office in October 1941 himself describes re-banning it. This supports "the ban was briefly lifted or lapsed and then re-imposed by Keane" and does not support a simple "lifted by Evatt, restriction stayed". **The Evatt detail stays unverified; do not publish it.**

### 1b. Australia: first prohibition 1929 and release 1937 — PARTLY (now three more secondary sources, still no primary)

- **Store:** AU, 1929 to 1937, `banned`, confidence **reported** (unchanged), but the pair of years is now well supported.
- **Sources (IA snippets, opened at snippet level only):**
  - Dutton & Harris (eds.), *Australia's Censorship Crisis* (1970), archive.org/details/australiascensor0000unse: "First came the banning of Joyce's Ulysses in 1929, followed rapidly by his Dubliners and ..."; "... were released. So also, about this time, were Moll Flanders, 1919 and Ulysses. The Book Censorship Board was in future to be ..."; "the notorious re-banning of Ulysses in 1941, after a brief four years of freedom".
  - Keith Dunstan, *Wowsers* (1968), archive.org/details/wowsersbeingacco0000duns: "Between 1929 and 1936 there was a remarkable range of bannings, from James Joyce's Ulysses to Defoe's Moll Flanders"; "... Censorship Board. Many books previously banned, including Ulysses, were released. Yet the Minister was all-powerful"; "the Minister for Customs, Harrison, re-imposed the ban on Ulysses, as a result of some complaints"; "Mr Harrison conceded one point. The ban on Ulysses was not complete, he said. Universities and ..." (Dunstan's notes cite The Argus, 19 September 1941).
- "Four years of freedom" before 1941 gives 1937, against Molloy's 1938. **Keep 1937.**
- **Not found:** NAA item number or exact dates for the 1929 listing and the 1937 release. AustLit's "Banned in Australia" record (cirrus.austlit.edu.au/austlit/page/C626169) returns 403; a search digest quoted an AustLit line "15 Oct 1929 ... NAA A425; 1971/9600 and 1964/8571 ... banned as both obscene and blasphemous" and another "decision dated 16 Aug 1937 ... released 23.06.1938", but **neither snippet names the title, so I do not attribute them to Ulysses.** A human with a browser should open C626169: it very likely carries the dates.

### 1c. Australia: 1953 release — STILL OPEN

- No new source. Still Jones and Molloy (and a State Library of NSW story and a blog repeating "restricted 1941-1953"; SL NSW page returned empty, blog opened: it gives no citation). No Trove article found by search. Keep `year_ended 1953`, confidence **reported**.

### 1d. New Zealand — PARTLY (a year and a source now exist, not opened first-hand)

- **What I found:** en.wikipedia "List of books banned in New Zealand" (wikitext opened): row *Ulysses*, banned by "Customs Department", "Banned" column **1950**, note: "Allowed to be imported on the condition that it would be sold 'only to members of the educational profession and bona fide students of literature, and on the understanding that no guarantee is given that action will not be taken by the police if any offence in respect of them is subsequently committed under the Indecent Publications Act, 1910.'" Cited to David McGill, *The Guardians at the Gate: The History of the New Zealand Customs Department* (1991), p. 123.
- The year column reads oddly for a book of 1922 (1950 may be the date of the conditional-import ruling, not the start). Papers Past full text via DigitalNZ gave no NZ decision; Evening Post 14 Jan 1941 only says the book "was banned in most English-speaking countries".
- **Store:** nothing yet. If a row is wanted: NZ, `restricted`, year 1950, confidence **unverified** until McGill p. 123 is read. **Row affected:** none (no NZ row exists).

### 1e. Ireland: was it ever formally prohibited? — RESOLVED (no)

- **Finding:** never prohibited by the Censorship of Publications Board. A **Customs exclusion order** (inherited from the UK) was in force in the Free State after the 1929 Act and was **withdrawn in 1932**.
- **Sources (IA snippets):**
  - Michael Adams, *Censorship: The Irish Experience* (1968), archive.org/details/censorshipirishe0000mich: "On one book at least a Customs exclusion order operated at this time: James Joyce's Ulysses. This book was mentioned often in pleas for censorship at this time. The exclusion order was withdrawn in 1932, and the book was never banned by the Censorship Board—contrary to expectations."; and separately "... Ulysses, and this order was still in force in the Free State after the passing of the first Censorship ...".
  - Julia Carlson (ed.), *Banned in Ireland* (1990), archive.org/details/isbn_9780415054140: "Ironically, James Joyce's Ulysses was never banned in Ireland, even though it was banned in both Britain and ...".
- **Store:** no ban row for the Board. Optional row: IE, `restricted` (customs exclusion order), year_ended 1932, start unknown (the r2 report's "putative 1922-1934" should read "to 1932" per Adams), confidence **reported** (snippet level; a human should read the Adams page before a row is made).

---

## 2. Brave New World: Australia and Ireland

### 2a. Australia, January 1933 action — PARTLY (contemporary press confirms early 1933; NAA number still not seen)

- **Store:** AU, year_started 1933 (unchanged), `banned`, authority Commonwealth Customs Department, ground indecency. Confidence can go to **verified** for "by early February 1933"; the exact day stays unconfirmed.
- **Sources opened (Papers Past OCR via DigitalNZ):**
  - Evening Post, 11 Feb 1933, "LITERARY NOTES", https://paperspast.natlib.govt.nz/newspapers/EP19330211.2.187: "Mr. Aldous Huxley, author of 'Brave New World', the importation into Australia of which has been forbidden on the ground of indecency by the Commonwealth Customs Department, is in bed with influenza and is unable to comment on the action of the Department. The Irish Free State has already banned the book."
  - Evening Post, 28 Nov 1933, https://paperspast.natlib.govt.nz/newspapers/EP19331128.2.105.11: "... Aldous Huxley's novel which Australia has banned".
- **Not opened (search digests only):** Hokitika Guardian 30 Jan 1933 (HOG19330130.2.16) and NZ Herald 31 Jan 1933 (NZH19330131.2.87); Argus 28 Jan 1933. These fit a decision in the second half of January 1933.
- **NAA file for the 1933 decision: not found.** The only number on record is still A425, 1937/9526 (the 1937 file).

### 2b. Australia, release in 1937 — PARTLY (two more secondary sources; exact date seen only as a search digest)

- **Store:** year_ended 1937, confidence **reported**. Candidate exact date **18 March 1937, released by the Appeal Censor** (Sir Robert Garran), NAA A425, 1937/9526: this is what a search digest of AustLit C420806 says; **AustLit itself was not opened (403/418)**, so do not store the day yet.
- **Sources opened:**
  - *Giblin's Platoon* (ANU E Press, 2006, open access; full text read from archive.org/details/oapen-20.500.12657-33740), pp. 140-141: after the 1936 Eyeless in Gaza controversy, "Eyeless in Gaza was not banned. The retreat on book censorship began the following year. Brave New World was unbanned."
  - *Australia's Censorship Crisis* (1970), IA snippet: "in 1937, with elections drawing near, further concessions were announced: Brave New World and Hemingway's A Farewell to Arms were, for instance, for the first time submitted ..." (snippet ends; evidently "to the Board").
  - Whispering Gums, https://whisperinggums.com/2019/06/24/monday-musings-on-australian-literature-books-banned-in-australia/ (this is the URL missing from draft A; page opened, but only the comments section came through my extraction, so I did not re-read the relevant sentence).
- **Still unresolved:** the Northern Advocate 8 Jan 1948 item "Australia Lifts Ban On Over 100 Famous Books" (NA19480108.2.63) reportedly lists Brave New World among titles removed in 1948. Not in DigitalNZ, not in Wayback. It conflicts with a 1937 release unless the 1948 list was a formal clean-up. Human with a browser: read it.

### 2c. Ireland 1932 — RESOLVED

- **Store:** IE, **prohibition order published in Iris Oifigiúil 8 March 1932**, action `banned`, authority Censorship of Publications Board (Minister for Justice's order under the 1929 Act). Confidence **verified** for the year, **reported** for the day until a human sees the page (I saw it as a snippet).
- **Sources:**
  - Adams, *Censorship: The Irish Experience* (1968), appendix, IA snippet: "... After Many a Summer (9 February 1940)* Antic Hay (12 August 1930)* Brave New World (8 March 1932)* Brief Candles (11 July 1930)* Eyeless in Gaza (1 September 1936)* Point Counter Point (13 May 1930)* ...". Legend snippets from the same book: "... Prohibited Publications; with the date on which the prohibition order was published in the Iris Oifigiúil" and "those marked by an asterisk were later removed from the Register of Prohibited Publications after a successful ..." (the sentence continues; evidently "appeal").
  - The same list is reprinted in A. C. Hepburn, *The Conflict of Nationality in Modern Ireland* (1980), archive.org/details/conflictofnation0000unse, under "Some books banned by the Censorship Board in the 1930-46 period" (snippet opened; no asterisks there).
  - Contemporary: Evening Post 11 Feb 1933 (above): "The Irish Free State has already banned the book."
- **End of the ban:** the asterisk says the order was later revoked on appeal (the Appeal Board dates from 1946), so it ended before 1968. **Year not found.** Keep year_ended null; the old "1932 to 1967" stays dropped.

---

## 3. The Catcher in the Rye: Ireland; Norfolk, Kent, Etobicoke

### 3a. Ireland — STILL OPEN, and a conflict found

- Irish Times 25 Aug 1967 not opened (paywalled archive; not attempted). No order number or Iris Oifigiúil date found.
- **Conflict to record:** Wikipedia and the Irish Examiner say 1951 (Wikipedia: October 1951). But Dawn Sova, *Literature Suppressed on Social Grounds* (2006), IA snippet (archive.org/details/literaturesuppre0000sova_k0j9): "The novel was placed on the banned list in Ireland in **1953** because of 'obscenities' and 'vulgar' language"; DK's *Banned Books* (IA snippet) also says "in Ireland in 1953". Adams's appendix returns no hit for Salinger or Catcher (it is a selective list).
- **Store:** keep IE row at 1951 but set confidence **reported** (not verified) and add a note "1951 per Irish Examiner / Wikipedia; Sova gives 1953". No month.
- Carlson (1990) only has a passing quotation ("the filthy works of J. D. Salinger like The Catcher in the Rye").

### 3b. Norfolk and Kent counties (1981), Etobicoke (1982) — STILL OPEN

- Checked Judith Dick, *Not in Our Schools?! School Book Censorship in Canada* (Canadian Library Association, 1982), archive.org/details/isbn_0888021623 (IA snippets): no hit for Norfolk, Kent County, Chatham or Simcoe; Etobicoke appears only in a list of school boards. What it does document is a different case: "... did not succeed, however, in having Of Mice and Men and Catcher in the Rye banned. Attempts to ban books in Huron County failed in 1977, but ...".
- CFE/CFLA database not searchable from here. No second source. **Do not import** Norfolk/Kent/Etobicoke; confidence stays **unverified**.

---

## 4. Doctor Zhivago, Canada 2019 (CFLA list) — RESOLVED

- **Source opened (PDF read in full with pdftotext):** CFLA-FCAB, "Listing of Challenges to Collections and Policies in Canadian Libraries in 2018-2019", May 2020, https://cfla-fcab.ca/wp-content/uploads/2020/05/2018-2019-Challenged-Materials-Final-Report.pdf
  - Section A, "Books, Graphic Novels, and Comics": "Doctor Zhivago, by Boris Pasternak".
  - Reasons section: "The patron who challenged Doctor Zhivago, by Boris Pasternak requested it be removed due to antisemitic passages."
- The file names no library, no province, no outcome, and does not say whether the challenge fell in 2018 or 2019.
- **Store:** CA, `challenged`, year 2019 is acceptable only as "2018-2019 survey period" (put that in the description), reason "antisemitic passages (patron request to remove)", outcome unknown. Confidence **verified** as a survey line. **Row:** existing Zhivago CA 2019 row.

---

## 5. Animal Farm: Poland, USSR, Moscow Book Fair

### 5a. Poland — RESOLVED

- **Source opened:** Polish National Library catalogue API, https://data.bn.org.pl/api/institutions/bibs.json?title=Folwark+zwierzęcy&author=Orwell (records 1278289 and 1069907 read in MARC).
- **Underground edition, 1979:** *Folwark zwierzęcy*, tr. Teresa Jeleńska, illustrations Andrzej Krauze. "Warszawa : Niezależna Oficyna Wydawnicza, [1979 (Warsz.] : Wolna Wałkowo-Bębnowa Druk. Polowa im. J. P.)", 104 pp., 14 cm, note "Przedr. z: Londyn : 'Odnowa', 1974". The year is bracketed (cataloguer's dating). It is a NOWa (Warsaw) edition; **"Kórnik" is only the PAN library whose record the r2 report used, not the place of publication.** Do not write "Kórnik edition".
- The catalogue lists at least 17 further unofficial editions 1981-1985 (Kraków, Warsaw, Szczecin, Lublin, Wrocław).
- **First official edition, 1988:** "Warszawa : 'Alfa', 1988", "Wydanie I", tr. Bartłomiej Zborski, afterword Wacław Sadkowski, 141 pp. No earlier state-publisher edition is in the catalogue (earlier ones are London 1947, Radio Free Europe 1956, London 1974 and the underground prints).
- **Store:** PL row: year_ended 1988 **verified** (first legal edition); start year still has no instrument (keep the 1948 start as unverified or null). The 1979 reprint is a context fact, **verified**.

### 5b. Soviet first publication — RESOLVED

- **Store:** first Soviet publication 1988, *Rodnik* (Riga), nos. 3-6, tr. Ilan Polotsk (with the Latvian version in *Avots* 1988 nos. 3-6). Confidence **verified**.
- **Sources opened:** Vitaly Tretyakov, "Джордж Оруэлл или Николай Костомаров?", Moskovskie Novosti no. 26, 26 June 1988, text at https://orwell.ru/a_life/tretjakov/russian/r_gonk : "В журнале «Родник», издающемся в Риге на русском и латышском языках, печатается перевод сказки ... «Скотный двор». Знаменитое произведение ... наконец стало доступно советским читателям." (contemporary second source); fantlab.ru/work9633 (lists Rodnik and Avots 1988 nos. 3-6); ru.wikipedia wikitext (cites the four Rodnik issues, no. 3 (15) to no. 6).

### 5c. Moscow Book Fair 1977 — PARTLY (1977 has one source lineage; a 1979 confiscation is separately documented)

- 1977: ALA wording is repeated verbatim in Karolides, *Literature Suppressed on Political Grounds* (IA snippet: "suppressed from being displayed at the 1977 Moscow international book fair. In 1986, objections persisted ..."). That is the same lineage, not an independent source. No 1977 press report naming the title was found.
- 1979: Aiko Watanabe, "Index on Censorship: How George Orwell's Banned Novel ... was Received behind the Iron Curtain" (Waseda, PDF opened: https://waseda.repo.nii.ac.jp/record/2001886/files/TagenBunka_13_8.pdf): "at the International Book Fair held in Moscow in September 1979, forty banned books exhibited by American and British publishers were confiscated by the authorities. They included works by Adolf Hitler and Alexander Solzhenitsyn, as well as Orwell's Animal Farm and his Critical Essays" (citing Index on Censorship). JTA, 12 Oct 1979 (opened: https://www.jta.org/archive/books-banned-at-moscow-fair-on-display-at-frankfurt-fair) confirms 44 American books confiscated at the September 1979 fair, without naming Animal Farm.
- **Store:** keep SU 1977 `restricted` as **reported** (ALA/Karolides). Add, or fold into the description: confiscated at the Moscow Book Fair, September 1979 (**reported**, one scholarly source citing Index on Censorship). It is possible the ALA "1977" is a slip for 1979; a human should check Index on Censorship 1979/6 or 1980/1.

---

## 6. Ulysses, Japan 1934 — RESOLVED (volume), day still reported

- **Source opened (NDL Search API, catalogue record):** https://ndlsearch.ndl.go.jp/books/R100000002-I028045852 : title "ユリシイズ. 後編" (second volume), 第一書房, 1934, notes "内務省検閲発禁図書" (Home Ministry censorship, banned book) and "原資料所蔵機関: 米国議会図書館アジア部 (Naimushō Keihokyoku censorship collection, LC Collection No. MOJ 75-A)". So the censor's own copy of **volume 2 (後編) of the Itō Sei / Nagamatsu Sadamu / Tsujino Hisanori translation, Daiichi Shobō** survives in the Home Ministry Police Bureau collection. A sibling record gives the set as 1931.12-1934.5.
- **Second source opened:** Eishiro Ito, "James Joyce and Japanese Translations", Cadernos de Tradução (SciELO), https://www.scielo.br/j/ct/a/Wj5bj8dNRcZCp7D8TWW7vvF/?lang=en : "The other half of the first translation was banned on 'imaginary descriptions of a middle-aged woman's sexual desire' only five days after the publication in 1934"; the rival Iwanami translation (1932-35), with deletions, passed censorship.
- **Store:** JP 1934, `banned`, description "second volume (後編) of the Daiichi Shobō translation only; ground: description of a middle-aged woman's sexual desire". Year and volume **verified**. Day 30 May 1934 (昭和9.5.30): **reported** (blogs; consistent with "five days after" a late-May publication, but I did not see the date in the NDL record). **Row:** 57779.

---

## 7. Lolita: Belgium, Argentina, South Africa

### 7a. Belgium, 15 Feb to 28 Mar 1960 — PARTLY (single scholar, but she quotes the decree)

- **Source opened (WebFetch digest; curl blocked):** Julie Loison-Charles, "Nabokov et la censure", Miranda 15 (2017), https://journals.openedition.org/miranda/11223 : "la Belgique interdit le roman entre le 15 février 1960 et le 28 mars de la même année"; note 11 quotes the revoking royal decree from the Moniteur: "Les dispositions de l'article 1er de Notre arrêté du 15 février 1960 sont rapportées ... Donné à Bruxelles, le 28 mars 1960", and Gallimard archives (Gallimard informed on 20 April 1960 that the ban on sale in Belgium had been lifted).
- No independent second source found (Cornell exhibit names Belgium without dates; the pre-1997 Moniteur is not online). Because the article quotes the instrument, **confidence reported is safe; do not raise to verified until the Moniteur page is seen.** Dates unchanged.

### 7b. Argentina 1959 / 1963 — RESOLVED

- **Source opened (PDF read):** Carlos Moreno Hernández, Hikma 18(1) (2019), pp. 85-111, https://journals.uco.es/hikma/article/download/11196/pdf/15289 : the Sur edition (translator Enrique Pezzoni as "Enrique Tejedor"; printed 24 April 1959) "fue prohibida por la Municipalidad de Buenos Aires en julio, y luego en toda la nación por sentencias de 1962 y 1963". Notes: "Resolución 7718/1959, en la que se califica la obra de inmoral y es prohibida. El New York Times publica un artículo el 17 de julio titulado 'Lolita banned in Buenos Aires'"; "El caso 'Editorial Sur contra la Municipalidad de Buenos Aires' ... sentencia desfavorable (Cámara judicial, 29 de agosto de 1962) y llegó a la Corte Suprema, que la confirmó el 27 de diciembre de 1963 (Fallos 257: 275)".
- This is a second scholarly source besides TRANS 23. **Store:** AR 1959 `banned`, authority Municipalidad de Buenos Aires, Resolución 7718/1959 (July 1959); upheld by the Cámara 29 Aug 1962 and by the Corte Suprema 27 Dec 1963 (Fallos 257:275). Confidence **verified**. End date still not established.

### 7c. South Africa 1959 / 1982 — PARTLY (1982 now has an archive-based second source; 1959 unchanged)

- **Source opened (PDF read):** Rosa Lyster, *A History of Apartheid Censorship through the Archive* (PhD, UCT, 2018), https://open.uct.ac.za/bitstreams/b1ddea14-7bf9-4d62-9261-2bb240fd7a82/download : "a publications committee in 1982 took the decision to unban Vladimir Nabokov's Lolita. The report ... stated that Lolita was 'not undesirable'"; the Director of Publications then asked the Publications Appeal Board "(a) To confirm that the novel Lolita ... is not undesirable within the meaning of section 47 (2) of the Act; but (b) ... to impose such conditions in regard to its distribution which would not make it freely accessible to young persons" (archive ref IDP 3/124 P82/9/94). She also quotes a hostile **1964** Publications Control Board report on the novel (BCS 43 1031/64).
- **Store:** ZA year_ended 1982, **verified** (two theses, one with the file reference). Possible addition to the description: the Director sought distribution conditions for young readers; outcome of that request not stated in what I read. Start "by March 1959": unchanged, single contemporary list, **reported**.

---

## 8. Uncle Tom's Cabin: Samuel Green; Confederate ban

### 8a. Samuel Green — RESOLVED

- **Sources opened:** Maryland State Archives biography, https://msa.maryland.gov/megafile/msa/speccol/sc3500/sc3520/013700/013785/html/13785bio.html ; pardon record, https://enduringconnections.salisbury.edu/r/pardon_records_msa/18 ; Kate Clifford Larson (African American National Biography) at https://enslaved.org/fullStory/16-23-126850/ (digest).
- **Values:** arrested 4 April 1857; convicted at the April Term 1857 of "knowingly having in his possession a certain abolition pamphlet called 'Uncle Tom's Cabin'"; **sentenced 14 May 1857 to ten years, the statutory minimum** (statute range ten to twenty years per Larson); **pardon decision 6 March 1862** (pardon record, source page 339), Governor Augustus W. Bradford, conditional on leaving the State within sixty days (MSA; Larson says "immediately"); **released from the penitentiary 21 April 1862** (Larson, uncited in the text I saw).
- So he served **just under five years** (14 May 1857 to 21 April 1862), not "about five years ... March 1862". Confidence: sentence and pardon date **verified**; release day **reported**.

### 8b. Confederate-wide ban from 1852 — STILL OPEN (nothing found; recommend removal)

- No primary or scholarly source for a statutory, Confederacy-wide (or South-wide) ban. The current en.wikipedia article on the novel (wikitext opened) contains no occurrence of "banned", "illegal" or "Confedera", so even the row's stated source no longer says it. MSA calls Green's the only documented conviction "simply for possessing a book with anti-slavery leanings". What searches surfaced are local or extralegal episodes only (e.g. a Mobile bookshop forced out by a vigilance committee in 1856: search digest, page not opened).
- **Store:** set the US/Confederate 1852 row to **unverified** and drop the sentence from the text.

---

## 9. The Diary of a Young Girl: Culpeper; Lebanon

### 9a. Culpeper County, Virginia — PARTLY (clearer picture; committee result still not found)

- **Sources opened:** Washington Post, 2 Feb 2010, as reprinted at https://bigeducationape.blogspot.com/2010/02/anne-franks-diary-is-back-on-culpeper.html (first paragraphs only; the reprint is truncated): the superintendent said "the school system had never formally removed a version of Anne Frank's diary from classrooms"; director of instruction James Allen had said the Definitive Edition would not be used in future and that the decision was made quickly, without the formal review policy; Superintendent Bobbi Johnson "said Monday that the book will remain a part of English classes, although it may be taught at a different grade level"; she "will convene a committee of English teachers and curriculum specialists this spring to review the diary along with scores of other books to develop a reading list".
- COPLAC student project (UMW 2019), https://burn.coplacdigital.org/umw-2019/?p=19 and ?p=238 (opened): school named as Floyd T. Binns Middle School; verbal complaint, "no paper record of this case"; after the backlash the Definitive Edition was "restrict[ed] ... to the library, while keeping the first publication ... in the classroom". Secondary and uncited; the authors found no documents.
- **Store:** US/Culpeper, `challenged` (temporary classroom withdrawal, reversed 1 Feb 2010), year 2010 (a search digest of HNN dates the administrator's decision to November 2009; if we store a start, 2009 is defensible but I did not re-open HNN). Outcome: kept in English classes, possibly at another grade; committee's list not found. Confidence **reported**.

### 9b. Lebanon 2009 — RESOLVED as far as sources go (school remains unnamed)

- **Source opened (digest):** Ynet/Reuters with AFP quotes, 6 Nov 2009, https://www.ynetnews.com/articles/0,7340,L-3801302,00.html : a private English-language school in west Beirut dropped a textbook containing excerpts; school board member **Jimmy Shoufani** told AFP it was dropped after the controversy and asked that the school not be identified; Hezbollah MP Hussein Hajj Hassan criticised the school; Al-Manar asked how long Lebanon would "remain an open arena for the Zionist invasion of education"; lawyer Naim Kalaani claimed the book's use violated the penal code, which journalist Omar Nashabe rejected. JTA 9 Nov 2009 (already in our files) matches.
- A separate October 2009 incident at International College (stickers over textbook pages naming Hezbollah as terrorist) must not be merged with this one.
- **Store:** LB 2009, `restricted` / school-level removal of a textbook, not a state ban; confidence **reported** (wire reports; school unnamed). Text needs no change.

---

## 10. Fahrenheit 451: Bal-Hi edition dates; non-US ban

### 10a. Bal-Hi dates — PARTLY (no support for "1978"; one point in the draft is contradicted)

- Library of America textual note: not reachable. What I opened:
  - American Libraries, "Remembering Ray Bradbury" (report of an ALA panel), https://americanlibrariesmagazine.org/?p=3890 : Jonathan Eller (Center for Ray Bradbury Studies) said Ballantine "issued a high school edition of the book, **with Bradbury's blessing**, that omitted certain words and phrases—99 in all. However, a publishing error led to the high school version replacing the original version in all print runs. As a result, from 1973 to 1979, the only version of Fahrenheit 451 that was printed was the highly edited edition", discovered when a high-school class wrote to Bradbury.
  - Reason, 1 Aug 2022, https://reason.com/2022/08/01/fahrenheit-451/ : "Starting in 1967 ... In 1973, Ballantine began publishing only the Bal-Hi version, and it continued doing so until Bradbury ... complained in 1979."
  - en.wikipedia wikitext quoting Crider, Paperback Quarterly III:3 (Fall 1980), p. 25 ("The censorship began with a special 'Bal-Hi' edition in 1967") and Karolides, Bald & Sova, *120 Banned Books* (2011), p. 488 ("leaving only the expurgated version for sale from 1973 through 1979"; original available again in 1980).
- **Values:** first issued **1967**; expurgated text the only one in print **1973-1979**; Bradbury objected **1979** (his Coda is dated 1979); unexpurgated text back on sale **1980** (Karolides only; "1979" is equally consistent with Eller). **Nothing supports 1978.** Confidence **reported**.
- **Contradiction to fix:** our draft says Bradbury "had not been told". Eller says the school edition was made with his blessing; what he did not know was that it had replaced the trade text. Eller also counts 99 changes and dates the school edition "early 1970s" (as paraphrased by the magazine); Crider/Karolides say 1967 and about 75 passages. Give 1967, avoid a count.

### 10b. Documented non-US ban — STILL OPEN (none found)

- Nothing new. South Africa remains a Wikipedia-only claim with no Gazette entry. Keep "We have found no verified ban outside the United States."

---

## Summary table

| # | Item | Verdict | Row affected | Value to store | Confidence |
|---|---|---|---|---|---|
| 1a | Ulysses AU re-ban | RESOLVED | AU 1941 (new) | announced 18 Sep 1941, Customs Minister Harrison | verified |
| 1b | Ulysses AU 1929-1937 | PARTLY | AU 1929 (new) | 1929 to 1937 | reported |
| 1c | Ulysses AU 1953 end | STILL OPEN | AU 1941 | year_ended 1953 | reported |
| 1d | Ulysses NZ | PARTLY | none | no row; lead: McGill 1991 p. 123, conditional import, "1950" | unverified |
| 1e | Ulysses IE | RESOLVED | none | never Board-banned; customs exclusion order withdrawn 1932 | reported (text only) |
| 2a | BNW AU start | PARTLY | AU 1933 | by early Feb 1933 (Jan 1933 per press) | verified (year) |
| 2b | BNW AU end | PARTLY | AU 1933 | 1937 (18 Mar 1937 unconfirmed) | reported |
| 2c | BNW IE | RESOLVED | IE 1932 | order published 8 Mar 1932; later revoked on appeal, year unknown | verified (year), reported (day) |
| 3a | Catcher IE | STILL OPEN | IE 1951 | 1951, note Sova says 1953 | reported |
| 3b | Catcher Norfolk/Kent/Etobicoke | STILL OPEN | none | do not import | unverified |
| 4 | Zhivago CA | RESOLVED | CA 2019 | challenged, 2018-2019 survey, "antisemitic passages" | verified |
| 5a | Animal Farm PL | RESOLVED | PL | first official edition Alfa 1988; NOWa reprint [1979] | verified |
| 5b | Animal Farm SU first publication | RESOLVED | SU | Rodnik (Riga) 1988 nos. 3-6 | verified |
| 5c | Moscow Book Fair | PARTLY | SU 1977 | 1977 (ALA lineage); 1979 confiscation (Index on Censorship via Watanabe) | reported |
| 6 | Ulysses JP | RESOLVED | 57779 | 1934, volume 2 (後編) only | verified (year, volume); reported (30 May) |
| 7a | Lolita BE | PARTLY | BE 1960 | 15 Feb to 28 Mar 1960 | reported |
| 7b | Lolita AR | RESOLVED | AR 1959 | Res. 7718/1959; Supreme Court 27 Dec 1963 | verified |
| 7c | Lolita ZA | PARTLY | ZA 1959 | end 1982 | verified (1982), reported (1959) |
| 8a | Samuel Green | RESOLVED | US 1857 | 10 years, 14 May 1857; pardon 6 Mar 1862; released 21 Apr 1862 | verified / reported (release day) |
| 8b | Confederate ban | STILL OPEN | US 1852 | no source | unverified |
| 9a | Culpeper | PARTLY | US 2010 | challenged, reversed; committee outcome not found | reported |
| 9b | Lebanon | RESOLVED | LB 2009 | school-level, unnamed school | reported |
| 10a | Bal-Hi | PARTLY | none (context) | 1967; 1973-1979 only expurgated; restored 1979/80 | reported |
| 10b | F451 non-US | STILL OPEN | none | none | n/a |

---

## Proposed edits to the context texts

Sentences are quoted from the 2026-12-15 drafts (the DB was not queried; match them against the published `censorship_context` before applying).

**Ulysses**

1. Quote: "In Australia it was reportedly banned from 1929, freed in 1937, and re-banned in 1941 by the Customs Minister against the censorship board's advice; the restriction was lifted in 1953."
   Replace with: "In Australia it was banned from 1929 and released in 1937; on 18 September 1941 the Customs Minister, Eric Harrison, banned it again after complaints that it was indecent, and the restriction is reported to have ended in 1953."
   Why: the 1941 date and minister are now from a contemporary report; "against the censorship board's advice" is not in the newspaper text I read (it says the complaint went through the censors, who knew of his intention), so it rests on Moore alone; keep it only if Moore is cited for it.
2. Quote: "Ireland never formally banned it, though it stayed effectively unavailable for decades."
   Replace with: "Ireland's censorship board never banned it; a customs exclusion order kept it out until that order was withdrawn in 1932, and it stayed hard to buy for decades."
   Why: Adams (1968). Apply only after a human reads the Adams page (snippet-level here).
3. Quote: "Japan banned the second volume of its translation in 1934."
   No change needed. Source can now be the NDL record R100000002-I028045852 instead of two blogs.

**Brave New World**

4. Quote: "Our database also records a ban in Ireland in 1932. No order, reason or end date has been found, so we give none."
   Replace with: "Ireland's Censorship of Publications Board banned it in 1932; the prohibition order was published on 8 March. The order was later lifted on appeal, in a year we have not established."
5. Quote: "The start date is not settled. Exhibits and some sources say 1932, but the National Archives file and a memorandum of 18 January 1933 point to formal action in January 1933 ..."
   Suggested addition after it: "By 11 February 1933 a London press report already described its importation as forbidden by the Customs Department on the ground of indecency." (Evening Post). No fact changes.
6. Quote: "It was released around 1937, after an Appeal Censor was appointed, although the exact date is not confirmed."
   Keep. Optional source upgrade: Giblin's Platoon p. 141 and Australia's Censorship Crisis (1970). Do not add "18 March 1937" until AustLit C420806 is read.

**The Catcher in the Rye**

7. Quote: "(3) Ireland's censorship system prohibited it in 1951, and it later became a Leaving Certificate text."
   Replace with: "(3) Ireland's censorship board prohibited it in the early 1950s (sources give 1951 or 1953), and it later became a Leaving Certificate text."

**Animal Farm**

8. Quote: "In Poland, copies of an exile edition were reprinted illegally from 1979, and an official Polish edition came only in 1988."
   Keep; now verified. Optional precision: "... reprinted underground from 1979 (first by the Warsaw publisher NOWa), and the first official edition, in a new translation, appeared in Warsaw in 1988."
9. Quote: "It was pulled from display at the 1977 Moscow Book Fair."
   Replace with: "It was reportedly kept from display at the 1977 Moscow Book Fair, and copies were among the Western books confiscated at the 1979 fair."
10. Quote: "In the Soviet Union the novel first appeared in print in 1988, in the Riga magazine Rodnik."
    Keep; now verified (Moskovskie Novosti, 26 June 1988).

**Lolita**

11. Quote: "Buenos Aires banned the Spanish translation in July 1959, and Argentina's Supreme Court confirmed it in 1963."
    Keep. Optional precision: "... in July 1959 (municipal Resolution 7718/1959), and Argentina's Supreme Court confirmed the ban on 27 December 1963."
12. Quote: "A South African list of banned books named it by March 1959; a review committee found it not undesirable in 1982."
    Keep. (A publications committee; the Director of Publications then asked the Appeal Board to add conditions for young readers.)
13. Belgium sentence: keep as is.

**Uncle Tom's Cabin**

14. Quote: "He served about five years and was released on a conditional pardon in March 1862, on condition that he leave the state."
    Replace with: "He was granted a conditional pardon on 6 March 1862, on condition that he leave the state within sixty days, and was released in April 1862 after almost five years in prison."
15. Quote: "Our records also note a claim that the novel was banned across the Confederate states from 1852, but it rests on one general reference work and we have not confirmed it."
    Replace with: delete the sentence (no source at all could be found; Wikipedia no longer carries it).

**The Diary of a Young Girl**

16. Quote: "The district had not followed its own complaint procedure, reversed the decision, and said a committee would review the book under the policy for instructional materials. We could not find the committee's outcome."
    Replace with: "The district had not followed its own complaint procedure and reversed the decision: the superintendent said on 1 February 2010 that the book would stay in English classes, possibly at a different grade, and that a committee of teachers would review reading lists that spring. We could not find the committee's outcome."
17. Quote: "Culpeper County Public Schools in Virginia stopped using the Definitive Edition in early 2010 after a parent complained about some passages."
    Suggested: "... stopped using the Definitive Edition in the 2009-10 school year ..." (the decision is dated to November 2009 in one report I saw only as a digest; the reports are from late January 2010).

**Fahrenheit 451**

18. Quote: "By 1973 only that version was in print, and Bradbury, who had not been told, objected in 1979. The original text returned in 1980."
    Replace with: "From 1973 to 1979 that version was, through a publishing error, the only one in print; Bradbury objected in 1979 when he learned of it, and the original text was restored."
    Why: Eller says the school edition itself had Bradbury's blessing; "1980" rests on Karolides alone.

**Doctor Zhivago**: no text change (Canada is not in the draft). If a line is added: "A Canadian library survey for 2018-2019 records one patron's request to remove the novel for antisemitic passages."

---

## For a human with a browser (short list)

1. AustLit C626169 (Ulysses) and C420806 (Brave New World): dates and NAA item numbers; confirm "released by the Appeal Censor 18.03.1937".
2. Trove: Sun News-Pictorial 20 Sep 1941 (279243716); search Oct 1941 (Evatt/Keane) and 1953 for Ulysses; Argus 28 Jan 1933.
3. Papers Past NA19480108.2.63 (1948 list) and HOG19330130.2.16.
4. Adams (1968), pages around the Ulysses exclusion order and the appendix legend (archive.org loan copy).
5. Irish Times 25 Aug 1967 p. 10 for Catcher (1951 vs 1953).
6. McGill, *The Guardians at the Gate* (1991), p. 123 for New Zealand.
7. Index on Censorship 1979/6 or 1980/1 for the Moscow fair list.
