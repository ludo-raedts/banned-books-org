# Verification of round-3 findings: The Da Vinci Code and The Anarchist Cookbook (15 Dec 2026)

Read-only check of Task K and Task L (and the round-3 summary file). Every source below is marked **OPENED** (I read the page text myself in this run), **SNIPPET** (only a search-result excerpt), or **BLOCKED** (403 or fetch refused; not read). Wikipedia is a pointer only. Rulings: CONFIRMED / PROBABLE / UNVERIFIED / WRONG. Films are different works: a film ban is never a book ban. Nothing in the DB or repo was touched.

Blocked to me, so NOT independently checked: refworld.org (all pages, 403), thenewhumanitarian.org / reliefweb (IRIN 6 Jun 2005, 403), ifex.org (403), theguardian.com (WebFetch refused, curl 403), oregonlive.com (refused), classification.gov.au (403), legifrance.gouv.fr (403), state.gov archive (403), web.archive.org (refused). Dead end: mosnews.com redirects to an unrelated gambling domain (toto188.com); not opened.

Confidence vocabulary for the DB column: verified = official or primary document opened; reported = reliable press or secondary account with named officials, no instrument seen; unverified = lead only.

---

# 1. THE DA VINCI CODE (book, Dan Brown, 2003)

## 1.1 Verdict table (what to store)

