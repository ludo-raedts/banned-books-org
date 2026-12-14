# Mein Kampf: ban and restriction coverage research (2026-12-14)

Read-only research. Nothing was imported, changed or committed in the database. Sources are cited per finding. Confidence labels: CONFIRMED (primary source, or two independent reliable sources), PROBABLE (one reliable source, or reliable sources that are partly inconsistent), UNVERIFIED (lead only).

Limits of this pass: the web-search tool returned summaries rather than full texts. Most findings below rest on one dated contemporary news source (JTA archive) or one court or government page. Items marked PROBABLE or UNVERIFIED need a primary-source check (legislation, judgment, gazette) before any import.

## (a) DB status

Book rows that contain "Mein Kampf" in the title (6), of which only one is the work itself:

| id | slug | note |
|---|---|---|
| 557 | `mein-kampf` | The work. Title "Mein Kampf", first_published_year 1925, language en, isbn13 9781523296385. No separate "My Struggle" or translation rows exist. |
| 14401 | `hitler-mein-kampf-par-lui-meme` | A different (French commentary) book. |
| 15016 | `face-a-hitler-et-a-mein-kampf` | A different book (Liste Otto). |
| 22275 | `adolf-hitlers-mein-kampf-dichtung-und-wahrheit` | A different book (1936 study). |
| 22538 | `adolfo-hitler-e-o-seu-livro-mein-kampf` | A different book (PT, 1939). |
| 33468 | `meine-erlosten-in-busse-kampf-und-wehr` | Unrelated title (Index 1938 import); a text match only. |

Bans on book 557: **10 rows**. Bans on all six rows: 16. The 6 bans on the other books are about other works and should not be counted as Mein Kampf bans.

| ban id | country | scope | action / status | years | source (via ban_source_links) | assessment |
|---|---|---|---|---|---|---|
| 588 | DE | government | banned / historical | 1945-2015 | Wikipedia "Mein Kampf" | Correct as the copyright-based reprint block. Text also says the unannotated text "remains restricted (§130 StGB)"; that is a post-2015 regime and is not modelled. |
| 589 | AT | government | banned / active | 1945-ongoing | Wikipedia list of books banned by governments, and Wikipedia "Mein Kampf" | **Overstated.** The Verbotsgesetz bans Nazi activity; no source found names Mein Kampf as banned, or states that printing or distributing it is prohibited. de.wikipedia says it names no ban for Austria. See "Austria" below. Sourced to Wikipedia only. |
| 590 | NL | government | banned / historical | 1974-2018 | Wikipedia "Mein Kampf" | **Questionable end year.** Dutch reporting says sale remained prohibited, and the 2014-2017 Amsterdam case was an acquittal under art. 137e Sr/art. 10 ECHR, not a repeal. The 2018 annotated edition did not repeal the ban. "Dutch State held the rights" is not found in sources. |
| 592 | CZ | government | banned / active | 1945-ongoing | Wikipedia "Mein Kampf" | **Vague.** The start year 1945 has no source. The well-documented event is the 2000 Otakar II edition and the prosecution of the publisher (2000-2004). No evidence of a current ban was found. |
| 570 | RU | government | banned / active | 2010-ongoing | Wikipedia ban list, Wikipedia FSEM (locator "FSEM No. 604") | Correct. See "Russia" below. |
| 5061 | GT | government | banned / historical | no year | Wikipedia ban list | UNVERIFIED. Description honestly says the year is unknown. Not checked further. |
| 13115 | LV | government | banned / active | 1995-ongoing | Wikipedia "Mein Kampf" | 1995 confiscation of about 2,000 copies and charges: supported. "Active" ban: PROBABLE only. |
| 44116 | US (TX, New Braunfels ISD) | school | banned / active | 2025-ongoing | Texas Freedom to Read Project tracker, public-information release | Plausible and well sourced. Not re-verified. |
| 55325 | FI | public_library | banned / historical | 1944-NULL | Ekholm 1944-46 (JYX) | Correct, but **year_ended is NULL**; the description states a 1944-46 campaign, so year_ended should be 1946. |
| 58437 | CA | public_library | challenged / historical | 2017 | CFLA-FCAB survey | Correct as a challenge; not a ban. Must not be counted as a ban. |

