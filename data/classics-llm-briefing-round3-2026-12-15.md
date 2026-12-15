# Briefing 3: primary-source research on bans of 4 high-traffic books (for ChatGPT Deep Research / Mistral Le Chat)

How to use: copy the **shared rules** plus ONE task block (J to M) into the other model, in its web-search / deep-research mode. Four separate runs give better results than one giant run. Paste each answer (and the downloaded file) back to me.

These four books are among the most visited pages on the site. Their rows were seeded from generic Wikipedia attributions, many with a placeholder year, so the job is both to **verify what we have** and to find what is missing. "Not found" is a valid answer.

---

## Shared rules (paste with every task block)

You are helping a public, non-commercial documentation project about banned and censored books. I need **primary-source verification** of bans, import prohibitions, seizures, prosecutions and removals for the books named in the task block, by country and period. Accuracy matters more than coverage: "not found" is a valid and useful answer.

**Evidence rules**
- Only report what a source actually states. Never infer a year, court, ministry or law. If a source gives no year, write "year not stated".
- For every claim give: country, nature (outright ban / import or customs prohibition / court-ordered seizure / publisher prosecution / library or school removal / de facto non-publication / text cut by censors / "challenge only"), start and end year (or "ongoing"), the exact legal or administrative basis (law and article, court and case number, gazette and notice number, ministerial order, archive file number), and the **full URL** of the source plus a one-sentence paraphrase of what the source says (no long quotes).
- Prefer primary sources: legislation, official gazettes, court judgments, parliamentary records, national-archive catalogues, national-library pages, digitised newspapers of the period. Then peer-reviewed or archive-based scholarship. Wikipedia only as a pointer to its references, never as the final source. Do not cite banned-books.org or other aggregator sites (Voidly, isitbanned, "banned books" listicles) as evidence.
- Separate clearly: "banned" vs "restricted/cut" vs "never published but not banned" vs "a challenge that did not lead to removal" vs "a different book" (adaptations, sequels, abridgements, books ABOUT the book, and books with similar titles are separate works; Orwell's *Animal Farm* is not *1984*).
- Label each finding **CONFIRMED** (primary source, or two independent reliable sources), **PROBABLE** (one reliable source) or **UNVERIFIED** (lead only). Say whether you actually opened the page or only saw a search snippet. If a page was blocked, say so; do not guess its content.
- Search in the local language as well (German, French, Spanish, Portuguese, Russian, Czech, Polish, Romanian, Hungarian, Chinese, Afrikaans, Japanese, Korean, Greek, Turkish, Arabic, as relevant).
- Do not summarise from memory. Do not fabricate links; every URL must be one you opened.

**Output format (important)**
1. Produce a **downloadable file** (Markdown `.md`, and if you can also a `.csv`) containing the full results, and give me the download link. If you cannot create a downloadable file, put the whole result in ONE code block so I can copy it in one go.
2. One row per finding, columns: `Book | Country | Nature | Start | End | Legal basis / reference number | Source URL(s) | What the source says (1 sentence) | Opened page? (yes/snippet only/blocked) | Confidence`.
3. After the table: (a) corrections to the "already known" list below (what is wrong or overstated and why, with URLs), (b) the questions you could **not** resolve and what you tried, (c) a short list of the best primary sources found (gazettes, archive series, digitised newspapers) that I should open myself.

---

---

## Task block J: *The Satanic Verses* (Salman Rushdie, 1988)

Already in our data (22 countries, all marked as bans): Bangladesh Nov 1988, Brunei 1989, Egypt 24 Nov 1988, Indonesia Mar 1989, India 5 Oct 1988 (customs/import, Finance Ministry), Iran 1988, Jordan 1989, Kenya Mar 1989, Kuwait (no year), Sri Lanka by Dec 1988, Malaysia 1989 (KDN, gazette), Pakistan 24 Nov 1988, Qatar 1988, Saudi Arabia 24 Nov 1988, Sudan Nov 1988, Singapore Mar 1989 (Undesirable Publications Act), Somalia 24 Nov 1988, Thailand Mar 1989, Turkey 1989, Tanzania (no year), Venezuela Jun 1989, South Africa Nov 1988 to Jan 2002 (apartheid publications law).

Most of these come from one Wikipedia list citing a single secondary source (Netton); several give identical dates ("24 November 1988") that look copied. None of them has been checked against a primary source.

Open questions, in priority order:
1. **India**: the customs notification of 5 Oct 1988 (number, ministry, section of the Customs Act), the Delhi High Court / Supreme Court history, and whether the ban was ever lifted. Also the later Rushdie appearance bans (Jaipur 2012) as a separate matter.
2. **South Africa**: Publications Control Board / Appeal Board decision, the date, and the 1991 and 2002 decisions (formal unbanning).
3. **Pakistan, Bangladesh, Sri Lanka, Egypt, Sudan, Somalia, Saudi Arabia, Qatar, Kuwait, Jordan, Kenya, Tanzania, Thailand, Singapore, Malaysia, Indonesia, Brunei, Venezuela, Turkey**: for each, the instrument (gazette notice, ministerial order, customs list, court order), exact date, and whether it is still in force. Say "year not stated" where a source does not give one. Flag any country where you can find only the Wikipedia list.
4. **Countries NOT in our list** where a ban, import prohibition or de facto non-publication is documented: for example Japan, Mauritius, Zimbabwe, Nigeria, Mozambique, Uganda, Gambia, Afghanistan, Syria, Libya, Lebanon, Oman, UAE, Morocco, Algeria, Tunisia, Russia, China, North Korea.
5. **Later events as separate rows, not as bans of the book**: the 14 Feb 1989 fatwa (not a ban order), bookshop bombings and the murder of the Japanese translator Hitoshi Igarashi (1991), attacks on Italian and Norwegian publishers; the withdrawal and re-release of the paperback in the US and UK (1989) by the publishers, which is not a state ban.
6. **Turkey**: whether the book has ever been legally published in Turkish and the Sivas 1993 events; keep that apart from the ban question.
7. **Today**: is there any country that has lifted its ban since 2000 (India's customs ban status after 2022 when the notification could not be produced in court is a known story: check the Delhi High Court order of November 2024 and what it decided).

## Task block K: *The Da Vinci Code* (Dan Brown, 2003)

Already in our data (10 rows): Lebanon 2004 (reported), Iran 2006 (publishing ban announced July 2006), India 2006 (film release barred by some states; unverified), Pakistan 2006 (film; unverified), Jordan 2006, Qatar 2004, Saudi Arabia 2004, Russia 2006 (all four with "source needed", unverified), plus US rows.

Many of these rows appear to concern the 2006 **film**, not the book. A film is a different work, so that has to be separated.

Open questions, in priority order:
1. **Lebanon**: the 2004 action: was it the General Security directorate, a court, or a Catholic Church request? Date, and whether it covered the book.
2. **Iran**: the Ministry of Culture and Islamic Guidance action: date, whether it was a publisher's licence or a ban on sale, and whether it was the book or the film.
3. **Jordan, Qatar, Saudi Arabia, Kuwait, Egypt, Syria, UAE, Pakistan, Bangladesh, Malaysia, Singapore, Indonesia**: book or film, instrument, date. Say plainly where a ban concerned only the film.
4. **India**: the film in 2006 (states) and a 2004-06 case about the book (Christian groups, Goa, Nagaland, Mizoram; the Bombay High Court; Mumbai, 2006). Which of these concerned the book?
5. **Russia, Belarus, Ukraine, Georgia, Armenia**: any action against the book (Orthodox Church requests); do not report a 2006 film event as a book ban.
6. **Philippines, South Korea, China, Hong Kong, Thailand, Vietnam, Sri Lanka**: film or book restrictions; date and authority.
7. **Catholic and church-led actions**: Opus Dei and Vatican statements (not bans), library removals in the US, UK, Ireland, Canada, Australia, schools or parishes; the 2004 Vatican calls to boycott. Keep them separate from state bans.
8. **Court cases about the text itself** (the plagiarism suits, 2006 UK High Court) are **not** censorship; list them only so I can exclude them.

## Task block L: *The Anarchist Cookbook* (William Powell, 1971)

Already in our data: Australia 1985 (refused classification, re-classified 2020s), Canada to 2002 (customs restriction lifted), France 1971 (ministerial decree, Article 14 of the 1949 law), Great Britain 2021 (terrorism prosecutions; not a ban on the book), New Zealand 1994 (Indecent Publications Tribunal), plus US rows.

Open questions, in priority order:
1. **France 1971**: the arrêté or décret (date, Journal officiel number, who signed it) and whether the prohibition was ever lifted. Was it the French translation or the English book?
2. **Australia**: the Classification Board decision (date, classification number, which edition) and whether a later reclassification or review changed it; plus the earlier customs history if any.
3. **New Zealand**: the Tribunal / Classification Office decision (number, date, whether it was a ban on the book as published, and the current status).
4. **Canada**: instrument and date of the customs restriction (Memorandum D9-1-1?) and of the 2002 lifting; the Customs Tariff item.
5. **United Kingdom**: not a ban, but the legal status: Terrorism Act 2000 section 58 cases (R v. ...), sales on Amazon and the 2017/2019 withdrawals, and whether any customs prohibition ever existed.
6. **Other countries**: Germany (BPjM listing, date and delisting), Ireland, Italy, Spain, Netherlands, South Africa, India, Singapore, Malaysia, Brazil, Argentina, Chile, Japan: any prohibition or index entry.
7. **The author's later stance**: William Powell disowned the book (1976 and 2013 statements) and asked the publisher to stop printing it. Give the primary source (his own text, or a dated interview) and the publisher's decision (out of print? still in print?).
8. **US**: any court, library or retailer removal that is documented (not just a challenge); school and library bans if any.

## Task block M: *The Handmaid's Tale* (Margaret Atwood, 1985)

Already in our data: Iran 1985 (unverified, "source needed"), plus about 125 US school and library rows (mostly from the PEN America index).

Open questions, in priority order:
1. **Iran**: any ban or import prohibition of the book (or of the TV series), instrument and date; say plainly if none is found.
2. **Canada**: documented school or library challenges (Ontario, Alberta, British Columbia, Nova Scotia), board records or newspapers.
3. **United Kingdom, Ireland, Australia, New Zealand**: school or library actions with sources.
4. **Portugal 1980s**: the claim of a removal in the 1980s that appears on lists; real or not?
5. **Other countries**: Russia, Belarus, Poland, Hungary, Turkey, China, Saudi Arabia, India, Singapore, Malaysia: book or series; do not report a ban of the TV series as a book ban.
6. **United States**: the earliest documented challenges (1986 onward; Texas, Oregon and others) with a board record or period newspaper; and the **2022 to 2025** high-profile cases (Texas SB 12/13, Florida, Wentzville, Rapid City): any outcome (restored, still removed) that PEN America has not reported.
7. **Atwood's response**: the "unburnable" edition (Penguin Random House / Sotheby's 2022): a publicity project, not a ban; confirm the facts so I can write it correctly.
8. Check which of the 125 US rows are for a school year that the source does not state; flag any that look like duplicates of the same district and year.
