# Animal Farm (id 8), Lord of the Flies (id 23), Fahrenheit 451 (id 24): verification of round-2 blocks G and H (2026-12-15)

Read-only research. No database or code changes. Source under test: `/Users/ludoraedts/Downloads/classic-books-round-2-primary-source-research-2026-12-15.md`, blocks G and H. Every claim was treated as unverified. All text below is paraphrase of what the pages said. I did not query the DB; DB rows are as listed in the task brief.

## Method and blockers

WebFetch returns a model digest of each page, so wording is close paraphrase, not a quote. The NLI handout was a PDF of images, so I rendered page 6 and read it directly.

Blocked or not readable, and not worked around:
- newspaperarchive.com clipping of 8 May 1987 (WebFetch refused; a curl attempt was denied by the permission classifier and I did not retry). The pass's key Bay County evidence is therefore NOT OPENED by me. I used EdWeek and ALA instead.
- theguardian.com (UAE, 14 Feb 2002): fetch refused and the site returned 403 to the search tool. NOT OPENED. Replaced by Tes (1 Mar 2002) and ALA.
- latimes.com (1 Oct 1995, Irvine): fetch refused. NOT OPENED. Replaced by the Seattle Times reprint of the Orange County Register story (10 Apr 1992), which is an earlier and more direct source.
- chron.com (Conroe 2006): paywall (HTTP 402). NOT OPENED. Only search-engine summaries of secondary coverage.
- search.worldcat.org (Soviet F451, OCLC 7257486): HTTP 403. NOT OPENED. Replaced by the Gorky Media translation study.
- archives.ucl.ac.uk (Book-of-the-Month Club telegram), psupress.org (Leab), wbc.poznan.pl, vons.cz PDF (404), scmp.com (403), pen.org (403), mypanhandle.com (403), boingboing.net (403), eprints.soton.ac.uk Wieszczek thesis (403): not opened.
- Where a claim rests on a search-engine summary only, it is marked "snippet only".

## Part A. Animal Farm

### A1. Verdict table: claims in the pass