| Country | Start | End | action_type | Confidence | One-sentence description | Source URL |
|---|---|---|---|---|---|---|
| Lebanon | 2004-09 (Friday 10 Sep 2004 is inferred; reported 15 Sep 2004) | unknown | banned | reported | Lebanon's General Security (Sûreté Générale) had the novel pulled from bookshops after the Catholic Information Centre told it the book harmed Christian beliefs; Arabic, English and French editions were removed. | https://www.aljazeera.com/news/2004/9/15/best-selling-novel-banned-in-lebanon |
| Egypt (NEW) | 2006-06 (minister's announcement to parliament reported 13 Jun 2006) | unknown | banned | verified (US State Dept report, copy opened) | The Ministry of Culture's Department of Artistic Censorship banned the film and the English and Arabic editions of the novel in June 2006; the culture minister told parliament copies would be confiscated. | https://jewishvirtuallibrary.org/egypt-religious-freedom-report-2006 (copy of State Dept IRF 2006); https://www.ynetnews.com/articles/1,7340,L-3262603,00.html |
| Iran | 2006-07-25/26 (decision "yesterday" per Reuters dated 26 Jul) | unknown | banned | reported | The Ministry of Culture and Islamic Guidance, at the request of three Christian clerics, banned republication of the Persian translation (no ninth edition); copies already on sale were not withdrawn. | https://www.oneindia.com/2006/07/26/iran-bans-da-vinci-code-after-christians-complain-1153905155.html ; https://www.aljazeera.com/news/2006/7/27/iranians-rush-to-buy-da-vinci-code |
| Jordan | 2005 (May or early June; exact day unclear) | unknown | banned | reported | Jordanian authorities confiscated copies from a local publishing house in 2005 and the head of the Publications Department called the book harmful to Christianity. | https://www.zawya.com/en/business/the-da-vinci-code-book-banned-what-will-happen-to-the-movie-m74k25xu |

Notes on the rows:
- **Lebanon.** Al Jazeera (OPENED): General Security banned the book "after complaints from the Catholic Information Centre"; Virgin Megastore (downtown Beirut) removed the Arabic edition (released about a month earlier) plus the English and French editions after a phone call from General Security "on Friday"; Fr Abdu Abu Kasm said General Security had asked his group for an opinion about 10 days earlier. Zawya, dated 2 Jun 2005 (OPENED): the Sûreté Générale consults religious authorities; ban applies to all translations "since last September". IPA wording "10 September 2004" appears only in a search SNIPPET (not opened). Authority is administrative (General Security), not a court. No instrument number found. The claim in the round-3 summary that the US religious-freedom report 2005 (refworld node 31173) documents Lebanon is **UNVERIFIED**: refworld is blocked, and the Jewish Virtual Library copy of the Lebanon 2005 report that I opened contains no mention of the novel (it may be an excerpt; I cannot say the report is silent). End date: a 2007 IFLA/FAIFE snippet (not opened) says the book was still absent from shops and libraries in 2007; Wikipedia claims it is now sold (pointer). Store end = null.
- **Egypt.** Opened JVL copy of the State Dept IRF 2006 Egypt chapter: June 2006 entry says the Ministry of Culture's Department of Artistic Censorship "banned the film The Da Vinci Code as well as the English and Arabic versions of the novel", both versions "had been sold in the country since 2003", and police seized 2,000 pirated film DVDs. Ynet (OPENED): Farouk Hosni told parliament on Tuesday (report dated 13 Jun 2006): "We ban any book that insults any religion... we will confiscate this book." The Task K run (film only) is **WRONG** for the book; the Resetdoc claim "Lebanon the only country that banned the book" is contradicted. Actual seizures of novel copies: not shown (a Haaretz relay in a search snippet says it kept circulating; unopened).
- **Iran.** Reuters via OneIndia (OPENED): "Based on the request of three Christian clerics, yesterday we decided to ban its republication"; "a ninth edition will not be printed"; the book "will not be taken off bookshelves"; eight Persian editions so far. Al Jazeera 27 Jul 2006 (OPENED): "banned further printing and distribution"; a bookseller says officials told him not to distribute it any more; no statement on seized stock. So the two reports differ slightly on distribution; keep the wording "further printing banned; stock already on sale not seized". The iran-emrooz Persian page: not opened. BBC: not opened.
- **Jordan.** Zawya 2 Jun 2005 (OPENED): "Jordan: authorities confiscated copies from a local publishing house"; Publications Department president (spelled Ahmad Kodat in the page): the book "is largely harmful for Christianity and was banned from many countries, including Lebanon." The page's own dating ("earlier this month") is inconsistent with its 2 Jun header, so store year only, or "2005-05" at most. A search snippet (not opened) mentions a UPI item of May 2005 about confiscation, and a June 2005 report that the Ministry of Culture then announced it would stop censoring. The IRIN 6 Jun 2005 text ("additional copies could not enter") is **UNVERIFIED** (blocked in two places). Do not describe it as an import block; the opened source says confiscation from a local publisher.

## 1.2 Safe corrections of existing rows (by country)

| Existing row | Ruling | Correction |
|---|---|---|
| LB 2004 (reported) | CONFIRMED event | Keep "reported"; add authority General Security, prompted by Catholic Information Centre, Sep 2004, all three language editions; end unknown. Source: Al Jazeera 15 Sep 2004. |
| IR 2006 (reported) | CONFIRMED | Date 26 Jul 2006 (decision 25 Jul). Wording: further printing/republication of the Persian translation banned by the Ministry of Culture; existing stock on sale not seized. |
| JO 2006 (unverified, "source needed") | WRONG year | Book action is 2005, not 2006 (confiscation from a local publisher, Publications Department). Upgrade to "reported" with the Zawya source. The 2006 Jordanian action in Task K ("film banned after Council of Churches call") belongs to the film and is not a row for the book. |
| IN 2006 (unverified, film) | NOT A BOOK BAN | Remove or reclassify as film. Opened rediff.com (8 Jul 2006): Madras High Court overturned Tamil Nadu's order stopping the film, which is film-only. No Indian state ban on the novel found (see 1.4). |
| PK 2006 (unverified, film) | NOT A BOOK BAN | Dawn/Reuters, 5 Jun 2006 (OPENED): the ban was announced Sunday 4 Jun 2006 by Ministry of Culture secretary Jalil Abbas and covers showing the film and possessing it on video or disc; police to seize pirated copies. It concerns the film only. Remove from the book. |
| RU 2006 (source needed) | UNVERIFIED, no ban found | Delete. Task K cites rferl, mosnews and Washington Post (I could not open any: mosnews is hijacked, the others were not fetched). Nothing I opened shows a Russian state action against the book. |
| SA 2004, QA 2004 (source needed) | UNVERIFIED, no evidence | Delete or keep "unverified" with no start year. Nothing found; the Qatar and Saudi hits all concern the film. |

## 1.3 Safe new rows

- **Egypt 2006, banned, verified** (see table). This is the one genuinely new, well-sourced country.

Not safe to add: any Kolkata/Oxford Bookstore-type private action (see 1.4).

## 1.4 Not importable (film-only, private or unsupported)

- Pakistan (film, 4 Jun 2006), India states (film), Egypt/Syria/Jordan film bans of May 2006, Samoa, Sri Lanka, Philippines R-18 rating, Thailand cleared: film only. Only what I opened for this is Dawn (Pakistan) and rediff (India); the rest come from Task K, Resetdoc and search snippets.
- India book: the Wikipedia article on the novel (pointer, OPENED) says protesters in Kolkata (Crossword, Oxford Bookstore, May 2006, citing The Telegraph) caused the shops to stop selling it; those are private actions. The same Wikipedia page loosely says "seven states banned the film as well as the book"; I found no primary support that any state banned the book, and the cited BBC piece is about the film. Do not import.
- Russia: church and Duma statements, calls for a ban (reported by others); no state action found.
- Saudi Arabia, Qatar, Kuwait, Syria, Malaysia, Armenia, Georgia, Belarus, Sri Lanka, Philippines: searches (SNIPPET level only, not exhaustive) found nothing about the novel; hits are about the film. A Malaysian listing site states the book was "not banned" (low quality). A search hit about Thailand/Yale University Press is about another book; ignore.
- UK Baigent v Random House: copyright case, not censorship.
- Vatican boycott call (Amato, 28 Apr 2006): not a ban.

## 1.5 Context draft for the book page (about 190 words)

The Da Vinci Code, Dan Brown's 2003 thriller about a secret history of the Church, has been restricted in a small number of countries, mostly after complaints from Christian leaders. In Lebanon, General Security had the book taken off sale in September 2004 after the Catholic Information Centre said it harmed Christian beliefs. Bookshops were told to remove the Arabic, English and French editions. In Jordan, authorities confiscated copies from a local publisher in 2005, and the head of the Publications Department called the book harmful to Christianity. In Egypt, the culture minister told parliament in June 2006 that copies would be confiscated, and the US State Department later reported that the Ministry of Culture's censorship department had banned the English and Arabic editions. In Iran, the Ministry of Culture ruled in July 2006 that the Persian translation could not be printed again, after three Christian clerics asked for this. Copies already in shops stayed on sale.

These actions concern the novel. The 2006 film was banned separately in Pakistan, Egypt and some Indian states; those film bans are not book bans. We have found no evidence of a state ban on the book in India, Russia or the Gulf states.

### Sources
- Al Jazeera, 15 Sep 2004 (opened): https://www.aljazeera.com/news/2004/9/15/best-selling-novel-banned-in-lebanon
- Zawya, 2 Jun 2005 (opened): https://www.zawya.com/en/business/the-da-vinci-code-book-banned-what-will-happen-to-the-movie-m74k25xu
- US State Dept IRF 2006, Egypt, copy at Jewish Virtual Library (opened): https://jewishvirtuallibrary.org/egypt-religious-freedom-report-2006 ; original at refworld (blocked)
- Ynet, 13 Jun 2006 (opened): https://www.ynetnews.com/articles/1,7340,L-3262603,00.html
- Reuters via OneIndia, 26 Jul 2006 (opened): https://www.oneindia.com/2006/07/26/iran-bans-da-vinci-code-after-christians-complain-1153905155.html
- Al Jazeera, 27 Jul 2006 (opened): https://www.aljazeera.com/news/2006/7/27/iranians-rush-to-buy-da-vinci-code
- Dawn/Reuters, 5 Jun 2006, film only (opened): https://www.dawn.com/news/195568

### Check by a human
1. Open refworld 2005 Lebanon and 2006 Egypt chapters (blocked to me) and confirm the Egypt wording; the JVL copy is a mirror of the State Dept text.
2. Find the IRIN 6 Jun 2005 article and decide the Jordan start date and whether "could not enter" is accurate.
3. Lebanon: find the General Security decision text or Daily Star Sep 2004 article; check whether the ban was ever lifted.
4. Egypt: confirm whether confiscation actually happened (Haaretz relay says the book stayed on sale).
5. Check the Zawya original outlet (the page header gives no wire name).

---

# 2. THE ANARCHIST COOKBOOK (William Powell, 1971)

## 2.1 Verdict table (what to store)

| Country | Start | End | action_type | Confidence | One-sentence description | Source URL |
|---|---|---|---|---|---|---|
| France | 1971-06-23 (arrêté; JO of same date per fr-Wikipedia; day unverified, one list says 20 Jun) | 2004-10-04 per fr-Wikipedia only; store null until checked | banned | reported | An arrêté of the Interior Ministry banned circulation, distribution and sale in France of the English-language Lyle Stuart edition and of any new edition in any language or by any publisher. | https://www.dicopathe.com/des-livres-dangereux-1ere-partie-the-anarchist-cookbook/ ; https://fr.wikipedia.org/wiki/The_Anarchist_Cookbook (pointer) |
| Australia | 1985-05 | still Refused Classification (reclassified Oct 2016) | banned | verified | The Classification Board refused classification to the 1971 paperback in May 1985; later editions were refused again in 1990, 2000 and Oct 2016. | https://www.refused-classification.com/censorship/publication/crime-violence/ ; https://www.classification.gov.au/titles/anarchist-cookbook-0 (blocked to me) |
| New Zealand | 1994 (year inferred from ref IPT 94-115; decision day not printed) | still listed, Jan and Sep 2025 | banned | verified | The Indecent Publications Tribunal classified it "Unconditionally Indecent" under reference IPT 94-115, and the Classification Office lists it as "As originally classified". | https://www.classificationoffice.govt.nz/media/documents/date_20250922_Books_banned_in_Aotearoa.pdf ; https://www.classificationoffice.govt.nz/media/documents/20250109_Books_banned_in_Aotearoa_by_title.pdf |
| Canada | unknown | 2002 (claimed) | restricted | unverified | Wikipedia (pointer) says Canada Customs allowed import in 2002; the underlying Edmonton Journal item was not found openable and no customs record was found. | https://en.wikipedia.org/wiki/The_Anarchist_Cookbook (pointer only) |
| United Kingdom | (not a ban) | n/a | do not store as a ban | n/a | Section 58 Terrorism Act 2000 possession prosecutions cite the book; the book itself is not prohibited. | https://www.gov.uk/government/publications/the-terrorism-acts-in-2021/the-terrorism-acts-in-2021-report-of-the-independent-reviewer-of-terrorism-legislation-accessible |

Notes:
- **France (PROBABLE, not verified).** Opened: Le Dicopathe quotes the arrêté of 23 June 1971: "la circulation, la distribution et la mise en vente de la publication en langue anglaise intitulée The Anarchist Cookbook par William Powell, éditée par Lyle Stuart Inc., à New York, sont interdites sur l'ensemble du territoire. Ces interdictions s'appliquent à toute nouvelle édition dudit ouvrage, quels qu'en soient l'éditeur et la langue" (page gives no JO reference, no enabling law, no signatory, no repeal). fr-Wikipedia (OPENED, pointer): ban "from 23 June 1971 to 4 October 2004", JO n° 0144 of 23 June 1971, legal basis **article 14 of the law of 29 July 1881 on the press** (foreign publications), repealed; its footnotes cite Légifrance and Conseil d'État avis n° 380.902 of 10 Jan 2008. A search summary of the fr-Wikipedia list of censored books cites "JO du 23 juin 1971, p. 6051" while the article page says p. 27: **page reference is inconsistent**, so do not store a page. livres-interdits.fr (OPENED) says "interdit depuis le 20 juin 1971", no JO reference. I could not open Légifrance or Gallica (blocked), so **no Journal officiel entry and no second independent source was found**. The enabling law: the existing DB note "article 14 of the 1949 law" (youth publications) is **probably wrong**. The arrêté singles out an English-language publication published in New York and extends to any language, which fits art. 14 of the 1881 law (Interior Minister may ban circulation of foreign-origin publications; opened text at mjp.univ-perp.fr gives art. 14 in its pre-1939 form; search snippets: art. 14 as amended 1939; ECtHR condemned France under it in Ekin, 17 Jul 2001). I did not see the arrêté's own visa, so which law it cites is unconfirmed. Repeal: the "2004" end date comes only from fr-Wikipedia; a search for the Légifrance repeal note failed. Whether the arrêté itself was ever repealed is unknown.
- **Australia (CONFIRMED by an opened source, for the dates I read).** refused-classification.com (OPENED) lists: May 1985, THE ANARCHIST COOKBOOK (C) 1971 (Paperback), NSW; **July 1990**, THE ANARCHIST COOKBOOK + (C) 1989 (Paperback), NSW; August 2000, ANARCHIST COOKBOOK (3.5" Diskette), WA Police Organised Crime/Vice; October 2016, two A4 editions (152 and 160 pages), NSW Police. **Task L is WRONG that the 1989 edition was decided in August 2000**; it was July 1990. The official classification.gov.au title pages (anarchist-cookbook-c-1971, anarchist-cookbook-0) returned 403: the 10 May 1985 day, LN850396, L16/2970 and "no. 271768" from the round-3 summary are **UNVERIFIED by me**, though the month and year match the third-party list. The URL anarchist-cookbook-c-1989 and "anarchists-cookbook" were not opened.
- **New Zealand (CONFIRMED for existence and classification).** I downloaded and extracted both PDFs. Both are real and carry the identical row: "IPT 94-115 | The Anarchist Cookbook | Not held | Indecent Publications Tribunal (1964–1994) | Unconditionally Indecent | As originally classified." PDF creation dates are 9 Jan 2025 and 22 Sep 2025, so the two URL versions are two snapshots of the same list; cite the newer. No decision date is printed; "94" is the reference-number year (inference only). Neither the claim "last book the IPT ever banned" (Reddit/Fandom, not opened; the same list has IPT 94-45) nor a decision date is verified. Decision date and gazette notice: not found (a search showed 1994 Gazette notices on IPT decisions, not opened).
- **Canada (UNVERIFIED).** Searches found no copy of the Edmonton Journal item ("Anarchist book legal", 15 Dec 2002, p. A5 per Wikipedia-mirror citation) and nothing for Memorandum D9-1-1 mentioning the title (D9-1-1 is a generic obscenity policy, 2003 replacement; no title-specific list was seen). No pre-2002 seizure record exists in anything I opened. Treat both the pre-2002 restriction and its 2002 lifting as a lead.
- **UK (CONFIRMED as prosecutions, not a ban).** Independent Reviewer, Terrorism Acts in 2021 (OPENED, HTML), para 7.20: "In 2021, the section 58 offence (information likely to be useful to a terrorist) formed part of the prosecution of the following neo-Nazi adherents: ... Ben John, who had possession of the Anarchist's Cookbook." It does not state the outcome. Max Hill QC note in R v Creagh (OPENED, extracted PDF): Creagh was charged under s.58 for "an online publication called 'Anarchist Cookbook of 2000'"; para 12–14 also lists R v Sneddon (2018, pleaded guilty), R v Roger Smith (2017, 2 years' imprisonment, concurrent) and R v Ahmed and Ahmed (2014, suspended sentences). "The Anarchist Cookbook" is a prosecution exhibit, not a prohibited publication. Existing row GB 2021 (verified): the *source* is verified, the *action* must not be "banned".
- **Germany (UNVERIFIED negative).** The BzKJ index is a dynamic database; I could not query it and general searches returned nothing on the title. Do not add a row.

## 2.2 Safe corrections of existing rows (by country)

| Existing row | Ruling | Correction |
|---|---|---|
| AU 1985 (verified) | CONFIRMED | Keep. Add that later editions were refused in Jul 1990, Aug 2000 (diskette) and Oct 2016; the 2016 decision is not a relaxation. |
| CA to 2002 (verified, restricted) | WRONG confidence | Downgrade to unverified (single Wikipedia-mirror claim citing an unopened newspaper item; no customs record). |
| FR 1971 (reported, art. 14 of 1949 law) | PROBABLE, legal basis likely WRONG | Keep reported; change date to 1971-06-23 (arrêté), set end year unknown (2004 per fr-Wikipedia only); replace "art. 14 of 1949 law" with "arrêté of the Interior Minister; probably art. 14 of the 1881 press law on foreign publications; not confirmed". |
| GB 2021 (verified; s.58) | RE-LABEL | Source verified; action is "prosecution under s.58 TA 2000", not a ban. Do not count as banned. Better: store as a note or non-ban event. |
| NZ 1994 (verified) | CONFIRMED | Keep. Add reference IPT 94-115, classification "Unconditionally Indecent", still listed Sep 2025. Year 1994 is inferred; day unknown. |

## 2.3 Safe new rows

None that reach "verified" status. Optional author-level event (not a ban): Powell's request of 1976 to take the book out of print (see 2.5).

## 2.4 Not importable

- UK s.58 possession prosecutions (2007 acquittal, Creagh, Smith, Sneddon, Walker acquittal, 2020 Cambridge trial, Ben John 2021): prosecutions, not bans. (Only Creagh, Sneddon, Smith, the Ahmed cases and Ben John were verified by me in opened documents; Walker and the 2020 Cambridge trial rest on Task L and pointers.)
- Germany BPjM: nothing found.
- US: no state ban; Feinstein 2015 push to remove from online databases (Wikipedia pointer only); no school-board record found.
- Publisher decisions (Schragis dropping the title 1991; Delta Press 2002): private commercial decisions, not censorship.

## 2.5 Context draft for the book page (about 205 words)

The Anarchist Cookbook was written by William Powell in 1969 and published by Lyle Stuart in New York in 1971. It gives instructions for making explosives and weapons. It has been restricted in a few countries. In Australia, the Classification Board refused classification to the 1971 paperback in May 1985, and later editions were refused again in 1990, 2000 and October 2016. Such publications cannot legally be sold there. In New Zealand, the Indecent Publications Tribunal classified it "Unconditionally Indecent" under reference IPT 94-115, and it still appears on the Classification Office's list of banned books. In France, an order of the Interior Ministry dated 23 June 1971 banned the English edition and any new edition in any language, according to a French reference site; we could not yet check the Journal officiel entry or when the order ended.

In the United Kingdom the book is not banned. It has, however, been used as evidence in prosecutions under section 58 of the Terrorism Act 2000, which covers possessing information useful to terrorists. Those are criminal cases, not a book ban.

Powell converted to Anglicanism in 1976 and asked his publisher to stop printing the book. The publisher refused because it held the copyright. In 2013 he publicly called for it to go out of print.

### Sources
- refused-classification.com, Australian crime and violence list (opened): https://www.refused-classification.com/censorship/publication/crime-violence/
- NZ Classification Office list, 22 Sep 2025 (opened, extracted): https://www.classificationoffice.govt.nz/media/documents/date_20250922_Books_banned_in_Aotearoa.pdf
- NZ Classification Office list, 9 Jan 2025 (opened, extracted): https://www.classificationoffice.govt.nz/media/documents/20250109_Books_banned_in_Aotearoa_by_title.pdf
- Le Dicopathe quoting the arrêté (opened): https://www.dicopathe.com/des-livres-dangereux-1ere-partie-the-anarchist-cookbook/
- fr-Wikipedia (opened, pointer): https://fr.wikipedia.org/wiki/The_Anarchist_Cookbook
- Independent Reviewer, Terrorism Acts in 2021, para 7.20 (opened): https://www.gov.uk/government/publications/the-terrorism-acts-in-2021/the-terrorism-acts-in-2021-report-of-the-independent-reviewer-of-terrorism-legislation-accessible
- Max Hill QC note, R v Creagh (opened): https://terrorismlegislationreviewer.independent.gov.uk/wp-content/uploads/2018/10/R-v-Daniel-Creagh-MHQC.pdf
- Powell's account of the 1976 letter, Ken Shirriff's FAQ (opened; the 1976 refusal is described there): https://static.righto.com/anarchist-cookbook-faq.html
- Guardian 19 Dec 2013, Powell (not opened, blocked; headline and date confirmed only via search results): https://www.theguardian.com/commentisfree/2013/dec/19/anarchist-cookbook-william-powell

### Check by a human
1. France: find the Journal officiel of June 1971 (Légifrance/Gallica) and read the arrêté's visa to settle the enabling law (1881 art. 14 vs 1949 art. 14), exact date, and signatory; also confirm any abrogation (fr-Wikipedia gives 4 Oct 2004 only).
2. Open the classification.gov.au title pages in a normal browser to verify 10 May 1985, LN850396, 31 Oct 2016, L16/2970.
3. NZ: confirm the decision date of IPT 94-115 (NZ Gazette 1994) and the claim that it was the last IPT ban.
4. Canada: obtain the Edmonton Journal item (ProQuest 252946714) and any CCRA/CBSA record before restoring any Canada row.
5. Guardian 2013 piece: open it before quoting Powell's words. Powell's 1976 letter and publisher chain (Barricade Books 1989–91, Schragis 1991, Delta Press 2002) are only on Wikipedia and a seller page here; the Shirriff FAQ says rights were sold in the early 1980s and the book is "currently" with Barricade, which conflicts in detail with the Wikipedia chain.
6. Germany BzKJ index: run a manual title search.

---

# 3. Where the two earlier runs disagree or are wrong

- Egypt novel: Task K and Resetdoc wrong, round-3 summary right (confirmed with State Dept text and ynet).
- Task K "Lebanon only country" and "Jordan = film": wrong; Jordan confiscation of the book in 2005.
- Task K Russia "CONFIRMED as negative": I could not open its sources; result is only "no ban found".
- Task K "Iran CONFIRMED... all snippet": now opened; wording holds.
- Task L Australia: 1989 edition is July 1990, not Aug 2000; rest consistent.
- Task L Canada "PROBABLE": downgraded to unverified.
- Round-3 summary: NZ URL "20250109" and "20250922" both valid and identical; decision date not printed (as it says), "94" suggests 1994.
- Round-3 summary France lead "23 June 1971, p. 6051": fr-Wikipedia article gives p. 27 and a 0144 number; unresolved.
