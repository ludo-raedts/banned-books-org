# Verification round 3b: open items, The Handmaid's Tale (Atwood, 1985)

Date of check: 15 December 2026. Read-only. Follows `classics-verification-r3-handmaids-tale-2026-12-15.md`. Scope: the prose novel. The graphic novel (2019) and the TV series are separate works.

Access limits in this run: `web.archive.org` and `archive.ph` could not be fetched at all from this environment, and shell fetching was refused, so no Wayback or archive.today snapshot was opened. `archive.org` itself (search and full-text index files) did work. Still blocked directly: The Atlantic, Newsweek, Axios, VPM, Courthouse News, CBC, PEN America, FLDOE PDFs, Finna, ila.org, alair.ala.org, Daily Nonpareil and Chron (paywall redirect), Daily Progress (429). "Opened" below means I read the page or the PDF text myself. "Snippet" means a search result summary only.

## Summary table

| # | Item | Verdict | Value to store | DB row affected |
|---|---|---|---|---|
| 1 | Atlantic essay | PARTLY | Published February 2023 (12 Feb 2023 per repost); wording confirmed from a full repost | Madison County 2023 (source note only) |
| 2 | Madison County VA | PARTLY | 12 Jan 2023, banned (removed from high-school library), still removed as far as any source shows, confidence verified for the event, vote count unknown | Madison County 2023 banned: keep, add date |
| 3 | Hanover County VA | RESOLVED (process), PARTLY (later status) | 17 Nov 2023 list issued, removal complete by 22 Dec 2023, banned, administrative action under board policy, no board vote; no reversal found, confidence verified | Hanover 2023, two rows: keep one, merge the other |
| 4 | Council Bluffs IA | PARTLY | Sept 2024, banned (removed from all school libraries), confidence reported; law in force again since 6 Apr 2026 | Council Bluffs 2024 restricted: change action to banned, keep reported |
| 5 | Edmonton / Alberta | RESOLVED | 2025, challenged (listed for removal, not carried out for prose text), confidence reported | no row today; add only as challenged, or leave out |
| 6 | Florida | PARTLY | Volusia 2023-24, banned, reported (two opened news tables). Duval: on district "not approved" list by April 2026, date of removal unknown; 2023 unsupported | Volusia 2023 banned: keep. Duval 2023 restricted: year unsupported, see below |
| 7 | Judson ISD TX | RESOLVED | Board reversal 23 March 2006, vote 5-2; challenged, outcome overturned, verified | Judson 2006 (added today): add date and vote |
| 8 | Rancho Cotati HS 1990 | PARTLY | 1990, challenged, outcome unknown, confidence reported (period ALA newsletter index confirms the item exists) | none today; may add as challenged |
| 9 | Portugal / Spain | RESOLVED | No ban. Do not store. | none (delete any such row) |
| 10 | Iran | PARTLY | Not a ban. Persian translation 2003, translator Soheil Sommi; censored translation in free circulation | Iran 1985 unverified: remove as ban, or re-date to 2003 as restricted |
| 11 | Extra documented cases | PARTLY | Five 1990s cases confirmed to exist in the ALA newsletter indexes; one 2014 board ban and reversal | new challenged rows possible |

---

## 1. Atwood's Atlantic essay on Madison County

Verdict: PARTLY. The Atlantic page itself was not opened (blocked; archive mirrors unreachable).

- Title: "Go Ahead and Ban My Book". Original URL: https://www.theatlantic.com/ideas/archive/2023/02/margaret-atwood-handmaids-tale-virginia-book-ban-library-removal/673013/ (opened: no). The URL path gives February 2023.
- Full repost: https://www.historynewsnetwork.org/article/margaret-atwood-go-ahead-and-ban-my-book (opened: yes). It carries the date 12 February 2023 and links to the Atlantic URL above. The date on a repost can be the repost date, so store "February 2023" as certain and "12 February 2023" as reported.
- Wording, first sentence, as reposted: "It's shunning time in Madison County, Virginia, where the school board recently banished my novel The Handmaid's Tale from the shelves of the high-school library." She adds that her book "is much less sexually explicit than the Bible".
- She says a Focus on the Family list "reportedly inspired the school board's action", and that Governor Glenn Youngkin "enabled such censorship last year" by signing legislation.
- Second confirmation of the month and title: https://kottke.org/26/10/0049810-go-ahead-and-ban-my-book (opened: yes), which dates the essay to 2023 and links the same Atlantic URL.