Not on book 557 although they concern the same title family: the French Liste Otto rows (28056, 28631, 28451) and DE 1938 (39383) belong to other books. Index 1938 ban 55099 (VA, "decree of 1925") belongs to book 33468; Mein Kampf itself was not placed on the Index (see de.wikipedia, below). Nothing is wrong with those rows as such, but none of them is a Mein Kampf ban.

## (b) Findings table

Years are as stated by the sources. "n/s" means the source does not state it.

### Country bans, restrictions and legal regimes

| Country | Nature | Start | End | Basis | Sources and evidence | Conf. |
|---|---|---|---|---|---|---|
| Germany | Copyright-based block on any reprint (state rights holder) | 1945/1948 (estate confiscated 1948, final 24 Jan 1949; rights to Bavaria later) | 31 Dec 2015 | Bavarian state copyright (Allied/denazification confiscation of the estate); §64 UrhG, 70 years | de.wikipedia "Mein Kampf" (1948 confiscation, rights to Bavaria 1951/1965); husovec.eu (2016) https://husovec.eu/2016/03/a-copyright-story-of-infamous-book-html/ ; bpb.de https://www.bpb.de/politik/extremismus/rechtsextremismus/216305/helfen-gesetze-gegen-mein-kampf | CONFIRMED |
| Germany | Court-ordered stop of a commented excerpt reprint ("Zeitungszeugen") and of a UK reprint | 2012 | n/a | Copyright; LG München I; OLG München 29 U 1204/12 | husovec.eu; de.wikipedia | PROBABLE |
| Germany | Unabridged, uncommented reprint treated as incitement (Volksverhetzung) | 2016 | ongoing | §130 StGB; AG Forchheim, 27 Oct 2016, Az. 1 Ds 1108 Js 6660/16 (per en.wikipedia) | en.wikipedia "Mein Kampf" (ref. 61/62); infranken.de on the Bamberg/Forchheim proceedings https://www.infranken.de/lk/forchheim/buchhaendlerin-erhaelt-bewaehrungsstrafe-nach-volksverhetzung-art-3075136 ; Bavarian Landtag reply https://www.bayern.landtag.de/www/ElanTextAblage_WP17/Drucksachen/Schriftliche%20Anfragen/17_0013190.pdf (Bavarian government view that uncommented distribution is mainly §130 StGB) | PROBABLE (the Forchheim file number itself is from Wikipedia only) |
| Germany | Federal media-protection list (BPjM/BzKJ), List B, absolute distribution ban for the reprint | Feb 2018 (per de.wikipedia) | ongoing | Youth-protection law (JuSchG) | de.wikipedia only; en.wikipedia says "added after the Forchheim ruling". Check BzKJ list directly. | UNVERIFIED |
| Germany | Legal: possession, purchase and trade in old copies; critical IfZ edition (Jan 2016) | n/a | n/a | BGH 3 StR 182/79 (1979): "pre-constitutional" work, not §86 StGB propaganda | bpb.de; en.wikipedia | CONFIRMED (this is "legal with conditions", not a ban) |
| Germany (Allied zones) | General order to remove Nazi/militarist literature from libraries and bookshops; Mein Kampf not named in the sources found | 1946 (Order No. 4, 13 May 1946; Official Gazette No. 7, 31 May 1946) | n/s | Allied Control Council Order No. 4 | FRUS 1946 vol. V https://history.state.gov/historicaldocuments/frus1946v05/d435 ; Time https://time.com/archive/6773265/germany-read-no-evil | PROBABLE as a general measure; UNVERIFIED that Mein Kampf was named. The Soviet-zone "Liste der auszusondernden Literatur" (1946 onward) was not checked; a likely source for a title-level row. |
| Austria | No source found that names Mein Kampf as banned. Verbotsgesetz 1947 (1945 StGBl. 13) bans Nazi revival; sale and distribution of the uncommented text may be prosecutable; antiquarian possession is not clearly illegal. Antiquarian and bookshop sales of the IfZ edition took place (Morawa). | n/a | n/a | Verbotsgesetz | RIS https://www.ris.bka.gv.at/Dokumente/Erv/ERV_1945_13/ERV_1945_13.html ; de.wikipedia (no ban named) | UNVERIFIED as a "ban"; the existing DB row is not supported |
| Netherlands | Sale/printing prohibited; possession not punishable | 1974 per Dutch/English reporting | no formal end found | Art. 137e Sr (hate-speech provision, per the NJ annotation) | IViR annotation to NJ 2017/259 https://www.ivir.nl/publicaties/download/Annotatie_NJ_2017_259.pdf ; Hoge Raad 14 Feb 2017, ECLI:NL:HR:2017:220, https://nos.nl/artikel/2158207-galeriehouder-die-mein-kampf-verkocht-definitief-vrijuit ; DutchNews https://www.dutchnews.nl/2016/02/shop-owner-who-sold-mein-kampf-cleared-of-spreading-hatred ; the 1974 year (and the "1980s ruling" in en.wikipedia) conflict and need a primary Dutch source | PROBABLE; start year uncertain between 1974 and the 1980s |
| Netherlands | Case outcome: antiquarian seller acquitted (2014 first instance, 2016 appeal, 14 Feb 2017 Supreme Court) | 2014 | 2017 | Art. 10 ECHR | NOS, DutchNews as above | CONFIRMED (this is a court ruling that narrows the ban, not a ban) |
| Netherlands | Annotated edition "Mijn Strijd" (Prometheus) published Sept 2018 | 2018 | n/a | n/a | DutchNews https://www.dutchnews.nl/news/2018/08/annotated-dutch-translation-of-hitlers-mein-kampf-published-this-week/ | CONFIRMED (does not by itself end the ban) |
| Russia | Declared extremist material by court; on the Federal List of Extremist Materials, entry 604 | 24 Mar 2010 (Kirovsky District Court of Ufa); publicised 26 Mar 2010 | ongoing | Federal Law 114-FZ "On Counteracting Extremist Activity"; FSEM list | Court decision on Wikisource https://ru.wikisource.org/wiki/%D0%A0%D0%B5%D1%88%D0%B5%D0%BD%D0%B8%D0%B5_%D0%9A%D0%B8%D1%80%D0%BE%D0%B2%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D1%80%D0%B0%D0%B9%D0%BE%D0%BD%D0%BD%D0%BE%D0%B3%D0%BE_%D1%81%D1%83%D0%B4%D0%B0_%D0%B3._%D0%A3%D1%84%D1%8B_%D0%BE%D1%82_24.03.2010_%D0%BE_%D0%BF%D1%80%D0%B8%D0%B7%D0%BD%D0%B0%D0%BD%D0%B8%D0%B8_%D0%BA%D0%BD%D0%B8%D0%B3%D0%B8_%C2%AB%D0%9C%D0%B0%D0%B9%D0%BD_%D0%BA%D0%B0%D0%BC%D0%BF%D1%84%C2%BB_%D1%8D%D0%BA%D1%81%D1%82%D1%80%D0%B5%D0%BC%D0%B8%D1%81%D1%82%D1%81%D0%BA%D0%B8%D0%BC_%D0%BC%D0%B0%D1%82%D0%B5%D1%80%D0%B8%D0%B0%D0%BB%D0%BE%D0%BC ; Jurist https://www.jurist.org/news/2010/03/russia-prosecutors-ban-mein-kampf-for/ | CONFIRMED. **The brief's "Khanty-Mansiysk 2010" is not supported**: the Ufa ruling is the one found; a Khanty-Mansiysk-area item in the same week was a Scientology case (OSCE). |
| Russia | Earlier: site/web-library blocks (Khabarovsk region 2010, limited on appeal; St Petersburg 2009 removal of an annotated edition from a history site) | 2009-2010 | n/s | Extremism law | Moscow Times https://www.themoscowtimes.com/2010/08/10/meaning-lost-in-extremist-list-a567 ; UPI https://www.upi.com/Top_News/2009/07/13/Web-site-closed-for-offering-Hitler-book/UPI-79071247496195/ | PROBABLE |
| USSR / Russia | Translation circulated only to party circles in the USSR; a de-facto ban lifted in 1992 when a full edition sold openly in Moscow | n/s to 1992 | 1992 | Soviet censorship (Glavlit, special collections) | de.wikipedia; Moscow Times https://www.themoscowtimes.com/1993/05/07/sale-of-mein-kampf-stirs-fears-of-hatred-a218568 | UNVERIFIED (no formal USSR ban text found) |
| Czech Republic | Publisher of the Czech edition prosecuted for promoting a movement suppressing rights (Art. 260 Penal Code); conviction, Supreme Court reversal, retrials, reduced sentence | Mar 2000 edition; appeal upheld 25 Feb 2002; reduced Aug 2003; de.wikipedia says 3-year suspended sentence 2004 | n/a | Art. 260 Criminal Code (1961) | JTA https://www.jta.org/archive/a-czech-publisher-lost-his-appeal-for-publishing ; Radio Prague https://english.radio.cz/node/8512440 | CONFIRMED as prosecutions; the sequence of sentences is inconsistent between sources. Not a standing statutory ban. |
| Czechoslovakia | Communist-era suppression | n/s | n/s | n/s | Only the existing DB text; no independent source found | UNVERIFIED |
| Hungary | Prosecutors suspended sales of the 1996 Hungarian translation (about 2,000 sold); court review pending | Oct 1996 edition; JTA 17 Dec 1996 | n/s | Law against incitement to racial hatred | JTA https://www.jta.org/archive/hungarian-jewish-protests-lead-to-ban-of-mein-kampf-2 ; the article says the book was banned under the postwar communist regime | PROBABLE (one source; no outcome found) |
| Hungary | Communist-era ban | n/s | 1989-90? | n/s | JTA statement above | UNVERIFIED |
| Romania | Government ban on import/translation of Nazi anti-Jewish literature, Mein Kampf named | 1933 (per JTA, "since the Nazis took power") / JTA 6 Sep 1934 | lifted, JTA 10 Oct 1935 | n/s | JTA https://www.jta.org/archive/rumania-shuts-lid-on-influx-of-nazi-literature ; https://www.jta.org/archive/rumania-lifts-ban-on-hitlers-book | PROBABLE (two JTA items, no legal text; the two dates fit a ban from 1933-34 to Oct 1935) |
| Romania | First full translation confiscated (about 10,000 copies); Prosecutor General overturned the ban on 27 May 1993, then declined again on 8 Nov 1993 | Apr 1993 | 27 May 1993 / 8 Nov 1993 | "Art. 166 Penal Code" is Wikipedia's claim and is not confirmed | en.wikipedia (ref. 92/93); Statewatch https://statewatch.org/statewatch-database/romania-fascists-launch-anti-semitic-tirade ; Moscow Times 7 May 1993 | PROBABLE (it was briefly banned, then the ban was reversed; current status unclear) |
| Lithuania | Government banned sale of Mein Kampf, no reason stated | ~21 Mar 1934 (JTA dated 22 Mar 1934) | n/s | Government decision | JTA https://jta.org/archive/the-lithuanian-government-yesterday-banned-the-sale-of | PROBABLE (single contemporary report) |
| Lithuania | 2026 critical edition by Obuolys announced for late Dec 2026; no ban reported; Art. 524 ANK (Nazi symbols) has exemptions | 2026 | n/a | n/a | LRT 16 Nov 2026 https://www.lrt.lt/en/news-in-english/19/3113163/lithuanian-publisher-under-fire-for-plans-to-release-mein-kampf-it-meant-to-provoke | CONFIRMED that no ban is reported; not a ban entry |
| Latvia | 1995 confiscation of about 2,000 copies and charges against the director under anti-racism law; en.wikipedia says publication is currently forbidden | 1995 | n/s | Anti-racism provisions of the Criminal Law | en.wikipedia (ref. 84/85) | PROBABLE |
| Brazil | Ministerial ban: publication, circulation, distribution and sale prohibited, copies seized from bookshops and publisher | 23 Jul 1971 (JTA article date) | n/s (later status unresolved) | Order of Justice Minister Alfredo Buzaid; Law of Oct 1956 on genocide cited | JTA https://www.jta.org/archive/brazil-bans-mein-kampf-as-inciter-of-hatred | PROBABLE (one source) |
| Brazil | Ellwanger case (STF HC 82424, decided 17 Sep 2003, 7-3): conviction for racism through antisemitic publications; the sources found do not establish that Mein Kampf itself was the work at issue | 2003 | n/a | Law 7.716/89 | STF https://www.stf.jus.br/arquivo/cms/publicacaoBOInternet/anexo/link_download/casos_relevantes/en/HC_82424.pdf | CONFIRMED for the case; NOT usable as a Mein Kampf ban |
| Poland | Bavaria sued over the Polish edition (2005); reprint and distribution banned, basis not stated; a publisher was convicted of copyright infringement (3-month suspended sentence); a 2005 Wroclaw case dropped conditionally; 1992 first translation led to police searches of bookshops | 1992, 2005 | n/s | Copyright; "spreading racial hatred" clauses (1992) | de.wikipedia; Spectator 4 Apr 1992 https://archive.spectator.co.uk/article/4th-april-1992/14/selling-hitler ; JPost https://www.jpost.com/International/Polish-court-punishes-Mein-Kampf-publisher ; Notes from Poland on the 2021 academic edition https://notesfrompoland.com/2021/01/14/polish-translation-of-hitlers-mein-kampf-to-be-published-as-warning-to-future-generations/ | PROBABLE as copyright/criminal actions; not a standing ban. An academic edition (Bellona/Krol) was published Jan 2021 |
| Turkey | Courts banned publication and sale after a Bavarian suit | Aug 2007 (after a two-year suit) | back on sale by 2016 | Copyright (Bavaria) | HNN https://www.hnn.us/article/42267 ; Daily Sabah https://www.dailysabah.com/life/2016/03/07/hitlers-mein-kampf-back-in-turkey-amid-jewish-protestations | CONFIRMED that a court-ordered ban happened in 2007 (two sources); court and legal basis not found; end year n/s |
| Sweden | Criminal copyright prosecution of a 1992 Swedish edition: conviction upheld (gross negligence), Bavaria's destruction/injunction claims dismissed, seizure lifted; Supreme Court B 4367-97, 21 Dec 1998, NJA 1998 s. 838 | 1992 edition; 1994 seizure | 21 Dec 1998 | Copyright law | lagen.nu https://lagen.nu/dom/nja/1998s838 ; husovec.eu | CONFIRMED. JTA (24 Dec 1998) says "court banned publication"; the judgment shows the injunction was refused, so this is a copyright conviction, not a ban. |
| Croatia | Zagreb Commercial Court refused Bavaria's attempt to block distribution (P-2946/2007) | 2007 | n/a | Berne Art. 7(8) | husovec.eu | CONFIRMED: not a ban (useful counter-example) |
| France | Unauthorised 1934 translation ("Mon Combat", Sorlot/NEL): Commercial Court of the Seine decided 18 Jun 1934 for Eher-Verlag; copies sequestered | 1934 | n/s | Copyright | Lefranc (Francia 2020) via search; NZ press, MEX 25 Jun 1934 https://dynamic-rsnz.natlib.govt.nz/newspapers/MEX19340625.2.18.3 | PROBABLE |
| France | Occupation-era (Otto list) listing of the 1934 French edition: de.wikipedia says it was on the list of banned books from 1940; no explicit confirmation in the sources checked | 1940-1944 | 1944 | Otto list | de.wikipedia; check the DB's Liste Otto import for a "Mon combat" entry | UNVERIFIED |
| France | 1978 LICRA suit against Sorlot for incitement: fined, allowed to continue publishing under warnings. 2021 critical edition (Fayard, 10,000 copies) | 1978, 2021 | n/a | Press law | en.wikipedia (ref. 76) | PROBABLE; this is not a ban |
| Italy | No ban found (Il Giornale annotated edition supplement, 11 Jun 2016) | n/a | n/a | n/a | de.wikipedia | no ban |
| Spain | No ban found (Spanish iTunes "Mi Lucha" from Nov 2009) | n/a | n/a | n/a | de.wikipedia | no ban |
| Vatican | Mein Kampf was not placed on the Index; Rosenberg's "Mythus" was (1934) | n/a | n/a | n/a | de.wikipedia | PROBABLE (single source), so do not attach a VA ban to this work |
| Finland | Withdrawn from public libraries in 9 of 403 communities, 1944-46, on Allied Control Commission orders | 1944 | 1946 | Ministry of Justice initiative | Ekholm (JYX) https://jyx.jyu.fi/handle/123456789/107681 | CONFIRMED (already in DB) |
| Finland | 2024: an uncritical edition pulled from online retailers (platform removal, not a state ban) | 2024 | n/s | Retailer policy | en.wikipedia only; not corroborated by my search | UNVERIFIED |
| Israel | No ban: extract 1992 (400 copies), complete Hebrew translation 1995 (Hebrew University). Bavaria's custodian accepted the Hebrew University edition as the only exception to the German ban | n/a | n/a | n/a | en.wikipedia; JTA 14 Sep 1995 https://www.jta.org/archive/custodian-of-hitlers-estate-mein-kampf-ban-should-hold | CONFIRMED not banned |
| India | No ban: sold since 1928, Jaico reprint 2003 | n/a | n/a | n/a | en.wikipedia; de.wikipedia | no ban |
| Egypt | No ban: displayed at state book fairs 2007, 2021, 2023 | n/a | n/a | n/a | en.wikipedia | no ban |
| New Zealand | Not classified, not banned; the Films, Videos, and Publications Classification Act 1993 does not allow a ban for abhorrent views alone | n/a | n/a | n/a | https://classificationoffice.govt.nz/documents/248/20240102_Mein_Kampf_1925.pdf (PDF text not machine-readable; content per search summary) | PROBABLE (not a ban) |
| Australia | No Classification Board decision found; campaign aimed at retailers (Dymocks, Amazon) | n/a | n/a | n/a | OHPI https://ohpi.org.au/mein-kampf-discussion/ | no ban found |
| Thailand, China | Nothing found | n/a | n/a | n/a | n/a | UNVERIFIED (no evidence either way) |
| Norway, Switzerland, Portugal, Hungary | A 2001 Guardian reference cited by Wikipedia says these "forbid" publication; not confirmed | n/a | n/a | n/a | en.wikipedia ref. 85 | UNVERIFIED |
| Denmark, Slovakia, Estonia, UK | Nothing found | n/a | n/a | n/a | n/a | UNVERIFIED |
| United States | Legal; US copyright seized 1942 (Trading with the Enemy Act), bought by Houghton Mifflin 1979 | 1942 | 1979 | Trading with the Enemy Act | husovec.eu | CONFIRMED (not a ban) |
| United States | School removal, Texas New Braunfels ISD | 2025 | ongoing | School district decision (Texas SB 13 context) | Texas Freedom to Read Project (in DB) | CONFIRMED by the DB source (not re-fetched) |
| United States | Pennsylvania "Woke PA" challenge list included the title in several Bucks County high schools; no removal outcome found | n/s | n/a | n/a | Bucks County Courier Times analysis (via search) | UNVERIFIED |
| Guatemala | Banned under Ubico (1931-44), year unknown | n/s | n/s | n/s | existing DB row (Wikipedia list) | UNVERIFIED |

