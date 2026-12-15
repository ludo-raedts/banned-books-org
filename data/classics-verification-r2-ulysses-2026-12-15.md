# Ulysses (book id 52): verification of two LLM passes plus own research (2026-12-15)

Read-only. No database or code changes. Inputs: block F of `classic-books-round-2-primary-source-research-2026-12-15.md` ("pass A") and `task-f-ulysses-findings.md` ("pass B"). Every claim was treated as unverified. All text below is paraphrase unless in quotation marks. DB rows were read with a read-only REST GET.

## Method and blocked pages

WebFetch returns model digests, so for PDFs I saved the file and read the text with pdftotext. I did not try to get around any block.

- Blocked, no text obtained: Trove (both 1941 articles, Anubis "access denied"), Justia (403, both US judgments), famous-trials.com (403), newyorker.com (fetch refused), Papers Past (JavaScript shell, empty), Christchurch bibliocommons list (empty), NAA blog (403), web.archive.org (refused), Atlantis journal (403), EBSCO (DNS). Maclean's archive page returned 404 when opened directly; I only have a search-engine digest of it.
- Trove headlines and dates (not article text) are known from search-result titles: Courier-Mail 19 Sep 1941, "'ULYSSES' BANNED AFTER 20 YEARS"; Sun News-Pictorial 20 Sep 1941, "BAN ON JOYCE'S ULYSSES - Blasphemous, Obscene, Says Minister". Pass B's quotes from them are therefore search snippets, not opened pages.
- Mislabel in pass A: the "ANU Australian Dictionary of Biography entry" is in fact the Joyce entry of Barry Jones's *Dictionary of World Biography* (press-files.anu.edu.au, section J). It is not the ADB.

## Verdict table

