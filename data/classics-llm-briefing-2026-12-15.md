# Briefing: primary-source research on bans of 12 classic books (for ChatGPT Deep Research / Mistral Le Chat)

How to use: copy the **shared rules** plus ONE of the five task blocks (A to E) into the other model, in its web-search / deep-research mode. Five separate runs give better results than one giant run. Paste each answer (and the downloaded file) back to me.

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

## Task block A: Marx (*The Communist Manifesto*, *Das Kapital*)

Already in our data: Manifesto: Argentina 1976, Germany 1933, Japan 1929, New Zealand 1940–42, Portugal 1974, South Africa 1950. *Das Kapital*: Spain 1939, South Korea 1948, Portugal 1933. (Several of these are single-source and need checking.)

Open questions, in priority order:
1. **Tsarist Russia / Russian Empire**: censorship history of the Russian translations (Manifesto 1869 Bakunin/Geneva; *Das Kapital* vol. 1 Russian translation 1872 was passed by the censor as "too difficult to be read": verify). Any ban, confiscation or prosecution for possession (1870s–1917).
2. **Nazi Germany and annexed or occupied states**: *Das Kapital* and the Manifesto in the 1933 book burnings and the "Liste des schädlichen und unerwünschten Schrifttums"; Austria 1938; occupied Netherlands, Belgium, Norway, Denmark, France (Liste Otto), Czech lands, Poland: which lists name them.
3. **Franco's Spain and the Estado Novo (Portugal)**: archive files (AGA censorship file numbers; Torre do Tombo / PIDE records), dates of the first legal editions (Spain 1970s?).
4. **Other anti-communist regimes and McCarthy-era / Cold-War bans**: Greece (1936 Metaxas, junta 1967–74), Turkey (1925 and later laws), Chile (1973 junta, book burnings), Argentina (1976–83), Brazil (1964–85), Indonesia (1966 MPRS decree XXV and later Attorney-General bans), South Korea (National Security Act), Taiwan (martial law), Iran (Shah era), South Africa (Suppression of Communism Act 1950), Rhodesia, Kenya, Malaysia, Singapore, Spain 1939.
5. **Fascist Italy, Hungary (Horthy), Romania (1930s), Yugoslavia (1920s Obznana), Finland (1930s)**: lists or court cases naming the Manifesto or *Das Kapital*.
6. **Customs / import bans in the English-speaking world**: Australia (Customs prohibited-imports lists, 1920s–40s), New Zealand, Canada (Customs lists, Section 98 Criminal Code), Ireland, UK colonial India and Africa (Sea Customs Act notifications).
7. **United States**: state criminal-syndicalism laws, Smith Act prosecutions in which the Manifesto was evidence, library and school removals.
8. Anything in **China, Japan (pre-1945 Peace Preservation Law), Korea (Japanese rule)**: cite the legal instrument.

## Task block B: Cold-War literature (*Doctor Zhivago*, *The Gulag Archipelago*, *Darkness at Noon*, *One Day in the Life of Ivan Denisovich*)

Already in our data: *Zhivago*: USSR 1957, Canada 2019 (school), one US school row. *Gulag Archipelago*: Poland 1974, USSR 1973. *Darkness at Noon*: Hungary 1957, USSR 1941. *Ivan Denisovich*: East Germany 1964, USSR 1974.

Open questions, in priority order:
1. **USSR**: for each book the exact Glavlit or Central Committee decision, the date of the first legal publication (*Zhivago* 1988 in *Novy Mir*; *Gulag Archipelago* 1989 in *Novy Mir*; *Darkness at Noon*? ; *Ivan Denisovich*: published 1962, withdrawn from libraries 1974?), and prosecutions for samizdat or tamizdat copies (Article 70/190-1).
2. **Czechoslovakia, Poland, Romania, Bulgaria, Hungary, East Germany, Yugoslavia, Albania**: per book, bans, library withdrawals or non-publication, with the censorship-office or ministry decision and the first legal edition (year, publisher). Czechoslovakia after 1968 (*Ivan Denisovich* and *Gulag* withdrawn?), Poland 1970s (GUKPPiW), East Germany 1964/1974.
3. **China, North Korea, Cuba, Vietnam, Mongolia**: any ban or de facto non-publication (the Chinese *Zhivago* of 1958/59 "internal" edition; *Gulag Archipelago* in China).
4. **Italy, India, Japan, Egypt and others where the *Zhivago* publication was blocked or diverted**: e.g. India (Nehru and the 1958–59 *Zhivago* pressure), Egypt, Lebanon; the Feltrinelli publication story is context, not a ban.
5. **Western or Free-world bans**: *Darkness at Noon* in France (1940s), Spain, Portugal, Greece, South Africa; *Gulag Archipelago* in countries where communist-aligned governments or publishers blocked it (for example Angola, Mozambique, Ethiopia, Libya: check whether any source exists).
6. **Russia today**: any recent removals (2020s) of these books from libraries, or "foreign agent" / extremist-materials consequences. Do not report mere sales trends.
7. **Canada 2019 (*Zhivago*)** and US school removals: verify the Canadian case (school or library, date, authority).