### Platform removals (not state bans; keep as a separate category)

| Platform | Event | Date | Source | Conf. |
|---|---|---|---|---|
| Amazon.com and Barnes & Noble | Stopped shipping the book to German customers after a Simon Wiesenthal Center protest | Nov 1999 | JWeekly https://jweekly.com/1999/11/26/amazon-nixes-mein-kampf/ ; Wiesenthal Center | CONFIRMED |
| Amazon | Ban on most editions (new and used) | Mar 2020 (Jewish Journal 17 Mar 2020) | Jewish Journal https://jewishjournal.com/online/312212/amazon-bans-sale-of-hitlers-mein-kampf-and-other-nazi-books ; Times of Israel https://www.timesofisrael.com/amazon-bans-sale-of-hitlers-mein-kampf-and-other-nazi-books/ ; Algemeiner https://www.algemeiner.com/2020/03/17/amazon-restricts-sales-of-hitlers-mein-kampf-and-other-nazi-publications/ | CONFIRMED (some academic foreign-language editions stayed listed) |
| Etsy, eBay | No source checked | n/a | n/a | UNVERIFIED |

## (c) Gap list versus DB and proposed rows (not imported)

Existing DB rows that are correct: DE (588), RU (570), FI (55325), CA (58437, as a challenge), US-TX (44116).