| # | Claim (source pass) | Verdict | What the page actually says | URL opened |
|---|---|---|---|---|
| a1 | AU: Commonwealth censor banned Ulysses 1929, brief intermission 1938, formally lifted 1953 (A, Molloy) | PARTLY | Molloy, La Trobe Journal 107, in one sentence at p.~75 (footnote 19 not in the extracted text): the Commonwealth censor banned it in 1929, with a brief intermission in 1938, not formally lifted until 1953. No primary cited. | slv.vic.gov.au Molloy PDF (read via pdftotext) |
| a2 | AU: "ANU ADB" says lifted 1937, reimposed 1941, free 1953 (A) | PARTLY | Barry Jones, Dictionary of World Biography, Joyce entry: Australia lifted its ban in 1937, reimposed in 1941, and "in theory" it became freely available only in 1953. The same entry says Dubliners was banned 1929-33 (a different book, which may explain the 1929 confusion). | press-files.anu.edu.au/.../J.xhtml (fetched, text extracted) |
| a3 | AU: Minister for Customs banned it 19 Sep 1941 after 20 free years (B; Trove 41953554, 279243716) | PARTLY | Trove blocked. The 1941 reimposition by the Minister is CONFIRMED by three scholarly sources (below). The "freely available for 20 years" wording (Courier-Mail headline) is contradicted by Moore and Jones, who date a prior ban to 1929-1937. Headline "after 20 years" is most plausibly loose press counting from publication in 1922; not resolvable without the article text. | trove (blocked); see a4-a6 |
| a4 | AU 1941: Moore, "The Totally Incredible Obscenity of Letty Fox" | CONFIRMED (secondary, scholarly) | Under s.52(c) of the Customs Act the Minister could ban by proclamation; in 1941 E. J. Harrison used it to re-prohibit Ulysses, reversing the 1937 decision of the Literary Censorship Board (cites L. H. Allen papers; Coleman pp.30-31). | openjournals.library.sydney.edu.au/JASAL/article/download/9661/9549 |
| a5 | AU 1941: Moore, "Censorship Is", AHR 54 (2013) | CONFIRMED (secondary) | The Board was advisory only; its decisions were overturned in notable cases including the rebanning of Ulysses in 1941 after complaints from a Sydney bishop. | australianhumanitiesreview.org/wp-content/uploads/2015/10/AHR54_3_Moore.pdf |
| a6 | AU full chronology: Barry Jones, Tintean 2017 | PARTLY (one secondary, no primary) | Banned 1929 to 1937. In Sept 1941 Eric Harrison, Customs Minister in the Fadden government, reimposed it against the Censorship Board's recommendation. Three weeks later the government fell; new Attorney-General H. V. Evatt lifted the ban but kept the book on restricted circulation, which was not reversed until 1953. | tintean.org.au/2017/07/06/1904-and-all-that-barry-jones-on-james-joyce/ |
| a7 | AU 1929 start has a primary | NOT FOUND | No page I could open shows a 1929 Customs decision for Ulysses. 1929 rests on Molloy, Jones and a blog (mountainsrivers.com, no sources, says 1929-1937 banned, 1941-1953 restricted). Nicole Moore's NAA research (793 boxes, includes Ulysses copies) is the primary record; Australian Geographic mentions the boxes but gives no Ulysses dates. | australiangeographic.com.au; mountainsrivers.com |
| b1 | NZ: Archives NZ C-NA1 Box 6/20/14/2 (A, B) | CONFIRMED (record exists), no date | Napier Customs Collector Henry Foster reported six copies imported, five sold before the Examining Officer saw the invoices. Customs classified Ulysses as indecent; obtainable only by the educational profession and bona fide students of literature; no assurance police would not act. The page gives no decision date. | flickr.com/photos/archivesnz/9021636890 |
| b2 | NZ: Christchurch list says legal only for educational import in 1950 | NOT VERIFIED | Page returned empty. Only a search snippet. | bibliocommons (blocked) |
| b3 | NZ: dated Customs decision on Papers Past | NOT FOUND | Papers Past unreadable by tool; search turned up only a 1941 Auckland Star item about the Australian ban (AS19410927.2.78, snippet). No NZ decision date. | paperspast (blocked) |
| c1 | CA: Customs ban 1923, lifted 1949 (A, B) | CONFIRMED (secondary) | Freedom to Read 2011 kit, "Challenged Books" entry: in 1923 the Customs and Excise commissioner directed officers to ban it from importation as obscene; no court appeal then existed; in 1949 deputy minister David Sim read it on vacation, decided it was no longer obscene, and quietly lifted the ban. The kit's other page repeats "In 1923 the Department quietly banned" it. | freedomtoread.ca kit2011.pdf (downloaded, text read) |
| c2 | CA: LAC blog "banned in 1923" | CONFIRMED | Says Ulysses was banned in 1923, a rare literary exception. Does not say when lifted. | thediscoverblog.com/2021/02/25/denied-entry/ |
| c3 | CA: Maclean's 15 Dec 1949, "26 years under the censor's ban... taken off the prohibited list this autumn" (B) | NOT VERIFIED (digest only) | Direct page 404. A search digest attributes this wording to Blair Fraser's article. Treat as supporting, not opened. | archive.macleans.ca (404) |
| d1 | IE: no Censorship Board order for Ulysses (A, B) | CONFIRMED | Cearta.ie (June 2026): Ulysses was never formally banned by the Minister or Board under the Censorship of Publications Acts; the Board likely never considered it because a ban was a foregone conclusion. Irish Examiner and the Library of Congress blog both say it was never banned in Ireland. | cearta.ie 2026/06 article; irishexaminer.com arid-40797255; blogs.loc.gov/law/2016/02 |
| d2 | IE: customs seizures from travellers, New Yorker 14 Jun 1952 (A) | NOT VERIFIED | newyorker.com refused by the fetch tool. Nothing else supports it. | none |
| d3 | IE: (own finding) putative import prohibition | PARTLY | Cearta says an order prohibiting importation appears to have been made soon after 1922 and "seems to have lapsed in 1934" (citing Michael Adams, *Censorship: The Irish Experience*, 1968, pp.171-72), but finds no statutory basis and calls the order "putative" in a second post. No instrument or date. | cearta.ie 2026/06 and 2026/12 posts |
| e1 | US: Woolsey ruled 6 Dec 1933 (5 F.Supp. 182) | CONFIRMED | JSTOR Daily gives the opinion's date as 6 Dec 1933, S.D.N.Y.; libel dismissed, government's forfeiture/destruction motion denied; a stipulation treated the book as the libel. Wikipedia agrees. Justia blocked. | daily.jstor.org/ulysses-obscenity-decision-annotated; en.wikipedia.org/wiki/United_States_v._One_Book_Called_Ulysses |
| e2 | US: 2d Cir. 72 F.2d 705, 7 Aug 1934, 2-1 | PARTLY | Wikipedia: 1934, affirmed 2-1 (Learned and Augustus Hand; Manton dissenting). The specific day 7 Aug 1934 is not in any page I could open (Justia 403). | wikipedia (above) |
| e3 | US: 1921 Little Review prosecution (own check) | CONFIRMED (secondary) | Spoo, Yale Law Journal 108:3 (Dec 1998) pp.633-667: Post Office suppressed three issues between Jan 1919 and Jan 1920 by revoking second-class mailing privileges; in autumn 1920 the NY Society for the Suppression of Vice filed a complaint over the July-August 1920 issue (Nausicaa); the New York Court of Special Sessions found the editors guilty under the state penal code and fined them $50 each. Wikipedia: arrests 4 Oct 1920, trial Feb 1921 before three judges, they were also ordered to stop publishing further episodes; it says $100 (the total), and puts Nausicaa in the April 1920 issue, a conflict with Spoo (flagged). Exact verdict day (often given as 21 Feb 1921) not confirmed. | Spoo PDF at derechoaleer.org (read via pdftotext); en.wikipedia.org/wiki/Obscenity_trial_of_Ulysses_in_The_Little_Review |
| e4 | US: 500 copies destroyed 1922 (own) | PARTLY | Spoo n.42: 500 copies of the Egoist Press edition were seized by customs authorities in New York in the latter part of 1922 (cites Joyce to Cerf, 2 Apr 1932, and Vanderham). Customs, not Post Office. | Spoo PDF |
| e5 | US: 1928 Customs Court "Heymoolen v. United States" excluded it | NOT FOUND | Only a search digest; no opinion text; the digest ties it to the 1930 Tariff Act, which postdates 1928. Do not import. | none |
| f1 | GB: Home Office letter 10 Jan 1923 (B) | CONFIRMED | Irish Times 16 Jun 2026 (opened, WebFetch worked): Ernley Blackwell, chief legal adviser, wrote confidentially to the postmaster general on 10 Jan 1923 that a copy "printed abroad" was detained at Croydon Aerodrome as indecent. Importation was banned within a year of the 2 Feb 1922 publication; the Home Secretary, after consulting the DPP, advised Customs it was obscene and forfeitable under the Customs Consolidation Act 1876. | irishtimes.com/culture/books/2026/06/16/indecent-ulysses-the-british-ban-and-how-it-was-lifted/ |
| f2 | GB: end of the ban | CONFIRMED | Same article: Bodley Head published 1,000 copies in Oct 1936; the Post Office missed a copy mailed from Paris; the ban ended in Nov 1936; on 12 Nov 1936 the Home Office cancelled a warrant dated 27 Mar 1933 (signed by Home Secretary Gilmour) authorising the Post Office to detain and open suspect packets; the Attorney-General decided no action against the Bodley Head edition. Library of Congress blog also says the ban ended 1936. | irishtimes (above); blogs.loc.gov/law/2016/02/james-joyce-ulysses-and-the-meaning-of-obscenity/ |
| f3 | GB: Jan 1923 seizure and burning of 500 copies | PARTLY | Slate: Customs burned 500 copies in Jan 1923 (the DPP, Sir Archibald Bodkin, had called it a "filthy book" and recommended barring import). The same 500 Egoist copies appear in Spoo as seized in New York in late 1922. The two accounts may describe the same lot or conflate; unresolved. | slate.com/.../ulysses-censorship-the-uk-government-s-decision-to-ban-joyce-s-book.html |
| g1 | DE 1933 (our row) | NOT FOUND | No source for a 1933 Ulysses ban. Wikipedia's list of authors banned in Nazi Germany carries a bare "James Joyce" link, derived from the 31 Dec 1938 Liste des schädlichen und unerwünschten Schrifttums and the 1939-41 yearly lists; no work named, Ulysses not named. A search digest's "not fully banned until 1942" is unsourced. Rhein-Verlag (Basel) issued the 1927 German translation as a limited private print. | en.wikipedia.org/wiki/List_of_authors_banned_in_Nazi_Germany |
| g2 | JP 1934 "court action not found" (B) | CONTRADICTED | B searched for a prosecution. Our row is an administrative Home Ministry ban. Japanese sources: Daiichi Shobo published Part 1 in Dec 1931 and Part 2 in May 1934; Part 2 (後編) was banned in 1934 under the 風俗 (public morals) category, reason noted as a middle-aged woman's lewd imaginings; Part 1 was reportedly not banned. A blog reproduces the NDL digital-collection scan of the Home Ministry banned-book catalogue (内務省検閲発禁図書). I did not open the NDL scan itself and could not confirm the day 30 May 1934 in our row. | note.com/ayumi_kat/n/nbc2ad37b2905; odamitsuo.hatenablog.com/entry/2020/05/15/000000 |
| h1 | USSR: condemned 1934 (B) | CONFIRMED | Moscow Times 2014: Joyce was condemned in the USSR in 1934; the novel was banned for not conforming to socialist realism. Sherry, PhD, Edinburgh 2012: Radek denounced Joyce at the first Writers' Congress in 1934. | themoscowtimes.com/2014/06/29/an-epic-journey-translating-ulysses-a36839; masterandmargarita.eu/estore/pdf/emen056_sherry.pdf |
| h2 | USSR: first publication 1989 | PARTLY | Moscow Times: Khinkis/Khoruzhy translation appeared about a quarter-century before 2014 (so 1989, in Inostrannaya literatura); Khoruzhy regards the 1993 book as the first official one. Year 1989 is inferred, not stated. | Moscow Times |
| h3 | USSR: formal ban? | NOT FOUND | No Glavlit order located. NEW and in tension with a "1934-1989 ban": episodes of Ulysses were published in ten issues of Internatsional'naia literatura in 1935 and later removed (pages torn out, contents inked out in some copies) per Sherry. | Sherry thesis PDF |
| i1 | Spain, Italy, Portugal, Greece, Turkey, Arab world, South Africa, India, Malta, HK, Singapore | NOT FOUND | Nothing opened. Leads only (digests, not opened): a study says Ulysses was never formally banned under Franco though censors flagged passages (Lázaro; Atlantis journal, 403). Greece: Kapsaskis translation 1990 controversial, not a ban. |  |