| # | Claim | Verdict | What the page says | URL opened |
|---|---|---|---|---|
| 1 | UK: Ministry of Information pressure, 1944 | PARTLY | Orwell's preface ("The Freedom of the Press") says four publishers refused the book. One publisher accepted it, then consulted the MOI. His letter says the book might be regarded as highly ill-advised to publish at the present time, and that it would be acceptable if it dealt with dictators generally rather than only Russia. The page does not name the publisher (so "Cape" is not on this page), does not date the letter, and says the central idea dates to 1937 and the text was written around the end of 1943. Orwell suggests the "pigs as ruling caste" objection may have come from the MOI. Cape is named in Wikipedia (secondary, citing Leab 2007 and Cape's letter to Moore), which also says Secker & Warburg agreed in July 1944 and published 17 Aug 1945, delayed by paper shortage and reluctance to offend an ally. "1944" for the advice is plausible but not dated on the primary page | orwellfoundation.com/.../the-freedom-of-the-press/ ; en.wikipedia.org/wiki/Animal_Farm |
| 2 | US publishers refused 1945-46; Harcourt published Aug 1946 | PARTLY | The preface page names no American publisher refusing the book (it mentions an American publisher withdrawing Trotsky's Stalin biography, irrelevant). Wikipedia says several US publishers rejected it, some for being "too short", others on political grounds, and that Harcourt, Brace published it. Wikipedia's fetched digest gave "January 1946" for Harcourt, which conflicts with the pass's Aug 1946 (and with Brown: US edition "a year later" than 1945). Date discrepancy unresolved. UCL telegram and Leab not opened | orwellfoundation.com page; en.wikipedia.org/wiki/Animal_Farm; library.brown.edu/exhibits/archive/orwell/leab.html |
| 3 | Ukrainian DP edition seized in Germany, 1947 | CONFIRMED as reported (retrospective accounts only) | UIL: about 5,000 copies printed in Munich, about 2,000 survived; American soldiers stopped and searched a truck from Munich and the seized copies were handed to Soviet repatriation authorities and destroyed. The article gives no date for the seizure, no document or witness, and varying copy numbers (1,500 to 5,000). Brown/Leab: Orwell wrote a preface for the 1947 Munich edition for DP camps; about 2,000 copies were distributed, and American military authorities seized the rest and handed them to Soviet repatriation officials. Wikipedia repeats it without date. So: authorities = US military, copies passed to Soviet repatriation officers; evidence = Orwell's own statement as relayed by Leab. The seizure date is NOT established (the edition is 1947; the pass's "1947" for the seizure is an inference) | uil.org.uk/george-orwell-and-the-ukrainian-refugees-the-untold-story-of-animal-farm/ ; library.brown.edu/exhibits/archive/orwell/leab.html |
| 4a | Czechoslovakia: 1946 edition | CONFIRMED | Karp: Czech translation (Farma zvířat, Kober, Prague, tr. Jiří Havelka, illus. Marcel Pokorný) published before Christmas 1946, cover says 5,000 copies, first translation into any language; reviews in Československý východ (Christmas 1946) and Národní obroda (31 Jan 1947) | orwellsociety.com/animal-farm-a-czech-discovery/ |
| 4b | Official obstruction of distribution 1946-47 | PARTLY | Karp says the book seems to have vanished from circulation during 1947. His only evidence of obstruction is Orwell's letter to Leonard Moore of 17 Dec 1947 (a Czech inquiry whether the book targeted dictatorship generally or Russia, plus Orwell's remark that it could not be openly published in any Iron Curtain country until the map changes). Karp states this is the only confirmation and calls the rest inference. Permission records for 1945-49 are described as lost or unavailable. A CWGO footnote (citing Willison) says the Czech authorities banned the translation; Karp reads that as meaning it was never published, which his own findings contradict | same Karp URL |
| 4c | Post-1948 ban | PARTLY | Karp: after the February 1948 coup private publishers (including Kober) were closed; from 1952 libraries were purged (about 27.5 million books destroyed, per Čulík 2001) and Orwell was among banned authors. He does NOT cite a dated list naming Animal Farm. Separately, Wikipedia's "List of books banned by governments" says "banned 1948, unbanned 1968" with footnote [118] that I could not read; the 1968 end date appears nowhere else. Not importable | same Karp URL; en.wikipedia.org/wiki/List_of_books_banned_by_governments |
| 4d | Samizdat 1976 (Drozd, Auroboros), job loss | CONFIRMED as reported by Karp, no underlying source | Karp: in 1976 Miroslav Drozd translated and typed 8-12 copies of Zvířecí farma and Nineteen Eighty-Four; the 1946 edition also reappeared as typed samizdat in the 1970s; Drozd and three supporters lost their jobs at the Institute of Technical and Economic Information, no date given; Drozd then worked in a warehouse until 1989. No source cited for any of these | same Karp URL |
| 4e | Vacek prosecution | NOT FOUND / not book-specific | Karp spells the name "Vacko", says he was sentenced in 1986 to 18 months for samizdat involvement and that distributing Animal Farm was one of his offences. No source cited. The VONS PDF URL in the pass returned 404 for me. A Memory of Nations profile (via search, snippet only) says Eduard Vacek (b. 1947, Teplice) spent one year in prison and sat in the Czech parliament 1990-92; it does not tie the conviction to Orwell. Do not treat as book-specific | orwellsociety.com Karp; vons.cz (404); pametnaroda.cz/en/vacek-eduard-1947 (snippet only) |
| 5 | Poland: 1979 underground edition | PARTLY | Kórnik/PAN record: Folwark zwierzęcy, tr. Teresa Jeleńska, illus. Andrzej Krauze, publisher "Niezależna Oficyna Wydawnicza", place and year both in square brackets ([Warszawa], [1979]), 104 pp, reprint note "Przedr. z: Londyn: Odnowa, 1974". The record itself never uses "drugi obieg"; year and place are cataloguer's inference. Brown/Leab: Jeleńska's translation first appeared in London in 1947 for the League of Poles Abroad; later editions 1956 (Radio Free Europe), 1974, 1984; at least three clandestine editions in Poland before 1985. pl.wikipedia: from 1979 independent publishers reprinted it; first official domestic edition 1988; says it was banned by censorship almost until 1989; none of this is footnoted. Not found: any GUKPPiW order, any 1948 Polish start, any Polish ban instrument | platforma.bk.pan.pl/pl/search_results/1052094 ; library.brown.edu/.../leab.html ; pl.wikipedia.org/wiki/Folwark_zwierzęcy |
| 6 | UAE 2002 school ban | CONFIRMED (Guardian itself NOT OPENED) | Tes, 1 Mar 2002: the Ministry of Education and Youth banned Animal Farm, A Town Like Alice and Harry Potter and the Philosopher's Stone in private schools; 126 books in total; Ali Mehad Al Suwaidi, an under-secretary, said private schools must have book contents cleared by the ministry; no specific reason given for Animal Farm (Tes speculates pigs). ALA classics list: 2002, UAE Ministry of Education banned it with 125 other titles for content contradicting Islamic and Arab values (alcohol, pigs, "indecent images"). Search snippet only: Gulf News reports a ministry circular listing Animal Farm and Genesis. Scope = private schools, not nationwide, commercial sale not tested by me | tes.com/news/animal-farm-out-bounds-pupils ; ala.org/bbooks/frequentlychallengedbooks/top10?embed=true (offset 100000) |
| 7 | Ireland (NLI handout p.6) | PARTLY | I rendered p.6. A matching exercise headed "BANNED: Above are books that were banned in Ireland over the years" shows six covers, among them Animal Farm (a Penguin Readers cover), Brave New World, The Catcher in the Rye, The Well of Loneliness, The House of Gold and The Country Girls trilogy. Description 4 reads "Government satire and critique of communism was viewed as destabilizing" (the matching key is not given). No date, no board, no register number. The handout is an institutional statement only. Searches found no register entry, and the Irish statute site and UCC repository were blocked/unfound. The handout's other entries are real Irish bans, so the NLI claim is credible but unverified. The pictured edition is not evidence about the edition banned | nli.ie/sites/default/files/2024-03/censorship-resource-and-activity.pdf (page 6 rendered as image) |
| 8 | Bay County FL 1987: Animal Farm among 64 titles, category 3 | PARTLY (pass's own sources not opened; confirmed by ALA instead) | The newspaperarchive clipping was not opened. EdWeek (20 May 1987): the board banned I Am the Cheese and adopted a policy barring more than 60 other books; teachers at two high schools had submitted a list of 67 books; titles named include Shakespeare, Hemingway, Fitzgerald, Dickens; EdWeek does NOT mention Animal Farm. It names Fahrenheit 451 as a banned book. Federal suit filed 12 May 1987 in Pensacola by more than 40 plaintiffs (plaintiffs' lawyer Pamela Dru Sutton, People for the American Way backing; defendants the board, Hall and the Mowat principal). The article reports no ruling. ALA classics list: Animal Farm was banned by the superintendent from middle and high schools in Panama City, Bay County; after 44 parents sued, the board reinstated it with 64 other banned books. Political Librarian (Fall 2024, first-person local account): "thanks to public outcry, national ridicule, and class action lawsuits the school board capitulated" and decision power was returned to individual schools. So: no court ruling found; outcome = administrative reversal. Exact date of reinstatement NOT found; "7 May 1987" for the start comes from the unopened clipping | edweek.org/education/federal-suit-challenges-bannings-policy-in-florida-district/1987/05 ; edweek.org/ew/articles/1987/05/20/3-34ban.h06.html ; ALA (above) ; journals.library.wustl.edu/pollib/article/8949/galley/25729/view (PDF) |