Existing rows to fix when doing the later import: AT 589 (no support for a named ban; downgrade or remove, check primary law first), NL 590 (end year 2018 not supported; confirm start year, probably ongoing or "reduced by case law"), CZ 592 (start year 1945 has no source; re-base on the 2000-2004 prosecution or mark as unsourced), FI 55325 (year_ended should be 1946), LV 13115 (verify "active").

Proposed new rows for book 557. All need a primary check where the confidence is PROBABLE. Country, scope, years, reason tags, sources.

| # | Country | Scope | Action | Years | Reason tags | Source | Conf. |
|---|---|---|---|---|---|---|---|
| 1 | BR | government | banned | 1971 to n/s | racism/hate speech; war propaganda | JTA 23 Jul 1971 https://www.jta.org/archive/brazil-bans-mein-kampf-as-inciter-of-hatred | PROBABLE |
| 2 | LT | government | banned (sale) | 1934 to n/s | political (Nazi propaganda) | JTA 22 Mar 1934 https://jta.org/archive/the-lithuanian-government-yesterday-banned-the-sale-of | PROBABLE |
| 3 | RO | government | banned (import/translation) | 1933/34 to 1935 | political; antisemitic literature | JTA 6 Sep 1934 and 10 Oct 1935 (two URLs above) | PROBABLE |
| 4 | RO | government | banned (court/prosecutorial, confiscation of the first translation) | 1993 to 1993 (reversed 27 May 1993; reinstatement refused 8 Nov 1993) | racism/hate speech | Statewatch; Moscow Times 7 May 1993; en.wikipedia (ref. 92/93) | PROBABLE |
| 5 | HU | government | restricted (sales suspended by prosecutors) | 1996 to n/s | racism/hate speech | JTA 17 Dec 1996 https://www.jta.org/archive/hungarian-jewish-protests-lead-to-ban-of-mein-kampf-2 | PROBABLE |
| 6 | TR | government | banned (court-ordered, copyright suit by Bavaria) | 2007 to n/s | copyright (not a content ban) | HNN https://www.hnn.us/article/42267 ; Daily Sabah 2016 | CONFIRMED, end year missing |
| 7 | PL | government | court-ordered stop (copyright) | 2005 to n/s | copyright | de.wikipedia; JPost | PROBABLE |
| 8 | SE | government | not a ban; conviction for copyright infringement | 1998 (Supreme Court, 21 Dec) | copyright | https://lagen.nu/dom/nja/1998s838 | CONFIRMED, but do not import as a ban; at most a note |
| 9 | DE | government | restricted (uncommented text as incitement; BPjM list) | 2016 to ongoing | racism/hate speech; youth protection | AG Forchheim 2016; BzKJ List B Feb 2018 (verify) | PROBABLE / UNVERIFIED |
| 10 | CZ | government | restricted (publisher prosecuted) | 2000 to 2004 | political / hate propaganda | JTA; Radio Prague | CONFIRMED |
| 11 | FR | government | banned (court sequestration of the unauthorised 1934 translation) | 1934 | copyright | NZ press; Lefranc 2020 | PROBABLE |
| 12 | RU | government | de-facto restriction in the USSR (party-only translation) | n/s to 1992 | political | de.wikipedia; Moscow Times 1993 | UNVERIFIED |
| 13 | DE (Allied zones) | government | removal order (general, Mein Kampf not named) | 1946 | political | FRUS 1946 vol. V (Order No. 4) | PROBABLE as a general order; check zone lists for the title |
| 14 | Platform | Amazon | removed | Mar 2020 | policy | Jewish Journal; Times of Israel | CONFIRMED |
| 15 | Platform | Amazon, Barnes & Noble (Germany) | removed for German customers | Nov 1999 | policy | JWeekly | CONFIRMED |

Rows 14 and 15 are platform removals. Whether the site models those at all needs a decision first; they are not state bans.

Checks that should be done before importing (leads not exhausted):
1. Primary text of the Brazilian ministerial order (Diario Oficial 1971) and its later status.
2. Lithuanian 1934 order (Lithuanian Official Gazette), Romanian 1933-35 decrees, and Romanian 1993 case (court, article).
3. Dutch sources for the start year (1974 vs 1980s) and for what ended in 2018.
4. BzKJ list entry for the reprint (date, List A or B).
5. Soviet-zone "Liste der auszusondernden Literatur" for Hitler, Mein Kampf; Czechoslovak and Hungarian postwar censorship lists.
6. Turkish court decision (Bavaria v. publishers) and the 2016 re-publication.
7. Wikipedia's other claims (Norway, Switzerland, Portugal, Hungary "forbid publication" in a 2001 Guardian reference) need the Guardian article itself.