## Task block C: *Brave New World* (Aldous Huxley, 1932)

Already in our data: Argentina 1976, Australia 1932, Canada 1980, Ireland 1932, plus 44 US school/library rows.

Open questions:
1. **Australia 1932**: Customs prohibition or state-level action; exact start, end (lifted?), and instrument. Check the National Archives of Australia (NAA) series, the Commonwealth Gazette and Trove press.
2. **Ireland 1932**: the Censorship of Publications Board's prohibition order (date, order number) and when it lapsed or was revoked. Also **Northern Ireland**.
3. **India**: the claim that it was banned (1967?), **Soviet Union and Eastern bloc**, **South Africa** (Publications Control Board), **Spain / Portugal** (AGA / Torre do Tombo files), **Italy, Greece, Japan, Singapore, Malaysia, Egypt, Iran, Saudi Arabia**: documented bans with authority and dates. Say plainly where no source exists.
4. **Canada 1980**: what exactly happened (school board? province? which place, which authority?).
5. **Argentina 1976**: a source that names *Brave New World* in a junta list, decree or seizure; otherwise say not found.
6. **Nazi Germany**: whether it appeared on any list (1933+).

## Task block D: Mid-century American classics (*Fahrenheit 451*, *The Catcher in the Rye*)

Already in our data: *Fahrenheit 451*: only 5 US school rows. *Catcher in the Rye*: Australia 1957, Ireland 1951, plus 4 US school rows.

Open questions:
1. ***Catcher in the Rye***: Ireland (Censorship of Publications Board: date of the order, lapse), Australia (1957 Customs ban: instrument, end date; state-level bans), New Zealand, Canada (Customs; school board cases), South Africa, Soviet Union (the 1960 Russian translation, the "Над пропастью во ржи" story: any restriction), Eastern bloc, India, Japan, China, Turkey, Arab world. The famous US cases (Issaquah WA 1978, Anaheim, Oklahoma, Newport-Mesa etc.): which are verifiable with a school board record or contemporaneous newspaper?
2. ***Fahrenheit 451***: the 1967 Ballantine "Bal-Hi" expurgated school edition (a censorship event); Soviet Union and Eastern bloc (any ban or non-publication, first legal Russian edition), South Africa (Publications Control Board), Ireland, Australia (customs), Canada, China, Cuba, Iran, Saudi Arabia, and any recent school or prison removals outside the US (and the US ones that can be verified with a school-board record or contemporaneous newspaper). Distinguish the novel from the graphic novel and the films.
3. For both: **prison systems** (US state prison lists) and **Canada/UK school** cases.

## Task block E: Nineteenth-century and scientific classics (*Uncle Tom's Cabin*, *On the Origin of Species*, *The Diary of a Young Girl*)

Already in our data: *Uncle Tom's Cabin*: US 1852 (Southern states?), plus 2 US school rows. *Origin of Species*: Germany 1933, Greece 1937, Malaysia 2006, Yugoslavia 1935, plus 1 US school row. *Diary of a Young Girl*: Lebanon 2009, Malaysia 2014, plus 5 US school rows.

Open questions:
1. ***Uncle Tom's Cabin***: Tsarist Russia (1850s–60s ban?), Southern US state laws and postal seizures (1850s: which states, which statutes, which prosecutions), Nazi Germany, Soviet Union, South Africa (Publications Control Board), Austria and other European states of the 1850s (Papal States Index? Habsburg censorship), Cuba under Spain, and later US school removals and the 1950s–60s challenges.
2. ***On the Origin of Species***: the Index Librorum Prohibitorum (Darwin works: was *Origin* ever listed?), Ireland, Tennessee (Butler Act 1925; the book itself), Soviet Union (Lysenko era: restrictions on publication/teaching), Turkey (school curricula 2017+ is NOT a book ban: separate), Greece 1937, Yugoslavia 1935, Germany 1933, Spain under Franco, Portugal, Malaysia 2006 (which edition, which authority), Indonesia, Saudi Arabia, Iran, Egypt. Distinguish textbook/curriculum decisions from book bans.
3. ***The Diary of a Young Girl***: Lebanon 2009 (authority and reason), Malaysia 2014 (KDN gazette?), plus other bans or restrictions: Arab League boycott lists, Alabama and Virginia school cases (verify the 2010 Culpeper VA case and the 1983 Alabama textbook review), the Texas/Florida 2023–25 cases (distinguish the book from the graphic adaptation), Japan 1990s vandalism (not a ban), Russia 2010s (any removal), South Africa, Iran, Egypt. Also the *Diary* abridged vs. definitive edition issues are NOT bans.
4. For all three: **Nazi book-burning and "Liste des schädlichen und unerwünschten Schrifttums"** entries and the Nazi-occupied states; **Index of the Catholic Church**; and **Franco / Salazar** archive files.

---

## Return format reminder

End your answer with the downloadable file link (`.md` and, if possible, `.csv`), and make sure **every row has at least one working source URL you opened**. Rows without a source go in a separate "leads without sources" list.