### A2. Real sources for or against our DB rows

| DB row | What I found | Verdict |
|---|---|---|
| SU 1945 | No document dated 1945. Soviet non-publication: first Soviet publication was the journal Rodnik (Riga), issues 3-6 of 1988, tr. Ilan Polotsk, with a Latvian version in Avots (fantlab bibliography, not a primary source; fantlab lists no earlier Soviet periodical). An Orwell-in-Russia article (mel.fm) says it was not published until perestroika; a Gorky Media piece is cited there but I did not open it. ALA: suppressed from display at the 1977 Moscow International Book Fair. No Glavlit order or spetskhran record found. Emigre Russian edition (Frankfurt, Possev, 1950) per Brown. | NOT FOUND for a 1945 start. Supported: "not published in the USSR until 1988" (secondary) and "1977 Moscow Book Fair suppression" (ALA). No formal ban instrument |
| CN 1949 | No 1949 ban found. Search digests only: first Chinese translation 1948 (Commercial Press, per Chinese Wikipedia as quoted by History News Network; a 2007 Translation Quarterly article ties the Li Qichun version to Liang Shiqiu); book sold on the mainland; a Beijing publisher warned in 2000 over excerpts (2002 AP-style report); 2018 online posts censored but book still on sale 2019 (Wikipedia citing The Atlantic). Taipei Times and a Keating essay claim a 2018 formal ban, contradicted by the Atlantic-based account. | NOT FOUND for 1949; partly CONTRADICTED (book on sale). Snippet only |
| CU 1959 | Popular sources (Mental Floss, culture sites) say "banned in Cuba, copy burned" with no date, no instrument, no primary source. | NOT FOUND |
| VN 1945 | RFA Vietnamese (15 Mar 2013) opened: the book was published in Vietnam in 2013 by the Writers' Association publisher with Nhã Nam (about 2,000 copies, title "Chuyện ở nông trại"); online rumours of a recall; copies vanished from shops; RFA could not reach the publisher, confirm any order, or identify who issued one. The article mentions no earlier ban. A 1945 ban is therefore not found; the 2013 episode is an unconfirmed recall. | NOT FOUND (1945); 2013 episode = lead only |
| MY 1989 | Searches for a KDN gazette notice or Malaysian press found nothing. | NOT FOUND |
| BG 1947, RO 1947, LY 1945 | Nothing. Searches for first legal Bulgarian or Romanian editions returned no usable source; Libya search returned a database page (Voidly) listing six unnamed banned titles, no Orwell. The Czech edition of 1946 is the earliest translation known; 1947 or 1945 start dates for these countries are not supported. | NOT FOUND. Recommend downgrade or removal |
| PL 1948 | No 1948 Polish start found. London emigre edition 1947; censorship until about 1988 stated unsourced by pl.wikipedia; underground editions from 1979. | Start year NOT FOUND; end about 1988 (unsourced) |