## Reconciling the two Australia passes

Both passes are partly right. Best-supported chronology from the scholarly sources I could open (none primary):

1. Prohibited from 1929 (Molloy, Jones; no primary found).
2. Lifted 1937 on a decision of the Literary Censorship Board (Moore JASAL, Jones; Molloy says 1938).
3. Re-prohibited in September 1941 by Customs Minister Eric Harrison under s.52(c), against Board advice, after a Sydney bishop complained (Moore, Jones). Reports date this 19-20 Sep 1941.
4. Within about three weeks Attorney-General Evatt lifted the proclamation but kept the book on restricted circulation (Jones only).
5. Restriction ended 1953 (Molloy, Jones, Jones's dictionary entry; "formally" is Molloy's word).

So pass B's "1941 is the start, not 1930s" is wrong if a 1929-1937 ban existed (two secondary sources say so), but pass A's "1929 to 1953" as one block is also wrong. Settled: start of the first ban (1929) PARTLY; interruption 1937 (1938 per Molloy); reimposition Sept 1941 CONFIRMED; end 1953 PARTLY. The Courier-Mail headline "banned after 20 years" cannot be reconciled until the Trove text is read by a human.

## Existing DB rows (id 52) and what to do

| Row | Content now | Finding |
|---|---|---|
| CA 1923-1949 (55112, verified) | description says "from January 1923" | Years CONFIRMED. "January" not supported by anything I opened; delete the word or leave. Authority: Customs and Excise commissioner (1923), deputy minister David Sim lifted (1949). |
| DE 1933 (1787, reported) | "Banned by Nazi regime as degenerate foreign literature" | NOT FOUND. See below. |
| GB 1918-1936 (27956, verified) | description: banned after Egoist 1918-1920 serialisation and 1922 book; lifted 1936 after the US ruling; source Wikipedia | Start year 1918 unsupported. The documented import ban dates from 1922/23 (letter of 10 Jan 1923). End 1936 CONFIRMED (Nov 1936, after the Bodley Head edition, not "after the US ruling"). |
| GB 1923 (29132, scope 6, reported) | "Of a 1923 print run of 500 copies ... 499 said seized" | Plausible folklore; Slate says 500 burned Jan 1923; Spoo puts the 500 Egoist copies in New York in late 1922. Keep as "reported"; do not raise to verified. |
| JP 1934 (57779, reported) | Home Ministry, Publishing Law, 昭和9.5.30, NDL list | Year CONFIRMED, 2 secondary sources; day not verified; row does not say it concerns Part 2 only. |
| US 1921 (60, verified) | "In 1920, Ulysses was banned in the United States following a prosecution ... Sumner" with year_started 1921 | Internally inconsistent (text 1920, field 1921). The event is a New York state conviction of the magazine editors in Feb 1921 ($50 each), not a national ban. |
| US 1922 (29131, reported) | "Copies were seized and destroyed at the U.S. Post Office; ban ended with Woolsey's 1933 decision" | Authority wrong per Spoo (customs, New York); year_ended is null though the text says it ended. |
| US school rows (8 rows, 2023-2025) | recent | Out of scope; not checked. |
| books.censorship_context (not a ban row) | says Ulysses was "declared obscene by a U.S. court while being published serially from 1918 until 1920"; "October 1922 the New York Post Office Authorities seized and burned 500 copies"; "May 8, 1933 Customs seized a copy" | The 1921 conviction was after serialisation ended; seizure authority was customs (Spoo); the seizure date conflicts with LOC (May 1932 copy mailed to Cerf) and JSTOR Daily (1932). Needs human edit. |