Store: source date February 2023. Atwood describes a library removal by the school board, which matches the DB row.

## 2. Madison County, Virginia: vote date and later status

Verdict: PARTLY. Vote date confirmed from an opened news report; the board minutes themselves were not found; vote count unknown.

- Dogwood, 25 Jan 2023: https://vadogwood.com/2023/01/25/21-books-banned-at-madison-county-high-school-library-did-any-of-your-favorites-make-the-list (opened: yes). "On Jan. 12, the Madison County School Board voted to ban nearly two dozen titles from the high school library." The Handmaid's Tale is on the list. The list has 16 lines, of which one covers the six Shatter Me volumes, so 21 titles. No vote count given.
- Newsweek (opened: no, 403). A search snippet says the 12 January vote is shown in the meeting minutes. Snippet only.
- Later status: JLARC, "School Library Book Removals in Virginia", House Document 9, 14 July 2025: https://rga.lis.virginia.gov/Published/2025/HD9/PDF (opened: yes, PDF read). Madison County Public Schools reported 23 titles removed between July 2020 and March 2025. Appendix C lists "The Handmaid's Tale, Margaret Atwood" as removed by 3 divisions. The report does not name the divisions per title.
- Cardinal News, 15 July 2025: https://cardinalnews.org/2025/07/15/223-book-titles-pulled-from-school-library-shelves-in-virginia-but-75-were-in-just-five-places/ (opened: yes). Madison "with 23"; the novel pulled by "three school systems".
- Daily Progress / Madison Eagle, Sept 2023 (opened: no, 429). Snippet: still describes the books as banned "earlier this year".
- No report of any book being returned was found. That is an absence of evidence, not a confirmation.