### A3. Own research: bans nobody listed

| Lead | Finding | Status |
|---|---|---|
| Moscow International Book Fair 1977 | ALA: suppressed from display, no reason given. Opened ALA entry | Usable (restricted, ALA only) |
| Kenya 1991 | Government banned a Swahili stage play, Shamba la Wanyama, based on Animal Farm (writer Cleophas Malala per The Star 2025 opinion piece; ban dated Feb 1991). This is a play, not the book. Search snippets only | Not a book ban; do not import |
| Zimbabwe | Hitchens quoted on a blog listing Zimbabwe among places it was banned. No primary source | NOT FOUND |
| Yugoslavia | No evidence of a ban; a Belgrade BIGZ edition 1985 (search snippet) suggests open circulation | NOT FOUND |
| Kuwait, Iran, Pakistan, Turkey, Albania, North Korea | Only generic listicle claims ("banned in Islamic countries", "North Korea") with no source. Not importable | NOT FOUND |
| Russia / Belarus today | No evidence the book is on the Russian Federal List of Extremist Materials; Belarus nothing (snippet only) | NOT FOUND |
| South Africa | A Rhodes University exhibition (Grocott's, 2025) reportedly includes Animal Farm among apartheid-era banned books, but my fetch of that page failed (HTTP 500) so I could not read the context. Search snippet only. No Publications Control Board entry found | LEAD, unverified |
| Wisconsin 1963, New York 1968, DeKalb County 1979-82 | ALA entries (John Birch Society objection to "masses will revolt"; NY State English Council "problem book"; survey objecting to political theories). Challenges or surveys, no removal stated | Challenge-level only |
| Czechoslovakia 1948-68 | Wikipedia list only, footnote unreadable | Not importable |

### A4. Animal Farm: Safe to import as a ban row

| Country | Years | Action | Authority | Source URLs | Confidence |
|---|---|---|---|---|---|
| United States (Bay County, FL schools) | start 1987 (exact date unverified; the pass's 7 May 1987 is from a clipping I could not open); reinstated later in 1987 per ALA, month not found | banned (school classroom/library use), reversed | Superintendent Leonard Hall; school board | ALA classics list (top10?embed=true, offset 100000); EdWeek 20 May 1987 (suit only) | Medium. ALA is the only opened source naming Animal Farm |
| Soviet Union (Moscow International Book Fair) | 1977 | restricted (suppressed from display) | Fair authorities, unspecified | ALA classics list | Medium-low; ALA only, no original |
| United Arab Emirates (private schools) | 2002 | banned (schools only) | Ministry of Education and Youth | tes.com/news/animal-farm-out-bounds-pupils ; ALA | Medium-high |
| Germany, Allied occupation zone (Ukrainian-language edition, Munich) | 1947 (edition year; seizure date unknown) | restricted / seized (single edition, not the work) | US military authorities, copies passed to Soviet repatriation officials | uil.org.uk article; library.brown.edu/.../leab.html | Medium. Retrospective, no document; flag as "edition-specific" |

### A5. Animal Farm: Safe correction of existing DB row

- UAE 2002: keep year; set scope to private schools (Ministry of Education and Youth); not a nationwide or commercial ban.
- Poland 1948: start year not supported by anything opened. Safest wording is "kept out of official publication in communist Poland until about 1988 (unsourced); underground editions from 1979". If a year must be shown, do not show 1948.
- Soviet Union 1945: start year not supported; the supportable fact is "first Soviet publication 1988". Treat 1945 as unverified.
- Vietnam 1945: not supported; unverified.
- Bay County: ALA says it was reinstated, so the US school row should carry an end/reversal (1987) and an "action: banned, reversed" flag.

### A6. Animal Farm: Not importable

UK 1944 (informal advice and private refusal, not a ban); US publisher refusals (private); Czechoslovakia 1946-47 obstruction (single letter), post-1948 ban (no dated entry naming the title), 1976 samizdat and job losses (no source), Vacek prosecution (not book-specific); Poland 1948 start; Ireland (NLI handout only, no date or register); Cuba, China 1949, Malaysia 1989, Bulgaria, Romania, Libya, Vietnam 1945 (no source); Kenya 1991 (a play); Zimbabwe, Yugoslavia, Kuwait, Iran, Pakistan, Turkey (no source); South Africa (page unreadable); Wisconsin/NY/DeKalb (surveys).

### A7. Context draft for the book page, Animal Farm (about 190 words)

Orwell wrote *Animal Farm* in 1943-44, and four publishers turned it down. [1] One of them had accepted it, then consulted the Ministry of Information and withdrew, calling the book highly ill-advised to publish at the present time. [1] Secker & Warburg published it in August 1945. [2] In 1947 a Ukrainian edition was printed in Munich for refugees in displaced-persons camps. Orwell wrote its preface, and the American military seized much of the print run and handed it to Soviet repatriation officials. [3] A Czech translation appeared in Prague in 1946 but seems to have vanished from circulation within a year. [4] In Poland, copies of an exile edition were reprinted illegally from 1979, and an official Polish edition came only in 1988. [5] In the Soviet Union the novel first appeared in print in 1988, in the Riga magazine Rodnik. [6] It was pulled from display at the 1977 Moscow Book Fair. [7] In 2002 the United Arab Emirates barred it from private schools. [8] In 1987 a Florida superintendent removed it from Bay County schools; it was reinstated after parents sued. [7]

Sources: [1] orwellfoundation.com/.../the-freedom-of-the-press/ ; [2] en.wikipedia.org/wiki/Animal_Farm ; [3] library.brown.edu/exhibits/archive/orwell/leab.html and uil.org.uk (...untold-story-of-animal-farm) ; [4] orwellsociety.com/animal-farm-a-czech-discovery/ ; [5] platforma.bk.pan.pl/pl/search_results/1052094 and pl.wikipedia.org/wiki/Folwark_zwierzęcy ; [6] fantlab.ru/work9633 ; [7] ALA classics list; [8] tes.com/news/animal-farm-out-bounds-pupils and ALA.

Human check needed: "four publishers" is from the preface, but "one of them had accepted it" is the preface's own wording and "Secker & Warburg, August 1945" is Wikipedia only. "Official Polish edition in 1988" is pl.wikipedia, unfootnoted: verify before publishing. "In 1988 in Rodnik" rests on a bibliography, not the magazine itself. "Seems to have vanished" is Karp's inference. The "Seized much of the run" is Orwell's account as relayed by Leab, no document.

## Part B. Lord of the Flies

### B1. Verdict table

| # | Claim | Verdict | What the page says | URL opened |
|---|---|---|---|---|
| 1 | Australia 1980 (our row) | NOT FOUND | No Australian Customs, state education, or press source found. Search digests only: Australian customs censorship was wound down in the early 1970s, which makes a 1980 customs ban unlikely. The Allen and Unwin reading notes and general pages mention no ban. I could not open Trove or NAA (not attempted: blocked in the previous pass). The row has no source I can find | none (searches only) |
| 2 | Toronto 1988: recommendation, retained | CONFIRMED | ALA list: on 23 June 1988 a Toronto Board of Education committee ruled the novel racist and recommended removal from all schools, citing a racial slur and portrayal of Black people. Canadian School Libraries journal: parents on the Race Relations Committee recommended withdrawal from all Toronto high schools; the board kept the book but circulated the concerns to teachers. Committee minutes not opened | ala.org/bbooks/frequentlychallengedbooks/top10?embed=true ; journal.canadianschoollibraries.ca/censors-are-targeting-schools-hardly-new-but-deeply-troubling/ |
| 3 | US 1974 Dallas ISD; 1981 Sully Buttes SD; 1981 Owen NC | CONFIRMED as challenges (ALA only) | ALA: 1974 Dallas ISD high-school libraries, challenged; 1981 Sully Buttes High School, challenged; 1981 Owen High School NC, challenged as "demoralizing inasmuch as it implies that man is little more than an animal". No outcomes stated in any entry. The LA Times 1988 item was not opened | ALA list (offset 100000 view); research.gfcmsu.edu/bannedbooks/ChallengedClassics (mirror) |
| 4 | USSR 1969 serial, 1981 book | CONFIRMED (not a ban) | Russian State Library for Youth page: 1969 serial in five issues of Vokrug sveta, tr. Vladimir Telnikov, not reprinted; first standalone book 1981, tr. Elena Suritz. No mention of censorship or cuts | f-navigator.rgub.ru/?p=1090 |

### B2. Own research

- More ALA entries not in the DB or the pass: 1983 Marana AZ High School (inappropriate reading assignment, outcome not stated); 1984 Olney TX ISD (excessive violence and bad language, outcome not stated); 1992 Waterloo IA schools (profanity, sexual passages, statements held defamatory to minorities, God, women and people with disabilities, outcome not stated); 2000 Bloomfield NY (challenged for ninth-grade accelerated reading list, retained). All challenge-level. Source: ALA list, mirror research.gfcmsu.edu.
- Canada 2021: Boing Boing (search snippet; page returned 403), True North and Rebel News reports (snippets) say the Ottawa-Carleton District School Board removed it from its English curriculum after an equity advisory committee heard a student complaint. Boing Boing itself notes it is unclear from the board report what was decided. No board minutes, CBC or Ottawa Citizen coverage found. LEAD only; check OCDSB minutes before importing.
- UK, Ireland, New Zealand, South Africa, Singapore: searches found no title-specific action. Not found.
- US 2021, 2023, 2025 DB rows: not examined in this pass.

### B3. Lord of the Flies: Safe to import as a ban row

| Country | Years | Action | Authority | Source URLs | Confidence |
|---|---|---|---|---|---|
| Canada (Toronto) | 1988 (recommendation 23 Jun; outcome: retained) | challenged (committee recommended removal; not carried out) | Toronto Board of Education committee | ALA list; journal.canadianschoollibraries.ca | High as a challenge |
| United States (Dallas ISD TX) | 1974 | challenged | school district | ALA list | Medium (ALA only, no outcome) |
| United States (Sully Buttes HS SD) | 1981 | challenged | school | ALA list | Medium |
| United States (Owen HS NC) | 1981 | challenged | school | ALA list | Medium |
| United States (Marana AZ HS) | 1983 | challenged | school | ALA list | Medium |
| United States (Olney TX ISD) | 1984 | challenged | district | ALA list | Medium |
| United States (Waterloo IA) | 1992 | challenged | schools | ALA list | Medium |
| United States (Bloomfield NY) | 2000 | challenged, retained | school | ALA list | Medium |

### B4. Safe correction of existing DB row

- Australia 1980: no source found. Recommend marking unverified and not showing it as a ban; if kept, do not present it as customs action (customs list was effectively dismantled by then, per a search digest).
- US 1974 and 1981: label as challenges unless the DB already uses "challenged".

### B5. Not importable

Australia 1980; Ottawa-Carleton 2021 (needs board record); USSR 1969/1981 (publication, not ban); any UK/Ireland/NZ/SA/Singapore case.

### B6. Context draft, Lord of the Flies (about 150 words)

William Golding's novel has been challenged far more often than it has been removed. The American Library Association lists challenges in Dallas school libraries in 1974, at high schools in South Dakota and North Carolina in 1981, and in Arizona, Texas and Iowa in the 1980s and 1990s. [1] The North Carolina complainants called it demoralizing because it suggests that humans are little more than animals. [1] In 1988 a Toronto Board of Education committee, after complaints about a racial slur, recommended removing the book from all the city's schools. [1] The board kept it but circulated the parents' concerns to teachers. [2] In 2000 a New York school retained it on a ninth-grade reading list after a challenge. [1] The Soviet Union did not bar it: a Russian translation ran as a magazine serial in 1969, and a book edition followed in 1981. [3] We have not found evidence of a ban in Australia or elsewhere.

Sources: [1] ALA classics list, ala.org/bbooks/frequentlychallengedbooks/top10?embed=true ; [2] journal.canadianschoollibraries.ca/censors-are-targeting-schools-hardly-new-but-deeply-troubling/ ; [3] f-navigator.rgub.ru/?p=1090.

Human check needed: the last sentence is a statement of absence, not a fact; cut it if the Australia 1980 row stays in the DB. The 1988 sentence blends ALA (committee, slur) and CSL (parents, retained).

## Part C. Fahrenheit 451

### C1. Verdict table

| # | Claim | Verdict | What the page says | URL opened |
|---|---|---|---|---|
| 1 | Bay County FL 1987 | PARTLY | EdWeek (20 May 1987) opened: Fahrenheit 451 is described as one of the banned books; the board had banned I Am the Cheese and adopted a policy barring more than 60 other books; suit filed 12 May 1987. Wikipedia (secondary, page text read at the 100,000-character cut): Bay County gave F451 "third tier" status under a classification system, requiring removal for vulgarity; after a class-action suit, media attention and student protests the board dropped the tier system. The ALA list has NO Fahrenheit 451 entry (and no Fahrenheit 451 section at all). The pass's "7 May 1987, category 3, 64 works" comes from the clipping I could not open. The suit's final result is not found | edweek.org/education/federal-suit-challenges-bannings-policy-in-florida-district/1987/05 ; en.wikipedia.org/wiki/Fahrenheit_451 |
| 2 | Irvine CA 1992 blacked-out copies | CONFIRMED (pass's LA Times 1995 not opened) | Seattle Times, 10 Apr 1992 (Orange County Register story): at Venado Middle School, teacher Joan Dann gave gifted eighth-graders copies printed in 1986 with mostly profanity ("hell", "damn") blacked out; students said she had earlier asked classes to cross out words themselves; after the paper called, officials said the censored copies would no longer be used; principal Bob Bruce said books should not be marked out; superintendent David Brown said it would not happen again. This was a teacher's expurgation, not a board ban | archive.seattletimes.com/archive/19920410/1485728/damn-eighth-graders-get-burning-example-of-censorship |
| 3 | Conroe TX 2006 | PARTLY (Chronicle not opened; snippet only) | Search digests: parent Alton Verm filed a request for reconsideration (daughter at Caney Creek High School), during Banned Books Week 2006; the board kept the book. Vote count and date not found in any opened page. Wikipedia places a 2006 Texas case in Montgomery County and does not name Conroe. Challenge, retained | chron.com (402, not opened) ; search digests |
| 4 | Soviet edition 1956 | CONFIRMED (WorldCat 403) | Gorky Media: the 1956 translation by Tatyana Shinkar (real surname Pelts), published by the Foreign Literature publishing house, was the first Russian translation; reprints in 1964 and 1965 use the same text. The article reports no abridgement by Shinkar (it criticises smoothing of images, not cuts) and states flatly that the novel was not censored in the USSR. So "cut?" = no evidence of cuts; the pass's inference that the edition refutes blanket non-publication is correct | gorky.media/context/annotatsii-k-perevodam-451-gradus-po-farengeitu-reya-bredberi |
| 5 | Bal-Hi edition | CONFIRMED (not a ban) | Wikipedia: Ballantine's high-school "Bal-Hi" edition from January 1967 removed "hell", "damn", "abortion", changed two incidents and about 75 passages; by 1973 only the expurgated text was in print; Bradbury objected in 1979 after a friend showed him a copy; original text returned in 1980; his 1979 Coda says about seventy-five sections were quietly changed. University of Otago exhibition page: the 1967 Ballantine school edition removed two minor incidents and words such as "hell", "damn", "abortion", and Bradbury demanded full text be restored | en.wikipedia.org/wiki/Fahrenheit_451 ; otago.ac.nz/library/exhibitions/bannedbooks |
| 6 | Non-US bans | NOT FOUND | Wikipedia's lead says the book was censored in apartheid South Africa, citing a 2023 article in The Polis; a later statement says it "was burned along with thousands of banned publications between the 1950s and 1970s" with a footnote I could not read. I found no Publications Control Board or Government Gazette entry. Searches for Ireland, Australia, China, India and the Eastern bloc found nothing | en.wikipedia.org/wiki/Fahrenheit_451 (secondary) |

### C2. Own research

- South Africa: the only lead (Wikipedia, with weak citation). Check the Publications Control Board lists (Government Gazette 1963-94) before importing.
- Ireland, Eastern bloc: nothing found.
- Other US cases from Wikipedia not examined by me; the DB's 2023 and 2025 rows were not tested.

### C3. Fahrenheit 451: Safe to import as a ban row

| Country | Years | Action | Authority | Source URLs | Confidence |
|---|---|---|---|---|---|
| United States (Bay County FL schools) | 1987 (start day unverified) | restricted (removal from classroom use under the tier system; reversed after suit) | Superintendent Leonard Hall; school board | edweek.org (20 May 1987); Wikipedia for the tier detail | Medium. ALA does not list it |
| United States (Irvine CA, Venado Middle School) | 1992 | restricted (expurgated copies; discontinued) | teacher / school | Seattle Times 10 Apr 1992 | High for the event, but the action is altering copies, not banning |
| United States (Conroe/Montgomery County TX) | 2006 | challenged, retained | school board | not opened | Low-medium; do not import until Chronicle or Courier is read |

### C4. Safe correction of existing DB rows

- Irvine 1992: change action type to restricted/expurgated (copies blacked out by a teacher, discontinued the same year). Source: Seattle Times 1992.
- Add Bay County 1987 as a separate F451 row; do not call it a Florida-wide ban.
- No change needed for the claim that the Soviet Union banned it: DB has no such row; the Soviet 1956 edition is evidence against one.

### C5. Not importable

Conroe/Montgomery 2006 until the board record or Chronicle is read; South Africa; Bal-Hi (publisher expurgation 1967-80, a context fact, not a ban); any Soviet or non-US ban.

### C6. Context draft, Fahrenheit 451 (about 175 words)

Ray Bradbury's novel about book burning has itself been cut and challenged. From January 1967 his publisher, Ballantine, sold a school edition that removed words such as "hell", "damn" and "abortion" and altered two scenes. [1] By 1973 only that version was in print, and Bradbury, who had not been told, objected in 1979. The original text returned in 1980. [1] In 1987 the Bay County, Florida school board was sued over book removals that included Fahrenheit 451. [2] In Irvine, California, in 1992 an eighth-grade teacher handed out copies with profanity blacked out; after a newspaper asked about it, school officials said the copies would no longer be used. [3] In the Soviet Union a Russian translation was published in Moscow in 1956, and a recent study of its translators says the book was not censored there. [4] We have found no verified ban outside the United States.

Sources: [1] en.wikipedia.org/wiki/Fahrenheit_451 ; otago.ac.nz/library/exhibitions/bannedbooks ; [2] edweek.org/education/federal-suit-challenges-bannings-policy-in-florida-district/1987/05 ; [3] archive.seattletimes.com/archive/19920410/1485728/... ; [4] gorky.media/context/annotatsii-k-perevodam-451-gradus-po-farengeitu-reya-bredberi.

Human check needed: Bal-Hi dates rest on Wikipedia plus the Otago exhibit (no publisher record read). The Bay County sentence says "were sued over removals that included F451": the suit concerns the policy and EdWeek calls F451 "one of the banned books", but the exact status of F451 (tier 3 classroom removal) comes from Wikipedia. "Not censored in the USSR" is one author's statement (Gorky Media), not an archive finding. The last sentence is a statement of absence.

## Summary of open items

1. Animal Farm and Bay County: obtain the 8 May 1987 clipping (or Panama City News Herald, ALA Newsletter on Intellectual Freedom mid-1987) to settle the exact start date and the reinstatement date.
2. Animal Farm in Ireland: look in the Register of Prohibited Publications (Dept. of Justice) or Carlson, "Banned in Ireland" (1990) for a title entry; the NLI handout alone does not give a date.
3. Soviet first-publication detail: read Rodnik 1988 nos. 3-6 or a library catalogue record rather than fantlab.
4. UAE: read the Guardian 14 Feb 2002 page (blocked here) and Gulf News circular if a source for the 126-title list is wanted.
5. Lord of the Flies Australia 1980 and Ottawa-Carleton 2021: NAA/Trove and OCDSB minutes respectively.
6. Fahrenheit 451 South Africa: Publications Control Board lists; Conroe 2006: Houston Chronicle (paywalled) or the board minutes.