## Safe to import as a ban row

| Country | Years | Action | Authority | Source URLs | Confidence |
|---|---|---|---|---|---|
| AU | 1941 (Sept) to 1953 | restricted (banned from general circulation, entry allowed for universities, libraries, serious students; ban proclamation lifted by Evatt within weeks, restriction stayed) | Minister for Customs Eric Harrison, Customs Act 1901 s.52(c); lifted by Attorney-General H. V. Evatt (restriction continued) | Moore JASAL (openjournals.library.sydney.edu.au/JASAL/article/download/9661/9549); Moore AHR 54 PDF; tintean.org.au Barry Jones; Molloy SLV PDF | Medium-high for start (3 sources); medium for the 1953 end (Jones, Molloy, no primary) |
| AU | 1929 to 1937 | banned | Customs (prohibited import); lifted by Literary Censorship Board decision 1937 | Molloy SLV PDF; tintean.org.au; Moore JASAL (1937 decision) | Low-medium. Import only with confidence "reported"; 1929 has no primary |

Nothing else clears the bar for a new row. (CA, GB, US, JP, DE rows already exist.)

## Safe correction of existing DB rows

- **GB 1918-1936 (27956):** set year_started to 1923 (earliest documented act: 10 Jan 1923 Home Office letter; the ban was imposed "within a year" of Feb 1922). Rewrite description: remove the 1918-1920 serialisation reasoning and "lifted after the US ruling"; say importation was barred by Home Office/Customs under the Customs Consolidation Act 1876, and the ban ended in Nov 1936 after the Bodley Head edition (warrant of 27 Mar 1933 cancelled 12 Nov 1936). Source: Irish Times 16 Jun 2026. Year_ended 1936 stays.
- **US 1922 (29131):** set year_ended 1933 and status rescinded (Woolsey 6 Dec 1933); description: customs in New York seized 500 copies in the latter part of 1922 (Spoo), not "Post Office".
- **US 1921 (60):** keep 1921; rewrite the description to the Feb 1921 New York Court of Special Sessions conviction of Anderson and Heap, $50 each, after Sumner's complaint (Spoo; Wikipedia). Remove "In 1920, banned in the United States"; separately note the 1919-20 Post Office suppression of three issues.
- **JP 1934 (57779):** add "second volume (後編) only"; keep the year. Keep "reported" unless a human confirms the NDL scan.
- **DE 1933 (1787):** no verifiable basis. Recommend setting confidence to unverified (not deleting) and removing "degenerate foreign literature" wording; a human should check the Liste 1938 / verbrannte-und-verbannte.de for a Joyce entry before keeping any year.
- **CA 1923-1949 (55112):** optional: drop "from January".