Store: 2023-01-12, action_type banned, outcome "removed from Madison County High School library, one of 21 titles; no reversal found as of July 2025", confidence verified for the event (Atwood's own essay plus news report plus state survey), vote count not stored. DB row: Madison County 2023 banned, keep.

## 3. Hanover County, Virginia: process, date, later status

Verdict: RESOLVED for date and process; PARTLY for later status.

- WTVR (CBS 6), about 20 Nov 2023: https://www.wtvr.com/news/local-news/hanover-schools-book-removal-nov-20-2023 (opened: yes). The list of 75 books "denoted for deselection was shared with principals on Friday, November 17." Removal to be finished "by December 22". The books "were not reviewed by the Library Materials Committee nor the school board"; "no vote was taken to review the books." A staff group reviewed "a specific list of books provided by the School Board against the approved policy." Criterion: "sexually explicit" as defined in policy and the Code of Virginia. Waiver possible under Policy 6-5.2. The list includes "The Handmaid's Tale" by Margaret Atwood.
- WWBT, 28 Nov 2023 (opened in round 3): same dates.
- Policy origin: WWBT, 14 June 2023: https://www.12onyourside.com/2023/06/14/hanover-county-school-board-votes-adopt-new-controversial-book-policy/?outputType=amp (opened: yes). Board adopted the policy 5-2 on Tuesday 13 June 2023 and removed a first batch (reported as 19 books; this novel was not in that batch).
- NCAC letter to the Hanover School Board, 6 Dec 2023: https://authorsguild.org/app/uploads/2024/02/Hanover-County-Schools-2_NCAC-1.pdf (opened: yes, PDF read). It says "district administration has ordered 75 books be removed from school libraries" and urges the board "to rescind the order". Co-signed by the Authors Guild, PEN America's children's committee and others.
- Later status: JLARC July 2025 (opened): Hanover reported 125 titles removed, the most of any division, about 36 percent of all removal actions in the state. No reversal reported. A VPM report (opened: no, 403; snippet only) says board-removed books stay removed for at least four years unless the board reverses itself. A Courthouse News piece (opened: no) quotes the board chair as having no plans to revisit the policy. Axios 20 Nov 2023 and 19 Nov 2024 (opened: no, 403).
- No report of a reversal, a waiver for this title, or a return to shelves was found.

Store: one event. Year 2023, date 2023-11-17 (order), completed by 2023-12-22, action_type banned, outcome "removed from all school libraries by administrative order under Board Policy 6-5.2; no board vote on the list; no reversal found as of July 2025", confidence verified. DB rows: there are two Hanover 2023 rows. The sources describe a single removal, so the second row looks like a duplicate (likely one from PEN's index, one from news). Merge after checking the two rows' sources; I did not query the DB. Wording fix: do not say "the board voted to remove"; say the administration ordered removal of a list supplied by the board.

## 4. Council Bluffs, Iowa (Sept 2024) and the SF 496 litigation

Verdict: PARTLY. The litigation history is RESOLVED. The Council Bluffs title-level claim still rests on one compiled source.

Council Bluffs:
- Marshall University Libraries: https://www.marshall.edu/library/bannedbooks/the-handmaids-tale/ (opened: yes, page last updated 3 Aug 2026). September 2024, 59 titles removed from all school libraries in Council Bluffs CSD to comply with Senate File 496, this novel among them.
- Daily Nonpareil, 9 April 2025, "Council Bluffs, Lewis Central schools haven't returned removed books to shelves": https://nonpareilonline.com/news/local/education/article_0213f103-d8c2-4eca-8e7a-f2c5668e246c.html (opened: no, paywall redirect 402). Aggregator summary: https://ground.news/article/council-bluffs-lewis-central-schools-havent-returned-removed-books-to-shelves (opened: yes): the two districts will keep 82 books combined off shelves after the March 2025 ruling. No titles in the summary. So the books were not returned during the injunction.
- No Iowa news page naming this novel in Council Bluffs could be opened (Iowa Capital Dispatch, Des Moines Register, KMTV searches gave nothing). Context: a Des Moines Register guest column of 7 Jan 2024 (opened via https://www.yahoo.com/news/handmaids-tale-proves-prescient-removed-140023244.html) says 19 Iowa districts had removed the novel by then; it names no districts.

SF 496 timeline (all opened unless noted):
- Signed May 2023. Suits filed late November 2023 (Lambda Legal / ACLU of Iowa; Penguin Random House and others).
- 29 Dec 2023: Judge Stephen Locher enjoins the library provision. Source: https://publishingperspectives.com/2026/04/u-s-appeals-courts-deals-a-blow-to-the-freedom-to-read/ (opened).
- 9 Aug 2024: 8th Circuit vacates that injunction and remands, while rejecting the government-speech defence. Sources: https://www.abajournal.com/news/article/8th-circuit-allows-iowa-book-ban-to-take-effect-but-rules-for-challengers-on-first-amendment-issue (opened); Penguin Random House statement (opened). This is why districts removed books again in autumn 2024, which fits the Council Bluffs date.
- 25 Mar 2025: Locher enjoins the provision a second time. Source: https://news.ballotpedia.org/2025/03/28/district-judge-blocks-iowa-law-requiring-school-districts-to-remove-books-depicting-sex-acts/ (opened).
- 6 Apr 2026: an 8th Circuit panel vacates the 2025 injunctions; the library provision is in effect; the case returns to the district court. Sources: https://www.iowapublicradio.org/ipr-news/2026-04-07/appeals-court-permits-iowa-lgbtq-book-ban-law-schools (opened); Publishing Perspectives, 9 Apr 2026 (opened). Case: Penguin Random House v. Robbins, No. 25-1819 (citation 172 F.4th 581 from a snippet; the opinion itself was not opened).
- Status on 15 Dec 2026: law in force, merits still pending in the district court. An Axios Des Moines report of 8 Dec 2026 (opened: no, snippet) counts at least 5,100 removals statewide.

Store: year 2024 (September), action_type banned rather than restricted (removed from all school libraries, not returned during the 2025 injunction), outcome "removed under SF 496; kept off shelves; law back in force since April 2026", confidence reported (not verified: no opened Iowa news source names the title). DB row: Council Bluffs 2024 restricted. Change action only if you accept Marshall as the source; otherwise leave as is and add the litigation note.

## 5. Edmonton Public Schools / Alberta 2025

Verdict: RESOLVED on the main question: the novel was listed, not shown to be removed. CBC pages still not opened (403).

- Global News, 29 Aug 2025: https://globalnews.ca/news/11356095/edmonton-public-removing-more-than-200-library-books-to-comply-with-provincial-rules (opened: yes). The list leaked on Thursday 28 Aug and the division verified it on Friday morning. Books were listed, not yet pulled; removal was due "by the end of September". Board chair Julie Kusiek: "several excellent books will be removed from our shelves this fall." The title is named; no edition is given.
- Round 3 already opened the pause and the rewritten order of 8 Sept 2025 (Global News, IN Magazine). The revised order covers explicit images, not written descriptions.
- Global News, 7 Jan 2026: https://globalnews.ca/news/11603038/alberta-book-ban-in-effect/amp/ (opened: yes). Edmonton Public removed 34 titles "to comply with the government order" and will not publish the list ("a living document"). Calgary Board of Education removed 44, Edmonton Catholic 6. The article mentions The Handmaid's Tale only as a book the division had planned to remove under the original order.
- CTV, 6 Jan 2026: https://www.ctvnews.ca/edmonton/article/alberta-school-boards-remove-dozens-of-library-books-as-provincial-ban-in-effect/ (opened: yes). "Dozens" removed; no titles.
- CBC "among more than 200 books to be pulled" (opened: no). Snippet: 226 books on the list.
- Edition: not stated in any opened source. Since the final order covers only images, the prose novel falls outside it. Whether the graphic novel is among the 34 is unknown because the list is not public.

Store (if at all): 2025, action_type challenged, outcome "listed for removal in August 2025 under a provincial order; the order was paused and rewritten on 8 Sept 2025 to cover only images; no evidence the prose novel was removed", confidence reported. Do not store as banned or restricted. DB: no Edmonton row exists; optional new row as challenged.

## 6. Florida

Verdict: PARTLY. Neither FLDOE PDF could be opened (403 or timeout on fldoe.org and origin.fldoe.org).

- Volusia County, 2023-24: confirmed by two opened news tables built from the state list. https://www.cfpublic.org/education/2024-11-11/florida-list-banned-books-schools (opened: yes): "The Handmaid's Tale", Margaret Atwood, grades 9-12, Volusia County Schools, not marked as graphic novel. https://clickorlando.com/news/local/2026/08/10/here-is-a-full-list-of-banned-books-in-central-florida-schools (opened: yes): Volusia lists "The Handmaid's Tale" (9-12); Polk lists "The Handmaid's Tale: Graphic Novel" (K-12) separately. That contrast supports reading the Volusia entry as the prose novel.
- CBS News, 13 Nov 2024 (opened: yes): the 2023-24 state list includes Atwood's novel among classics; no district named.
- Duval County: https://jaxtoday.org/2026/04/23/dozens-books-removed-duval-handmaids-tale-maya-angelou/ (opened: yes, 23 Apr 2026). The novel is on the district's public "not approved" list; the list "has more than doubled" in recent months; removals come from an internal review by district media specialists, mostly under Florida Statute 847.012, not from formal challenges. No date and no edition for this title. The district page https://www.duvalschools.org/page/review-process-library-books was opened but its tables did not load; a snippet shows the entry as "A Handmaid's Tale" by Margaret Atwood. PEN America's Duval statement (opened: no, 403).
- 2022-23 state list: not opened. A snippet from the FLDOE PDF shows both "The Handmaid's Tale" and "The Handmaid's Tale: Graphic Novel" in the 2022-23 list, but the district cannot be read from the snippet. Round 3's statement that 2022-23 names only the graphic novel is therefore doubtful, still unverified either way.
- Other districts from snippets only (not opened, do not store): Brevard or Bay 2023-24, Collier 2023, Orange County (flagged).

Store: Volusia: school year 2023-24, action_type banned, grades 9-12, confidence reported (state list seen only through two news tables). DB row Volusia 2023 banned: keep; note "2023-24 school year". Duval: the DB row says 2023 restricted. No opened source supports 2023. What is supported: on the district's not-approved list by April 2026 after internal review. Proposed: year 2026 (first report; actual removal 2025-26 school year), action_type banned, confidence reported, edition not stated. If the 2023 row came from PEN's index, check that entry's edition and date before changing it.

## 7. Judson ISD, Texas, March 2006

Verdict: RESOLVED.

- ALA Newsletter on Intellectual Freedom, May 2006, vol. LV no. 3, p. 154: https://journals.ala.org/index.php/nif/issue/download/473/208 (opened: yes, PDF text read). "By a 5-2 vote on March 23, the Judson school district board overruled Superintendent Ed Lyman's ban" of the novel from an advanced placement English curriculum, after nearly three hours of public comment before an audience of nearly two hundred. Lyman had overruled a committee of teachers, students and a parent; the committee appealed to the board.
- UPI, 22 March 2006 (re-opened via https://www.ksl.com/article/179872): the board was "expected to give its decision Thursday", which is 23 March 2006.
- AP, Victoria Advocate, 25 March 2006, "Judson School Board Lifts Ban on Futuristic Novel": https://omeka.ischool.utoronto.ca/items/show/492 (opened: yes, catalogue record only, clipping image not read).
- Blog post of 24 March 2006 quoting the Chron/AP story: https://asifnews.blogspot.com/2006/03 (opened: yes): 5-2, Thursday.
- Marshall's second "2007" entry is a duplicate of the 2006 event.

Store: 2006-03-23 board reversal, vote 5-2; removal by superintendent earlier in March 2006 (reported 21-22 March). action_type challenged, outcome "superintendent's removal from AP English overturned by board, 5-2", confidence verified. DB row: Judson 2006.

## 8. Rancho Cotati High School, Rohnert Park, California, 1990

Verdict: PARTLY. A second, period source exists, but I could only open its index, not the item.

- ALA Newsletter on Intellectual Freedom, 1991 volume index: https://archive.org/stream/sim_newsletter-on-intellectual-freedom_1991_40_index/sim_newsletter-on-intellectual-freedom_1991_40_index_djvu.txt (opened: yes). Entries: "Handmaid's Tale, The, 15", "Atwood, Margaret, 15", and under California "Rohnert, 15". Page 15 is in the January 1991 issue (vol. 40 no. 1). The issue exists on archive.org (identifier sim_newsletter-on-intellectual-freedom_1991-01_40_1) but its text is access-restricted (401).
- The 1990 volume index (opened: yes) has no entry for the title, so the report ran in January 1991 about a late-1990 event.
- Doyle's entry (via bannedlibrary.com, opened in round 3): challenged as an assignment, "too explicit for students". Doyle's book draws on this newsletter, so the two are not independent. Press Democrat not found.

Store: 1990, action_type challenged, outcome unknown, confidence reported. Do not call it the first challenge. Human step: read p. 15 of the January 1991 issue (ALA repository or a library) for the outcome and the newspaper cited.

## 9. Portugal and Spain

Verdict: RESOLVED. There was no ban. Do not store.

- Atwood's 2022 wording, from the press material for the unburnable edition, as quoted in https://travelbetweenthepages.com/2022/05/27/banned-but-unburnable (opened: yes) and Smithsonian (round 3): the novel has been "banned many times—sometimes by whole countries, such as Portugal and Spain in the days of Salazar and the Francoists". It is about this novel. PEN America's release (opened: no, 403).
- Observador, 8 June 2026, Rita Cipriano: https://observador.pt/2026/06/08/booker-prize-diz-que-a-historia-de-uma-serva-de-margaret-atwood-foi-proibido-em-portugal-durante-a-ditadura/ (opened: yes). The Booker Prize repeated the claim on social media; Observador says it "não corresponde à verdade" because the novel appeared in 1985, about a decade after both dictatorships ended. The Booker Prize said its post was based on Atwood's 2022 quote and that, after review, the reference to a ban in Portugal and Spain was removed from its website, with a clarification to follow.
- No censorship list, order or report of a later ban in either country was found.

Store: nothing. If a note is wanted: "Atwood said in 2022 that Portugal and Spain banned it under Salazar and Franco; both regimes ended before the book was published, and the Booker Prize withdrew the claim in June 2026."

## 10. Iran

Verdict: PARTLY. Translator and year confirmed; it is not a ban. Finna record not opened.

- Sima Sharifi, "Manufactured Veils: A Study of Two Canadian Feminist Novels in Persian Translation after the 1979 Iranian Revolution", PhD thesis, University of Ottawa, 2017: https://ruor.uottawa.ca/handle/10393/35677 (opened: yes; full PDF text read). Abstract: the novel was translated into Persian in 2003, and the translations "circulate freely and are found in Iran's National Library." Appendix table: The Handmaid's Tale (1985), translator "Sommi, Soheil", 2003. She studies only books that passed the state's pre-publication permit system (Ministry of Culture and Islamic Guidance). This is the same author as the Globe and Mail piece used in round 3, now with the edition identified.
- Publisher: Qoqnoos (Ghoghnoos), Tehran, from Persian bookseller listings (snippets only, not opened). The thesis cites a review on the Qoqnoos website but my text search did not find a line naming the publisher of this edition.
- Finna record https://vaski.finna.fi/Record/vaski.4370238 (opened: no; 403 on the site and on the Finna API). I cannot say whether it is this novel.
- No report of a ban, seizure or revoked permit for this title was found.

Store: the "Iran 1985 unverified" row is unsupported as a ban and 1985 is wrong in any case (no Persian edition before 2003). Best: remove the ban row and keep a text note. If the row must stay: year 2003, action_type restricted (published only in a censored translation), outcome "state-approved translation with omissions and altered wording; circulates freely", confidence reported, source Sharifi 2017 plus Globe and Mail 2018.

## 11. Additional documented cases

Verdict: PARTLY. Existence confirmed in a period source index for five 1990s cases; details come from Doyle's compilation, and the newsletter items themselves were not opened.

ALA Newsletter on Intellectual Freedom annual indexes on archive.org (all opened):
- Waterloo, Iowa, 1992: index 1992, p. 126 (Handmaid's Tale / Atwood / Waterloo). Doyle: challenged for profanity, sexual content and themes; retained.
- Chicopee, Massachusetts, 1993: index 1993, p. 73. Doyle: removed from the Chicopee High School English reading list for profanity and sex. This is the earliest removal (not just challenge) with a period citation. Store as 1993, banned (reading list), confidence reported.
- Richland, Washington, 1998-99: index 1999, pp. 40-41 (Richland), title at 40. Doyle: challenged with six other titles in high-school English classes; outcome not stated. A local page listing the 1 Dec 1998 request timed out (not opened).
- Tampa, Florida (Chamberlain High School), 1999: index 1999, title at pp. 121 and 173, Tampa at 92, 121, 173. Doyle: challenged, retained on the AP reading list.
- Rohnert Park 1990: see item 8.
- Doyle also lists Upper Moreland PA 2000-01 (required to optional) and Dripping Springs TX 2001 (retained); not re-checked here (ila.org 403).

Later, opened:
- Ringgold School District, Pennsylvania, 2014: the board voted on 23 July 2014 to ban the novel as summer reading, and reversed at its next meeting in August 2014; students could finish it or pick an alternative. https://cbldf.org/2014/08/pennsylvania-school-board-rescinds-ban-of-the-handmaids-tale/ (opened: yes). Store as 2014, challenged, outcome reversed, confidence reported.
- Garrett-Keyser-Butler, Indiana, 2025: board removed six books including this novel from the English curriculum (Marshall page, opened; no news source opened). Reported only.
- Virginia: JLARC (opened) counts three divisions that removed the novel between July 2020 and March 2025. Two are Madison and Hanover; the third is not named.
- Canada: Freedom to Read (re-opened) lists only Toronto 2008-09. UK and Australia: nothing found.

---

## Proposed edits to the context draft

1. Judson sentence: "In March 2006 a Texas superintendent pulled it from an AP English course; on 23 March the Judson school board overruled him by five votes to two."
2. Madison sentence: add the date: "Madison County, Virginia, whose school board voted on 12 January 2023 to take it out of the high-school library with 20 other titles."
3. Hanover sentence: replace "listed it among 75 books for removal in late 2023" with "where administrators ordered 75 titles, this one among them, out of school libraries in November 2023 under a policy the board adopted that June. A 2025 state survey still counted both counties' removals."
4. Edmonton sentence: "In 2025 Edmonton Public Schools put it on a list of more than 200 books to remove under a provincial order; the province then rewrote the order to cover only explicit images, and nothing shows the novel was taken off shelves."
5. Add one sentence on Iowa: "In Iowa, a 2023 state law led districts to remove it; a January 2024 newspaper column counted 19 districts, and after two court injunctions the law took effect again in April 2026."
6. Add an early case if wanted: "The American Library Association's newsletter recorded challenges from 1990 on, and a 1993 removal from a high-school reading list in Chicopee, Massachusetts."
7. Iran sentence: "In Iran the novel appeared in 2003 in a state-approved Persian translation that, according to a scholar who compared the texts, left out passages on women's activism; it was not banned."
8. Portugal/Spain: keep leaving it out. Optional footnote: the Booker Prize withdrew the claim in June 2026.
9. Volusia: can be added to the "removals that stood" list as "Volusia County, Florida (2023-24 state list)". Leave Duval out of the text until date and edition are known.

## Still to be done by a human (needs archive or library access)

- The Atlantic page itself (date line).
- Madison County board minutes of 12 Jan 2023 (vote count).
- FLDOE 2022-23 and 2023-24 PDFs (district per title, both editions); Duval list date.
- Daily Nonpareil 9 Apr 2025 and any 2024 Council Bluffs list naming the title.
- Newsletter on Intellectual Freedom, January 1991, p. 15 (Rohnert Park outcome).
- Finna record vaski.4370238.