## Not importable

- **Ireland:** no ban row. No Board order; the "putative" import prohibition 1922-1934 has no instrument, and the 1952 New Yorker customs-seizure claim is unverified. Say "never formally banned, but effectively unavailable" in text only.
- **New Zealand:** Customs classified it indecent with an educators-only exception, but no date; no row until a Papers Past or NZ Gazette date is found.
- **Soviet Union:** condemned 1934; episodes published 1935 then withdrawn; no instrument; full text 1989. No row.
- **Germany 1933**, **US Customs Court 1928 (Heymoolen)**: not found.
- **Spain, Italy, Portugal, Greece, Turkey, Arab world, South Africa, India, Malta, Hong Kong, Singapore, Poland, Czech lands, Yugoslavia, Korea:** nothing found. China: a Dublin Review of Books piece says it was condemned as nihilist/obscene in Mao's China (digest only, not opened).
- **US school/library removals 1960s-70s:** no documented record found (a 1966 school-board ban mentioned by Deseret/Reason lacks district and source).

## Context draft for the book page (about 200 words)

Ulysses first appeared in instalments in the American magazine The Little Review from 1918, and the US Post Office suppressed three issues carrying episodes between January 1919 and January 1920.[1] In February 1921 a New York court convicted the editors, Margaret Anderson and Jane Heap, of publishing obscenity and fined them $50 each.[1][2] After the book came out in Paris in February 1922, borders closed: US customs seized 500 copies in New York late that year,[1] and Britain barred importation, a confidential Home Office letter of 10 January 1923 recording a detained copy.[3] The British ban ended in November 1936.[3] Canadian Customs banned the novel in 1923 and quietly lifted the ban in 1949.[4] In Australia it was reportedly banned from 1929, freed in 1937, and re-banned in 1941 by the Customs Minister against the censorship board's advice; the restriction was lifted in 1953.[5] In the United States, Judge John Woolsey ruled on 6 December 1933 that it was not obscene.[6] Japan banned the second volume of its translation in 1934.[7] In the USSR it was condemned in 1934 and fully published only in 1989.[8] Ireland never formally banned it, though it stayed effectively unavailable for decades.[9]

Sources, one per sentence group:
1. Spoo, Yale Law Journal 108:3 (1998), https://derechoaleer.org/media/files/Spoo-Robert-Ulysses-in-america.pdf (Jan 1919-Jan 1920 issues; $50; New York customs 500 copies, n.42). Wikipedia (serialisation from March 1918): https://en.wikipedia.org/wiki/Obscenity_trial_of_Ulysses_in_The_Little_Review
2. Same two pages (the court was the New York Court of Special Sessions).
3. https://www.irishtimes.com/culture/books/2026/06/16/indecent-ulysses-the-british-ban-and-how-it-was-lifted/
4. https://www.freedomtoread.ca/wp-content/uploads/2011/12/kit2011.pdf
5. https://tintean.org.au/2017/07/06/1904-and-all-that-barry-jones-on-james-joyce/ ; https://openjournals.library.sydney.edu.au/JASAL/article/download/9661/9549 ; Molloy SLV PDF (URL in table a1)
6. https://daily.jstor.org/ulysses-obscenity-decision-annotated/
7. https://odamitsuo.hatenablog.com/entry/2020/05/15/000000 ; https://note.com/ayumi_kat/n/nbc2ad37b2905
8. https://www.themoscowtimes.com/2014/06/29/an-epic-journey-translating-ulysses-a36839 (1934; 1989 inferred) ; Sherry thesis https://www.masterandmargarita.eu/estore/pdf/emen056_sherry.pdf
9. https://www.cearta.ie/2026/06/indecency-obscenity-immorality-vice-depravity-corruption-the-chilling-effect-of-the-censorship-of-publications-acts-part-2-censor-and-chill/ ; https://blogs.loc.gov/law/2016/02/james-joyce-ulysses-and-the-meaning-of-obscenity/

Human must check before publishing:
- Australia sentence: 1929 start and 1937 end rest on secondary sources only (Molloy says 1938); "1953" is Jones/Molloy. Soften to "reportedly" (already so) or confirm in the NAA/Trove.
- Japan sentence: from two blog posts that cite the NDL catalogue; open the NDL digital scan to confirm.
- "Fully published only in 1989": year inferred from the Moscow Times; confirm with the Slavic Review article (Emily Tall) or the journal issue.
- $50 each (Spoo) versus $100 (Wikipedia, probably the total): confirm.
- The Soviet sentence omits the 1935 excerpts; add them if space allows (Sherry).
- The 500-copy US seizure (late 1922) and the 500-copy British burning (Jan 1923) may be the same lot; the draft states only the US one for that reason.

## Open items that need a human or an archive

1. Trove 41953554 and 279243716 (read in a browser): settle whether the Courier-Mail's "after 20 years" implies no 1929 ban; also check the Sydney Morning Herald, Sep-Oct 1941, for Evatt's lifting.
2. NAA Customs series for Ulysses (Moore's "censor's library", Sydney boxes): the 1929 listing and the 1937/1941/1953 dates.
3. Papers Past for the NZ Customs decision (also NZ Gazette).
4. Justia/Famous Trials: confirm 7 Aug 1934 for 72 F.2d 705 and the 1933 or 1932 seizure date (our book text says 8 May 1933; LOC and JSTOR Daily say 1932).
5. NDL scan for the Japan ban date (昭和9.5.30).
6. Liste 1938 or verbrannte-und-verbannte.de for Joyce, to decide the fate of the DE 1933 row.
