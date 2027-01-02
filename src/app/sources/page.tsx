// Sources page is data-driven but the ban_sources table changes rarely
// (only on import runs, which happen at most a few times per week). Cache
// the rendered output for an hour — far cheaper than re-aggregating join
// counts on every page hit, and the staleness window matches how often
// the underlying data actually changes.
export const revalidate = 3600

import Link from '@/components/link'
import { adminClient } from '@/lib/supabase'
import SectionShell from '@/components/section/SectionShell'
import Eyebrow from '@/components/section/Eyebrow'

export const metadata = {
  title: 'Sources',
  description:
    'Sources and methodology behind the Banned Books catalogue. Primary ban databases, per-jurisdiction Wikipedia pages, government records, NGO reports, and the enrichment APIs used for covers and bios.',
  alternates: { canonical: '/sources' },
}

type SourceEntry = {
  name: string
  url: string
  description: string
  // Substring matched against ban_sources.source_url (case-insensitive) to
  // pull live ban-count totals from the DB. Multiple substrings are unioned
  // — e.g. matching all per-section URLs of a multi-anchor Wikipedia page.
  // Omit for sources that don't produce bans (enrichment APIs).
  match?: readonly string[]
  // 'planned' renders the entry greyed-out with a "planned" badge — used for
  // adapters we've designed but not yet shipped (Ukrainian gazette, Russian
  // extremism register, etc.).
  planned?: boolean
  // Internal page holding the full list as a register (/registers/<slug>).
  register?: { href: string; label: string }
}

type Category = {
  heading: string
  blurb: string
  entries: SourceEntry[]
}

const CATEGORIES: readonly Category[] = [
  {
    heading: 'Primary ban databases',
    blurb:
      'Large structured catalogues maintained by free-speech organisations. Most of our US data comes from PEN America and the ALA; international coverage relies heavily on Index on Censorship, Article 19, and PEN International.',
    entries: [
      {
        name: 'PEN America',
        url: 'https://pen.org',
        description:
          'PEN America\'s Index of School Book Bans tracks book removals across US public schools — the most comprehensive single source of US educational censorship data. Per-author and per-case pages (pen.org/individual-case/…, pen.org/press-release/…) document detained writers internationally (Ahmed Naji Egypt, etc.).',
        match: ['pen.org'],
      },
      {
        name: 'American Library Association — Office for Intellectual Freedom',
        url: 'https://www.ala.org/bbooks',
        description:
          'The ALA documents challenged and banned books across the US. Their decade lists and annual "Top 10 Most Challenged Books" provide the canonical historical record of US challenges.',
        match: ['ala.org'],
      },
      {
        name: 'Book Censorship Database (Tasslyn Magnusson / EveryLibrary Institute)',
        url: 'https://www.everylibraryinstitute.org/book_censorship_database_magnusson',
        description:
          'Dr. Tasslyn Magnusson\'s database of book challenges and removals in US school, public and academic libraries since 2021, with the decision, the law invoked and a primary source for each case. It is one of the sources PEN America\'s index builds on. We use it, with the author\'s permission, for what PEN does not cover: public-library cases, the 2025 removals at the U.S. Naval Academy\'s Nimitz Library, and the 2025–26 school year. Each record also links to the primary source it cites.',
        match: ['everylibraryinstitute.org'],
      },
      {
        name: 'Texas Freedom to Read Project — 2025–26 removal tracker',
        url: 'https://www.txftrp.org/one_year_of_sb_12_and_sb_13',
        description:
          'Volunteer tracker of Texas school-library removals and restrictions in the 2025–26 school year under SB 12, SB 13 and HB 900, built from districts\' own public-information releases: each district × title row links the district record it comes from. PEN America credits the project\'s records requests. We count "removed from collection" as a ban and age/grade restrictions as restricted, following PEN\'s classification where the tracker records it.',
        match: ['txftrp.org'],
      },
      {
        name: 'Freedom to Read (Canada)',
        url: 'https://www.freedomtoread.ca/challenged-works/',
        description:
          'The Book and Periodical Council of Canada\'s Freedom to Read project maintains the canonical record of Canadian book challenges — a per-title "challenged works" database plus annual surveys (run with the CFLA) documenting school-board, public-library and government cases with location, year, reason and outcome. The Canadian counterpart to the ALA, and the basis of our Canadian challenge coverage.',
        match: ['freedomtoread.ca'],
      },
      {
        name: 'CFLA-FCAB Intellectual Freedom Challenges Survey (Canada)',
        url: 'https://cfla-fcab.ca/en/programs/intellectual-freedom-challenges-survey/',
        description:
          'The Canadian Federation of Library Associations\' annual survey of challenges to library materials in publicly funded Canadian libraries, published since 2006 as a report plus a list of titles per year. The lists are anonymous: they name the title, author and type of complaint, not the library, and a challenge is a complaint, not a removal. We use them to record Canadian challenges on titles already in our database.',
        match: ['cfla-fcab.ca'],
      },
      {
        name: 'Türkiye\'de yasaklanan kitaplar (Turkish Wikipedia)',
        url: 'https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27de_yasaklanan_kitaplar',
        description:
          'Turkish Wikipedia\'s table of notable books banned or confiscated in Turkey, from the 1940s to the 2000s, with the author, genre and reason for each case and footnotes to press and court reporting. We take the entries where the page states the year of the ban; the reasons are restated from the page. Text available under CC BY-SA 4.0.',
        match: ['tr.wikipedia.org'],
      },
      {
        name: 'Auctor Damnatus — Guía de obras españolas prohibidas y censuradas (Biblioteca Nacional de España)',
        url: 'https://guias.bne.es/censura',
        description:
          'The National Library of Spain\'s research guide to Spanish works that were prohibited, expurgated or censored, from the Inquisition indexes to Franco-era state censorship, with a note on what the censors did to each copy held by the library. We record the entries whose note states the year of the prohibition; the dates of the library\'s own copies are never used as ban years.',
        match: ['guias.bne.es'],
      },
      {
        name: 'A. V. Blum — Запрещенные книги русских писателей и литературоведов 1917–1991 (Soviet Union)',
        url: 'https://imwerden.de/pdf/blum_zapreshchennye_knigi_1917-1991_2003__ocr.pdf',
        description:
          'Arlen Blum\'s reference work (St Petersburg, 2003) indexing 1,233 books by Russian writers and literary scholars withdrawn from Soviet libraries and bookshops by Glavlit, the state censorship office, compiled from the secret Glavlit lists and the library special-collection catalogues. We use only the bibliographic facts: author, title and the years of the Glavlit lists naming the book, recording the earliest list year as the ban year. Authors\' blanket bans and entries without a stated list year are not imported.',
        match: ['imwerden.de'],
      },
      {
        name: "Jacobsens' Index of Objectionable Literature (South Africa, Customs Act 1955)",
        url: 'https://digitalarchives.ru.ac.za/s/cory/item/14918',
        description:
          "A looseleaf compilation, kept up to date by the publisher Jacobsen in Pretoria, of the lists of publications prohibited from importation into South Africa that were published in the Government Gazette between roughly 1956 and 1970. The scan comes from the Cory Library at Rhodes University. We use only the bibliographic facts: title, author and the fact of the import prohibition. The index gives neither a date nor a reason, so the year is estimated from each list's position in the numbered sequence (anchored on two dated lists) and entries we cannot date reliably are not imported. Periodicals, pamphlets and blanket prohibitions are left out.",
        match: ['digitalarchives.ru.ac.za'],
      },
      {
        name: 'Gulf book-fair and school bans (Oman, Bahrain, UAE) — ANHRI, GCHR, Sampsonia Way, Al Bawaba',
        url: 'https://www.gc4hr.org/many-books-confiscated-during-23rd-muscat-international-book-fair/',
        description:
          'The Gulf states publish no official lists of banned books, so these entries come from named titles reported by human-rights organisations and the press: the Arabic Network for Human Rights Information list of books seized at the 2010 Muscat International Book Fair, the Gulf Centre for Human Rights report on the 2018 fair, Sampsonia Way on the 2012 Bahrain International Book Fair, and Al Bawaba on the 2002 UAE private-school ban. We record only the title, author, year and the reported fact of the ban; none gives a reason, so the reason is marked "other" unless the ministry stated one.',
        match: ['arablit.org', 'gc4hr.org', 'sampsoniaway.org', 'albawaba.net'],
      },
      {
        name: 'Stalinowski bibliocyd — Biblioteka Jagiellońska (Poland, 1951 withdrawal list)',
        url: 'https://jbc.bj.uj.edu.pl/Content/372888/PDF/Stalinowski_bibliocyd_katalog.pdf',
        description:
          'Catalogue of the 2017 exhibition at the Jagiellonian Library on the Wykaz książek podlegających niezwłocznemu wycofaniu, the list of 2,482 entries issued by the Centralny Zarząd Bibliotek on 1 October 1951, by which Polish libraries were ordered to withdraw books from circulation (Archiwum Narodowe w Krakowie, PWRN Kr. Kl. 894). The catalogue shows a selection with each item\'s entry number in the list; we use only those facts (author, title, entry number). Entries that cover an author\'s complete works, items classed as outdated rather than harmful, and pamphlets are not imported.',
        match: ['jbc.bj.uj.edu.pl'],
      },
      {
        name: 'Index on Censorship',
        url: 'https://www.indexoncensorship.org',
        description:
          'UK-based publication documenting censorship cases and case studies worldwide, including literary suppression in authoritarian regimes.',
        match: ['indexoncensorship.org'],
      },
      {
        name: 'Article 19',
        url: 'https://www.article19.org',
        description:
          'Global free-expression organisation. Their reports cite specific banned titles in Malaysia, Pakistan, the Gulf states, and other restrictive jurisdictions where structured ban registers don\'t exist publicly.',
        match: ['article19.org'],
      },
      {
        name: 'PEN International',
        url: 'https://pen-international.org',
        description:
          'PEN International\'s Writers in Prison Committee documents authors imprisoned and works banned worldwide. Distinct from PEN America\'s US-focused data.',
        match: ['pen-international.org'],
      },
      {
        name: 'PEN Belarus',
        url: 'https://bannedbooks.penbelarus.org',
        description:
          'Belarusian PEN centre (operating in exile, funded by Norway and the Human Rights House Foundation) maintains the public catalogue of Lukashenko-era book bans: the Ministry of Information\'s "Extremist Materials" list, the "Harmful to National Interests" list, plus curated profiles for Tsarist-era (1800s), Stalin-era (Glavlit Order No. 33, 1937), and international authors hit by modern bans. Separate organisation from PEN International.',
        match: ['penbelarus.org'],
      },
      {
        name: 'Reporters Without Borders (RSF)',
        url: 'https://rsf.org',
        description:
          'RSF\'s World Press Freedom Index contextualises bans within broader media-freedom rankings. Used as country-level background rather than per-title data.',
      },
      {
        name: 'Human Rights Watch',
        url: 'https://www.hrw.org',
        description:
          'HRW\'s annual World Report and country-specific reports document book bans, author imprisonments, and publishing restrictions across jurisdictions where structured ban registers don\'t exist publicly. Cited per-country-chapter (e.g. /world-report/2024/country-chapters/russia).',
        match: ['hrw.org'],
      },
      {
        name: 'Amnesty International',
        url: 'https://www.amnesty.org',
        description:
          'Amnesty country pages and Urgent Action releases document specific cases of authors and publishers detained or prosecuted for prohibited works — used as cite-of-record for individual ban events in restrictive jurisdictions.',
        match: ['amnesty.org'],
      },
      {
        name: 'IFEX',
        url: 'https://ifex.org',
        description:
          'Global network of free-expression organisations. Member alerts document specific banned/seized titles and prosecuted authors — cited e.g. for the Algiers Book Fair bans of Mohamed Benchicou\'s books.',
        match: ['ifex.org'],
      },
      {
        name: 'Forum 18',
        url: 'https://www.forum18.org',
        description:
          'Norwegian religious-freedom watchdog; the cite-of-record for title-level court bans of specific religious books in Central Asia and the Caucasus (Kazakhstan, etc.), often with case dates and court names.',
        match: ['forum18.org'],
      },
      {
        name: 'Afghanistan Analysts Network',
        url: 'https://www.afghanistan-analysts.org',
        description:
          'Independent Kabul-based research network; its report on what Afghans may read under the Taliban is the title-level source for the Afghan bans we list.',
        match: ['afghanistan-analysts.org'],
      },
      {
        name: 'Center for Human Rights in Iran',
        url: 'https://iranhumanrights.org',
        description:
          'Documents specific titles pulled or restricted at the Tehran International Book Fair; cited for the Iranian restrictions we list.',
        match: ['iranhumanrights.org'],
      },
      {
        name: 'PEN Perth',
        url: 'https://penperth.com',
        description:
          'Regional PEN centre; its country notes on banned books are used as a cross-check for Myanmar titles.',
        match: ['penperth.com'],
      },
      {
        name: 'Abdorrahman Boroumand Center — Iran Human Rights Documentation Center library',
        url: 'https://iranrights.org/library',
        description:
          'Hosts the full text of the 1993 Human Rights Watch/Middle East Watch report Guardians of Thought: Limits on Freedom of Expression in Iran, the title-level source for Iranian book bans of 1988–1992 (Ravanipoor, Parsipour, Saidi-Sirjani and others).',
        match: ['iranrights.org'],
      },
    ],
  },
  {
    heading: 'Wikipedia — per-jurisdiction catalogues',
    blurb:
      'Wikipedia maintains a small number of structured book-ban tables that are imported in bulk via our Wikipedia parser. Each per-row source URL points at the section anchor on the relevant Wikipedia article.',
    entries: [
      {
        name: 'Wikipedia — List of books banned by governments',
        url: 'https://en.wikipedia.org/wiki/List_of_books_banned_by_governments',
        description:
          'Master aggregator covering 56 country sections from Albania to Yugoslavia. Each `== Country ==` section maps to its own ISO country code at import time.',
        match: ['List_of_books_banned_by_governments'],
      },
      {
        name: 'Wikipedia — Book censorship in Hong Kong',
        url: 'https://en.wikipedia.org/wiki/Book_censorship_in_Hong_Kong',
        description:
          'Post-2020 NSL-era list of books removed from Hong Kong public libraries, school libraries, ebook databases, and seized by Customs (CSD). Bilingual Han/Latin titles preserved natively.',
        match: ['Book_censorship_in_Hong_Kong'],
      },
      {
        name: 'Wikipedia (Cantonese) — 香港被禁書刊一覽',
        url: 'https://zh-yue.wikipedia.org/wiki/香港被禁書刊一覽',
        description:
          'The most current Hong Kong list (Cantonese Wikipedia), with per-title flags for public-library, school-library and e-library removals, Correctional Services bans and complaints. Used for 2024–2026 cases not yet on the English list: the national-security raids on independent bookshops, Hong Kong Book Fair exclusions and recent library complaints.',
        match: ['zh-yue.wikipedia.org'],
      },
      {
        name: 'Wikipedia — List of books banned in New Zealand',
        url: 'https://en.wikipedia.org/wiki/List_of_books_banned_in_New_Zealand',
        description:
          'Three-era catalogue: pre-1963 customs bans (incl. WWI/WWII wartime decrees), the 1963–1994 Indecent Publications Tribunal, and the 1994-present Office of Film and Literature Classification.',
        match: ['List_of_books_banned_in_New_Zealand'],
      },
      {
        name: 'Wikipedia — List of books banned in India',
        url: 'https://en.wikipedia.org/wiki/List_of_books_banned_in_India',
        description:
          'Combined Nationwide + Statewide + Other-Challenged tables covering colonial-era bans through to present-day Maharashtra/Tamil Nadu/Gujarat state bans.',
        match: ['List_of_books_banned_in_India'],
      },
      {
        name: 'Wikipedia — Book censorship in China',
        url: 'https://en.wikipedia.org/wiki/Book_censorship_in_China',
        description:
          'PRC-era bans on mainland Chinese publications and import-prohibited foreign works. Companion to the Hong Kong dataset.',
        match: ['Book_censorship_in_China'],
      },
      {
        name: 'Wikipedia — Book censorship in Iran',
        url: 'https://en.wikipedia.org/wiki/Book_censorship_in_Iran',
        description:
          'Iranian Ministry of Culture and Islamic Guidance permit revocations. Titles are transliterated Persian with English meanings preserved as subtitles.',
        match: ['Book_censorship_in_Iran'],
      },
      {
        name: 'Wikipedia — List of most commonly challenged books in the United States',
        url: 'https://en.wikipedia.org/wiki/List_of_most_commonly_challenged_books_in_the_United_States',
        description:
          'ALA cumulative challenge corpus with rank-by-decade columns. Distinct from the ALA OIF "Top 10" annual lists — this is the long-tail comprehensive register.',
        match: ['List_of_most_commonly_challenged_books'],
      },
      {
        name: 'Wikipedia — List of authors and works on the Index Librorum Prohibitorum',
        url: 'https://en.wikipedia.org/wiki/List_of_authors_and_works_on_the_Index_Librorum_Prohibitorum',
        description:
          'Holy See\'s Index of Prohibited Books (1559–1966). Each row is one author with one or more banned works split out into individual entries (Machiavelli, Bruno, Hobbes, Descartes, etc.).',
        match: ['List_of_authors_and_works_on_the_Index_Librorum'],
      },
      {
        name: 'Wikipedia — Federal List of Extremist Materials (Russia)',
        url: 'https://en.wikipedia.org/wiki/Federal_List_of_Extremist_Materials',
        description:
          'Wikipedia overview of Russia\'s FSEM (maintained by the Ministry of Justice under the 2002 anti-extremism law, ~5,500 entries by 2024 — mostly pamphlets/videos/audio). Curated subset of identifiable books with authors and FSEM ordinals imported as RU bans (Hitler, Mussolini, Rosenberg, Dugin, Ford, Drumont, Wagner, Klimov, Platonov ×7, Yemelyanov, Khomeini, Hubbard, etc.).',
        match: ['Federal_List_of_Extremist_Materials'],
      },
      {
        name: 'Wikipedia — Russian book ban in Ukraine',
        url: 'https://en.wikipedia.org/wiki/Russian_book_ban_in_Ukraine',
        description:
          'Wikipedia article documenting Ukraine\'s 2015 ban of 38 Russian-nationalist titles (Dugin, Limonov, Glazyev) and subsequent expansions through 2022-2023 (complete ban on Russian + Belarusian book imports). Cited for the 2015 ban-wave entries.',
        match: ['Russian_book_ban_in_Ukraine'],
      },
      {
        name: 'Wikipedia — Undesirable Publications Act (Singapore)',
        url: 'https://en.wikipedia.org/wiki/Undesirable_Publications_Act',
        description:
          'Wikipedia article on Singapore\'s UPA 1967 — the statutory basis for Section 5 prohibition orders. Cross-referenced against the main "List of books banned by governments" Singapore section for the 31-entry batch.',
        match: ['Undesirable_Publications_Act'],
      },
      {
        name: 'Wikipedia — Book censorship in the Republic of Ireland',
        url: 'https://en.wikipedia.org/wiki/Book_censorship_in_the_Republic_of_Ireland',
        description:
          'Wikipedia\'s overview of the Irish Censorship of Publications Board (1930–2016), which banned more than 12,000 publications. Cited for the internationally-famous titles (The Well of Loneliness, Point Counter Point) alongside the Notre Dame / Ó Drisceoil catalogue for the literary bans.',
        match: ['Book_censorship_in_the_Republic_of_Ireland'],
      },
      {
        name: 'Wikipedia — book and author articles (per-title citations)',
        url: 'https://en.wikipedia.org/',
        description:
          'For individually-curated entries, we cite the relevant book or author\'s Wikipedia article directly (e.g. en.wikipedia.org/wiki/Nineteen_Eighty-Four, en.wikipedia.org/wiki/Bohumil_Hrabal). Also includes non-English Wikipedias where the English article doesn\'t exist — Italian (it.wikipedia.org) for Fascist-era bans, Spanish/Romanian (es./ro.wikipedia.org) for Latin American and Romanian titles, Korean (ko.wikipedia.org), etc. These are manual curation, not bulk-imported.',
        match: ['en.wikipedia.org/wiki/', 'ko.wikipedia.org/wiki/', 'it.wikipedia.org/wiki/', 'es.wikipedia.org/wiki/', 'ro.wikipedia.org/wiki/'],
      },
      {
        name: 'Wikisource — Liste Otto (Nazi-era France, 1940–1944)',
        url: 'https://fr.wikisource.org/wiki/Ouvrages_litt%C3%A9raires_non_d%C3%A9sirables_en_France',
        description:
          'Full transcription on French Wikisource of the Liste Otto — the list of books "unwanted in France" issued by the German occupation\'s Propaganda-Staffel beginning September 1940 and revised through 1943. The 3rd edition (May 1943) contains roughly 1,000 named titles and entire bibliographies (Jewish authors, anti-Nazi authors, Communists, dissidents). Imported as the canonical FR-1940-1944 ban list.',
        match: ['fr.wikisource.org/wiki/ouvrages_litt'],
      },
      {
        name: 'French Wikipedia — Liste de livres censurés en France',
        url: 'https://fr.wikipedia.org/wiki/Liste_de_livres_censurés_en_France',
        description:
          'French Wikipedia\'s catalogue of books censored in France, including the Bibliothèque rose age-restriction decisions, Loi 1949 arrêtés against publications for minors, the arrêtés against foreign publications under Article 14 of the 1881 press law (repealed in 2004), and the Liste Otto Nazi-occupation entries. Used alongside Légifrance for per-arrêté metadata.',
        match: ['fr.wikipedia.org/wiki/liste_de_livres'],
      },
    ],
  },
  {
    heading: 'Government & classification bodies',
    blurb:
      'Statutory censorship authorities and customs registers. Where the original gazette is available, we cite it directly so the legal basis for each ban is transparent.',
    entries: [
      {
        name: 'Committee on Legal Statistics and Special Records, Prosecutor General\'s Office of Kazakhstan — materials recognised as extremist',
        url: 'https://www.gov.kz/org/pravstat/press/article/details/17669?lang=ru',
        description:
          'The official, continuously updated list of religious literature and information materials that Kazakh courts have recognised as extremist and banned from import, publication and distribution (court decisions from 2009 onwards). Most entries are leaflets, audio, video and web pages; we import only the identifiable books, with the court-decision date as ban year.',
        match: ['gov.kz'],
      },
      {
        name: 'Kejaksaan Agung — JDIH (legal documentation network)',
        url: 'https://jdih.kejaksaan.go.id',
        description:
          'The Indonesian Attorney General\'s office publishes its decrees here, including decisions that ban individual books under Law 4/PNPS/1963 (struck down by the Constitutional Court in 2010). The site sits behind bot protection, so we cite the decree PDFs it lists but do not crawl it.',
        match: ['jdih.kejaksaan.go.id'],
      },
      {
        name: 'New Zealand Office of Film and Literature Classification',
        url: 'https://www.classificationoffice.govt.nz',
        description:
          'Statutory body that classifies publications as restricted, objectionable, or unrestricted under the Films, Videos, and Publications Classification Act 1993.',
        match: ['classificationoffice.govt.nz'],
      },
      {
        name: 'Australian Classification Board — Refused Classification',
        url: 'https://www.classification.gov.au',
        description:
          'Australian government registry of publications refused classification (effectively banned). Used as primary source for post-1970 Australian bans.',
        match: ['classification.gov.au'],
      },
      {
        name: 'Irish Censorship of Publications Act 1929 (Wikipedia)',
        url: 'https://en.wikipedia.org/wiki/Censorship_of_Publications_Act_1929',
        description:
          'The statute under which thousands of books were banned in Ireland between 1929 and the 1990s. Cited for the legal basis of historical Irish bans.',
        match: ['Censorship_of_Publications_Act_1929'],
      },
      {
        name: 'Légifrance — Journal officiel (France)',
        url: 'https://www.legifrance.gouv.fr',
        description:
          'French government legal database indexing the Journal officiel de la République française. Source for arrêtés issued by the Ministry of Interior under Article 14 of the Loi n° 49-956 du 16 juillet 1949 sur les publications destinées à la jeunesse, restricting publications from sale to minors. Each ban cites its JORFTEXT identifier.',
        match: ['legifrance.gouv.fr'],
      },
      {
        name: 'Malaysian Ministry of Home Affairs — KDN e-PQ register',
        url: 'https://epq.kdn.gov.my/e-pq/index.php?mod=public',
        description:
          'Senarai Perintah Larangan — the official public register of publication-ban orders issued by the Ministry of Home Affairs (Kementerian Dalam Negeri) under the Printing Presses and Publications Act 1984 and its predecessors. ~3,200 entries 1950–present; each ban\'s gazette legal-notice ("L.N. 263", "P.U. (A) 410", etc.) is preserved as the per-row locator. Revocation orders ("Pembatalan", via the federal gazette on mylaw.my) mark a ban as lifted.',
        match: ['epq.kdn.gov.my', 'mylaw.my'],
      },
      {
        name: 'Indian Kanoon — court judgments',
        url: 'https://indiankanoon.org',
        description:
          'Open searchable database of Indian Supreme Court, High Court, and tribunal judgments. Used to source court rulings underlying nationwide and state-level book bans — each citation is a per-document permalink (indiankanoon.org/doc/NNNNN/).',
        match: ['indiankanoon.org'],
      },
      {
        name: 'UK National Archives',
        url: 'https://www.nationalarchives.gov.uk',
        description:
          'The UK government\'s public records archive. Cited for the legal-history paper trail behind statutory censorship instruments — most prominently the Section 28 origin documents (1986–2003).',
        match: ['nationalarchives.gov.uk'],
      },
      {
        name: 'FYI.org.nz — New Zealand Official Information requests',
        url: 'https://fyi.org.nz',
        description:
          'Crowd-sourced OIA-request archive. The specific request `list-of-banned-books` yielded the modern OFLC ban register.',
        match: ['fyi.org.nz'],
      },
      {
        name: 'Colorado Department of Higher Education',
        url: 'https://cdhe.colorado.gov/banned-book-list',
        description:
          'State-level US registry of books challenged or removed from Colorado public-school libraries.',
        match: ['cdhe.colorado.gov'],
      },
      {
        name: 'Alberta school divisions — removals under the provincial school-library order',
        url: 'https://docs.google.com/document/d/14GBhwx8g53_uWO71xY1qbFoUx5_GjhM6F2eFFpM4Jbo/edit',
        description:
          'Alberta\'s ministerial order on school library materials required divisions to remove books with explicit visual depictions of sexual acts by January 2026. Edmonton Public Schools publishes its list of removed titles; Parkland School Division listed its removals in a report to its board. Mostly graphic novels.',
        match: ['14GBhwx8g53_uWO71xY1qbFoUx5_GjhM6F2eFFpM4Jbo', 'psd.ca/download'],
      },
      {
        name: 'Florida Department of Education — district removal reports (§ 1006.28(2), HB 1069)',
        url: 'https://www.fldoe.org/file/5574/2526-SDRPS.pdf',
        description:
          'Florida law requires every school district to report each book it removed or discontinued after a parent or county resident objected, and the Department of Education publishes the statewide list per school year with title, author, grade level and district. We import the 2025–26 report; each listed title is recorded as removed from that district\'s schools. Removals already in the archive from PEN America for the same book and district are not counted twice.',
        match: ['fldoe.org'],
      },
      {
        name: 'Index Librorum Prohibitorum — 1877 edition (Rome, Pius IX)',
        url: 'https://archive.org/details/index-librorum-prohibitorum-catholic',
        description:
          'The Catholic Church\'s own printed Index of forbidden books, complete to 1876, from the public-domain scan on the Internet Archive. Each entry gives the author and title and the date of the condemning decree, which we record as the ban year; entries carried over from an earlier Index have no decree date and are recorded under that Index’s year: 1564 for the Tridentine Index, 1596 for the Index of Clement VIII. Authors whose entire output was forbidden ("first class") appear as one "All works" entry. Titles are kept in their original language, mostly Latin, Italian and French; author names were recovered from the scan\'s OCR and normalised where the person could be identified. Entries without a legible decree date are not imported.',
        match: ['index-librorum-prohibitorum-catholic'],
        register: { href: '/registers/index-1877', label: 'Browse the further titles kept as a register' },
      },
      {
        name: 'Index Librorum Prohibitorum — 1938 edition (Vatican, Pius XI)',
        url: 'https://archive.org/details/index-librorum-prohibitorum-1938',
        description:
          'The last complete printed edition of the Catholic Index (Typis Polyglottis Vaticanis, 1938), from the Internet Archive scan. It carries the decree dates of the later condemnations, which we use for titles added to the Index after 1876.',
        match: ['index-librorum-prohibitorum-1938'],
      },
      {
        name: 'Catalogus librorum a Commissione Caes. Reg. Aulica prohibitorum — Habsburg court censorship commission (Vienna, 1774; Wienbibliothek im Rathaus scan)',
        url: 'https://www.digital.wienbibliothek.at/content/titleinfo/1444087',
        description:
          'The printed catalogue of books prohibited by the censorship commission at the court in Vienna, from the public-domain scan of the Wienbibliothek. It gives no date or reason for the individual prohibition, so the Austrian bans we take from it carry no year. Books on the catalogue that we already document carry a ban attributed to it; the other titles are kept as a register and not counted in our ban totals. The transcription is our own and machine-read, so single entries can contain reading errors; every entry links to its page of the scan, and entries still unverified are not yet listed.',
        match: ['digital.wienbibliothek.at/content/titleinfo/1444087'],
        register: { href: '/registers/at-1774', label: 'Browse the further titles kept as a register' },
      },
      {
        name: 'Liste der auszusondernden Literatur — Soviet occupation zone / GDR, 1946–1953 (transcription by Olaf Simons, polunbi.de)',
        url: 'http://www.polunbi.de/bibliothek/1946-nslit.html',
        description:
          'The list of fascist and militarist literature that the German education administration in the Soviet occupation zone ordered removed from libraries and bookshops (1946), with supplements of 1947, 1948 and 1953, the last issued by the GDR Ministry of Education. We use the full transcription by the historian Olaf Simons on polunbi.de ("Datenbank Schrift und Bild 1900–1960"), with thanks; every register entry links back to his pages. The roughly 31,500 entries are kept as a separate register and are not counted in our totals. Books on the list that we already document (mostly titles the Nazis had banned too) carry a ban attributed to this list.',
        match: ['polunbi.de'],
        register: { href: '/registers/sbz-1946', label: 'Browse the full register' },
      },
      {
        name: 'A fasiszta, szovjetellenes és antidemokratikus sajtótermékek jegyzéke, I–IV — Hungarian Prime Minister\'s Office, 1945–1946 (MEK / OSZK scans)',
        url: 'https://www.mek.oszk.hu/16200/16256/',
        description:
          'The four official lists of fascist, anti-Soviet and anti-democratic printed matter drawn up under the Hungarian Prime Minister\'s Press Department in 1945–1946 and digitised by the Hungarian Electronic Library (MEK). Denazification-era removal lists, so they are kept as a register and not counted in our ban totals. Lists I and IV were machine-read from the scans, so single entries can contain reading errors; every entry links to its page of the scan.',
        match: ['mek.oszk.hu'],
        register: { href: '/registers/hu-1945', label: 'Browse the full register' },
      },
      {
        name: 'Deniz Güner — 12 Eylül 1980 Sonrası Bakanlar Kurulu Kararıyla Yasaklanan Yayınlar (1980–1987), History Studies 14/2 (2022)',
        url: 'https://dergipark.org.tr/en/download/article-file/3613271',
        description:
          'Peer-reviewed study of the publications banned by decision of the Turkish Council of Ministers after the 1980 coup, drawn from the Presidential State Archives; it also records the earliest known Ottoman book bans (Enderunlu Fazıl, 1837). Source of the Turkish title-level bans dated 1837 and 1982–1984.',
        match: ['dergipark.org.tr'],
      },
      {
        name: 'Taufiq Hanafi — Writing Novels under the New Order: State Censorship, Complicity, and Literary Production in Indonesia, 1977–1986 (Leiden, 2022)',
        url: 'https://hdl.handle.net/1887/3281344',
        description:
          'Open-access doctoral thesis based on the Indonesian Attorney General\'s own archive of banning decrees (Himpunan Surat Keputusan); gives decree numbers and dates for the New Order bans of Pramoedya Ananta Toer\'s novels and of other titles, such as the 1984 ban of a book on General Soedirman.',
        match: ['hdl.handle.net/1887/', 'universiteitleiden.nl'],
      },
      {
        name: 'Utah State Board of Education — Sensitive Materials Removed Statewide',
        url: 'https://usbe-my.sharepoint.com/:x:/g/personal/davina_sauthoff_schools_utah_gov/IQC62f_kkhOUTKg8QYRsa5glAf1N_fdVRalq8tPXL4FkQWY',
        description:
          'Utah\'s official statewide book-removal register. Under H.B. 29 (2024), once a title is removed for "objective sensitive material" by at least three school districts (or two districts and five charter schools) it must be removed from EVERY Utah public school. The spreadsheet lists each banned title with its author, the triggering districts, and the date the removal threshold was met — the cite-of-record for our Utah statewide bans.',
        match: ['usbe-my.sharepoint.com'],
      },
      {
        name: 'Utah H.B. 29 (2024) — Sensitive Materials in Schools',
        url: 'https://le.utah.gov/~2024/bills/static/HB0029.html',
        description:
          'The Utah statute (codified at Utah Code §53G-10-103) that creates the statewide-removal mechanism above. Cited as the legal basis alongside the USBE register for each Utah statewide ban.',
        match: ['le.utah.gov/~2024/bills/static/hb0029'],
      },
      {
        name: 'Singapore Ministry of Digital Development and Information (MDDI)',
        url: 'https://www.mddi.gov.sg',
        description:
          'Singapore\'s communications and information ministry (formerly Ministry of Communications and Information; the regulatory parent of IMDA). Cited via parliamentary-question responses and press releases for specific Undesirable Publications Act prohibition orders (2020 Understanding the Evil of Innovation, 2021 Menyingkap Rahsia Tentera Elit Briged Izzuddin Al-Qassam).',
        match: ['mddi.gov.sg'],
      },
      {
        name: 'French Senate — Compte rendu de séance',
        url: 'https://www.senat.fr',
        description:
          'Sénat de la République française parliamentary records. Cited for the legal-history paper trail behind the Loi n° 49-956 du 16 juillet 1949 sur les publications destinées à la jeunesse — the statutory basis for French Interior Ministry arrêtés on publications for young people.',
        match: ['senat.fr'],
      },
      {
        name: 'Oireachtas — Houses of the Oireachtas',
        url: 'https://www.oireachtas.ie',
        description:
          'Ireland\'s parliamentary records (Dáil + Seanad). Cited for the legislative history of the Censorship of Publications Act 1929 and modern Parliamentary Questions about its remaining provisions.',
        match: ['oireachtas.ie'],
      },
      {
        name: 'Nigerian Legal Information Institute (NigeriaLII)',
        url: 'https://nigerialii.org',
        description:
          'Open access database of Nigerian court judgments (Supreme Court, Court of Appeal). Cited for landmark seditious-publication cases (Nwankwo v State 1985, and earlier 1961 colonial-era judgments).',
        match: ['nigerialii.org'],
      },
      {
        name: 'Russian Ministry of Justice — Federal List of Extremist Materials (direct)',
        url: 'https://minjust.gov.ru/ru/extremist-materials/',
        description:
          'Direct citations to Russia\'s official FSEM register (Federal Law 114-FZ). Used selectively per-entry where Wikipedia coverage was incomplete. The full ~5,500-entry crawl remains a future scale-up (most entries are pamphlets/audio rather than books).',
        match: ['minjust.gov.ru'],
      },
      {
        name: 'Plano Nacional de Leitura — Lista de Livros Censurados (Portugal)',
        url: 'https://pnl2027.gov.pt',
        description:
          'Portugal\'s government National Reading Plan publishes a list of books censored under the Estado Novo dictatorship (1933–1974) — the cite-of-record for Salazar/Caetano-era Portuguese title bans.',
        match: ['pnl2027.gov.pt'],
      },
      {
        name: 'José Brandão — Livros Proibidos nos Anos da Ditadura de 1933 a 1974 (Portugal)',
        url: 'https://bibliblogue.wordpress.com/wp-content/uploads/2012/04/200412livrosproibidos33_74.pdf',
        description:
          'A librarian\'s compilation of the books banned or seized by the Estado Novo censorship between 1933 and 1974, with the year of each prohibition. Together with the National Reading Plan list above it is the basis for our Portuguese title bans.',
        match: ['bibliblogue.wordpress.com'],
      },
    ],
  },
  {
    heading: 'Historical & academic sources',
    blurb:
      'Institutional archives and academic catalogues that document bans the originating governments never published in structured form.',
    entries: [
      {
        name: 'United States Holocaust Memorial Museum — Book Burnings',
        url: 'https://www.ushmm.org/collections/bibliography/book-burnings',
        description:
          'USHMM bibliography of Nazi-era book burnings (May 1933 onward) and authors targeted by the Reichsschrifttumskammer.',
        match: ['ushmm.org'],
      },
      {
        name: 'Berlin.de — Liste der verbannten Bücher (Nazi 1938 list)',
        url: 'https://www.berlin.de/geschichte/nationalsozialismus/verbannte-buecher/',
        description:
          'Official Land Berlin / BerlinOnline open dataset (Creative Commons Attribution) digitising the Nazi "Liste des schädlichen und unerwünschten Schrifttums", Stand 31 December 1938 — the Reichsschrifttumskammer\'s register of "harmful and undesirable writings". ~4,700 structured rows carry author, title, publisher and first-edition year; the source of our German 1938 ban records. Individual titles only — author-wide "Sämtliche Schriften" blanket bans and anonymous aggregate entries are held out, and these books are catalogued as censorship victims (no content warning), like the Liste Otto.',
        match: ['berlin.de/verbannte-buecher'],
      },
      {
        name: 'Kai Ekholm — Kielletyt kirjat 1944–1946 (University of Jyväskylä)',
        url: 'https://jyx.jyu.fi/handle/123456789/107681',
        description:
          'Open-access study of the books withdrawn from Finnish public libraries in 1944–46 on the orders of the Allied Control Commission and at the initiative of the Ministry of Justice, with an appendix listing all 1,783 withdrawn titles and the number of communities (of 403) that withdrew each. No official list was ever given to libraries, so selections varied. Our Finnish records cover the individual books whose author could be established; periodicals, regulations and anonymous or partly attributed entries are held out, and no per-title year is recorded (the campaign year, 1944, is used).',
        match: ['jyx.jyu.fi/handle/123456789/107681'],
      },
      {
        name: 'Beslaglagte bøker — annex to Nasjonal samling Propaganda Message no. 8 (Norway, 1944; National Library of Norway)',
        url: 'https://urn.nb.no/URN:NBN:no-nb_digibok_2021032348574',
        description:
          'The occupation-era list of books confiscated in Norway, digitised by the National Library of Norway (public domain). We use its title-level section; the lists of authors and publishers whose entire output was banned are not imported as individual books.',
        match: ['urn.nb.no/urn:nbn:no-nb_digibok_2021032348574'],
      },
      {
        name: 'Ōtsuka Nanae — Catalogue of banned books in the Imperial Library (National Diet Library, Japan)',
        url: 'https://dl.ndl.go.jp/pid/10205753',
        description:
          'Transcription of the Home Ministry’s pre-war ban registers (public-order and public-morals series, 1923–1945) as held by the Imperial Library, published in 参考書誌研究 77 (2016). Titles are listed with their ban date; romanisations and English titles are our own.',
        match: ['dl.ndl.go.jp/pid/10205753'],
      },
      {
        name: 'South African History Archive — Banned books in South Africa',
        url: 'https://www.sahistory.org.za/article/banned-books-south-africa',
        description:
          'Apartheid-era catalogue under the Publications Act 1974 (~26,000 titles 1950–1990). Curated by SAHA from Department of Internal Affairs records.',
        match: ['sahistory.org.za'],
      },
      {
        name: 'The Literature Police — apartheid censor reports',
        url: 'https://theliteraturepolice.com',
        description:
          'Prof. Peter D. McDonald (University of Oxford) curated collection of original censor reports from the Western Cape Provincial Archives. PDF scans of decisions by the Publications Control Board and Publications Appeal Board on works by Coetzee, Gordimer, Brink, Breytenbach, La Guma, Modisane, Rive, and other South African writers (1958–1983).',
        match: ['theliteraturepolice.com'],
      },
      {
        name: 'Memoria Abierta — Argentina',
        url: 'https://www.memoriaabierta.org.ar',
        description:
          'Argentine human-rights archive consortium. Cited for books prohibited under the 1976–1983 military dictatorship.',
        match: ['memoriaabierta'],
      },
      {
        name: 'Comisión Provincial de la Memoria — Córdoba (APM)',
        url: 'https://apm.gov.ar',
        description:
          'Provincial human-rights archive in Córdoba, Argentina. Publishes the "Biblioteca de Libros Prohibidos" PDF catalogue (1st ed. March 2012) documenting 630+ titles prohibited under the military dictatorship\'s Proceso de Reorganización Nacional (1976–1983). PDF colophon explicitly permits non-commercial reproduction with attribution.',
        match: ['apm.gov.ar'],
      },
      {
        name: 'Václav Havel Library — dissident archive',
        url: 'https://www.vaclavhavel.cz',
        description:
          'Knihovna Václava Havla maintains the curated archive of Czechoslovak dissident publishing under normalization (1968–1989) — Charter 77, Edice Petlice samizdat, Power of the Powerless. Cited for Havel-era Czech bans (Kundera, Hrabal, Vaculík, Havel himself).',
        match: ['vaclavhavel.cz'],
      },
      {
        name: 'Władysław Szpilman estate',
        url: 'https://www.szpilman.net/',
        description:
          'Official archive of Władysław Szpilman (1911–2000) maintained by his family. Documents the Stalinist suppression of his 1946 Warsaw Ghetto memoir Death of a City and its 1998 restored republication.',
        match: ['szpilman.net'],
      },
      {
        name: 'The New York Review of Books',
        url: 'https://www.nybooks.com',
        description:
          'NYRB\'s essay archive (1963–present) and the NYRB Classics imprint together form a key source on Cold War-era dissident publishing — first English translations of Michnik, Kundera, Havel, and the historical record of their suppression.',
        match: ['nybooks.com'],
      },
      {
        name: 'Yale University Press',
        url: 'https://yalebooks.yale.edu',
        description:
          'Yale UP\'s introductions and catalogue pages document the censorship histories of works it republishes in English — used as primary citation for Nasr Hamid Abu Zayd\'s Critique of Religious Discourse (Egypt apostasy ruling 1995) and similar academic-press editions.',
        match: ['yalebooks.yale.edu'],
      },
      {
        name: 'LA Review of Books',
        url: 'https://lareviewofbooks.org',
        description:
          'Long-form literary essays covering author and book censorship cases — including detailed treatments of Rushdie\'s Shame (banned in Pakistan 1983 by Zia-ul-Haq), Vasyl Stus\'s gulag-written poetry, and other dissident-era works.',
        match: ['lareviewofbooks.org'],
      },
      {
        name: 'Max Lane — Indonesia studies',
        url: 'https://maxlaneonline.com',
        description:
          'Australian academic specialising in Indonesian politics. Cited for the March 2010 Attorney General book-banning wave (Roosa\'s Pretext for Mass Murder, Lekra Tak Membakar Buku, three religious titles) and its October 2010 nullification by the Indonesian Constitutional Court.',
        match: ['maxlaneonline.com'],
      },
      {
        name: 'Hungarian Conservative',
        url: 'https://www.hungarianconservative.com',
        description:
          'Hungarian English-language magazine. Used selectively for non-political historical reference (Béla Hamvas\'s communist-era silentium 1948–1989); for contemporary Hungarian press-freedom developments we triangulate against international sources.',
        match: ['hungarianconservative.com'],
      },
      {
        name: 'Masaryk University — Czechoslovak samizdat studies',
        url: 'https://is.muni.cz',
        description:
          'Brno-based Masaryk University publishes the canonical study materials on Czechoslovak samizdat-era publishing, including the dissident translation work of Tom Stoppard and the Petlice / Edice Expedice editions used for Vaculík, Havel, and Klíma works.',
        match: ['muni.cz'],
      },
      {
        name: 'Royal Literary Fund — Banned Books Week feature',
        url: 'https://www.rlf.org.uk',
        description:
          'UK writers\' benevolent fund (founded 1790). Their "Banned Books Week" feature profiles RLF-supported writers who faced censorship — used as citation of record for historical UK/Ireland bans on authors like D. H. Lawrence and Angus Wilson where the original gazette is no longer accessible.',
        match: ['rlf.org.uk'],
      },
      {
        name: 'Universität Innsbruck — Germanistik (DDR-Aufsatz)',
        url: 'https://webapp.uibk.ac.at/germanistik/histrom/docs/ddraufsatz.html',
        description:
          'Academic essay on East-German literature and the Druckgenehmigungsverfahren — the state-level pre-publication permit system that effectively functioned as censorship. Cited for DDR-era ban records alongside Wikipedia "Censorship in East Germany" and archived petersell.de pages.',
        match: ['uibk.ac.at'],
      },
      {
        name: 'Index Librorum Prohibitorum (Catholic Index, 1559–1966)',
        url: 'https://en.wikipedia.org/wiki/Index_Librorum_Prohibitorum',
        description:
          'Holy See\'s catalogue of prohibited books, discontinued in 1966. Imported via the per-author Wikipedia article (above) but cited at the Index level for collective entries.',
        match: ['/Index_Librorum_Prohibitorum'],
      },
      {
        name: 'University of Notre Dame — Irish Studies, Hesburgh Library',
        url: 'https://sites.nd.edu/irish-hesburgh/censorship/',
        description:
          'Notre Dame\'s Irish Studies research guide reproduces Donal Ó Drisceoil\'s dated catalogue of books banned by the Irish Censorship of Publications Board (published as an appendix to the Oxford History of the Irish Book, vol. 5). The cite-of-record for our historical Irish literary bans — Beckett, the O\'Briens, O\'Faoláin, O\'Flaherty, Kiely, Mannin and dozens more, each with its year of prohibition.',
        match: ['sites.nd.edu/irish-hesburgh'],
      },
      {
        name: 'University of Kansas — Spencer Research Library banned-books exhibition (1955, via Wayback)',
        url: 'https://wayback.archive-it.org/3577/20170328173200id_/http://liblamp.vm.ku.edu/spencer/exhibits/bannedbooks/bannedbooks.html',
        description:
          'KU Libraries\' 1955 historical exhibition He who destroyes a good Booke, kills reason it selfe — covering books that survived Fire, Sword and Censors. Per-country pages (England, Germany, Russia, France, Spain, US, Various) captured via Wayback Machine snapshots since the original liblamp.vm.ku.edu URL is no longer live.',
        match: ['wayback.archive-it.org/3577/'],
      },
      {
        name: 'European Proceedings — academic open-access',
        url: 'https://www.europeanproceedings.com',
        description:
          'Open-access social-sciences conference proceedings (Future Academy). Cited for academic studies on book-censorship history in specific jurisdictions where peer-reviewed coverage is otherwise paywalled.',
        match: ['europeanproceedings.com'],
      },
      {
        name: 'AFTE — Association for Freedom of Thought and Expression (Egypt)',
        url: 'https://afteegypt.org',
        description:
          'Cairo-based legal NGO defending freedom of expression. AFTE\'s English-language research arm documents Egyptian book confiscations under the Undesirable Publications Act, blasphemy prosecutions, and Cairo Book Fair customs seizures. The 2023 AFTE field report (afteegypt.org/research-en/2023/03/19/33849) catalogues confiscations across multiple Cairo Book Fair editions and individual prosecution cases.',
        match: ['afteegypt.org'],
      },
      {
        name: 'The File Room — Article 19 / Index on Censorship archive',
        url: 'https://www.ntticc.or.jp/en/feature/1995/The_Museum_Inside_The_Network/file.html',
        description:
          'Antoni Muntadas\'s 1994 net.art project The File Room — an online crowd-sourced censorship archive originally hosted by Chicago\'s Randolph Street Gallery and now preserved by NTT InterCommunication Center (Tokyo, Japan) and at thefileroom.org. Curated in cooperation with Article 19 and Index on Censorship. Cited as historical-archive source for late-20th-century censorship cases that pre-date modern HRW / PEN databases (e.g. Ethiopia\'s 1921 ban of Tekle Hawariat\'s Fabula).',
        match: ['ntticc.or.jp', 'thefileroom.org'],
      },
      {
        name: 'Mushakavanhu — None but Ourselves (Rhodesia history)',
        url: 'https://tinsmush.medium.com/books-rhodesia-forbade-my-parents-to-read-472c6',
        description:
          'Zimbabwean writer Tinashe Mushakavanhu\'s essay drawing on Julie Frederikse\'s book "None but Ourselves: Masses vs Media in the Making of Zimbabwe" — cataloguing books banned under the Ian Smith / Rhodesian Front white-minority regime (1965–1980). Used as the per-title cite-of-record for Rhodesia/Zimbabwe ban entries given the very limited primary-source documentation that survives from Salisbury archives.',
        match: ['tinsmush.medium.com'],
      },
      {
        name: 'Karapatan (Philippines)',
        url: 'https://www.karapatan.org',
        description:
          'Karapatan (Alliance for the Advancement of People\'s Rights) is the Philippines\' main human-rights NGO. Cited for the August 2022 KWF / NTF-ELCAC red-tagging incident in which the Komisyon sa Wikang Filipino halted publication and distribution of five titles by Filipino authors (Jacob, Rodriguez, Cayanes, Pagusara, Aguila). Karapatan\'s press releases and case files document Marcos-Duterte era attacks on academic freedom.',
        match: ['karapatan.org'],
      },
      {
        name: 'Eiga9 — Japanese cinema + Article 175 obscenity history',
        url: 'http://eiga9.altervista.org/articulos/obscenity.html',
        description:
          'Academic site documenting Japanese cinema censorship under Article 175 of the Penal Code. Cited for the landmark postwar obscenity trials: Lady Chatterley\'s Lover (Sei Ito translation, 1950-1957 Supreme Court), Marquis de Sade\'s Histoire de Juliette (Tatsuhiko Shibusawa translation, 1959-1969 Supreme Court), and Nagisa Oshima\'s In the Realm of the Senses book (1976).',
        match: ['eiga9.altervista.org'],
      },
      {
        name: 'Centre for Global Education — Open Veins of Latin America: A Re-appraisal 50 Years On',
        url: 'https://www.centreforglobaleducation.com/open-veins-latin-america-re-appraisal-50-years',
        description:
          'Belfast-based NGO Centre for Global Education\'s 2021 essay on the 50th anniversary of Eduardo Galeano\'s Open Veins of Latin America (1971). Documents the book\'s ban under the military dictatorships in Argentina, Chile, and Uruguay, and Galeano\'s 11-year exile from Uruguay after his imprisonment there.',
        match: ['centreforglobaleducation.com'],
      },
      {
        name: 'US Congressional Tom Lantos Human Rights Commission',
        url: 'https://humanrightscommission.house.gov',
        description:
          'Bipartisan US Congressional caucus that profiles defenders of free expression detained internationally — used as cite-of-record for Vietnam (Pham Doan Trang), and other Asia/MENA cases where the originating government doesn\'t publish prosecution details.',
        match: ['humanrightscommission.house.gov'],
      },
      {
        name: 'The Conversation',
        url: 'https://theconversation.com',
        description:
          'Academic-authored journalism. Archie Dick\'s pieces on apartheid-era South African censorship are cited of record for Publications Control Board title bans such as Alex La Guma\'s In the Fog of the Seasons’ End.',
        match: ['theconversation.com'],
      },
      {
        name: 'The Johannesburg Review of Books',
        url: 'https://johannesburgreviewofbooks.com',
        description:
          'South African literary review, cited for apartheid-era bans of works such as Lauretta Ngcobo\'s Cross of Gold.',
        match: ['johannesburgreviewofbooks.com'],
      },
      {
        name: 'Africa in Words',
        url: 'https://africainwords.com',
        description:
          'Academic blog on African literature, cited for the banning and appeal of Sipho Sepamla\'s A Ride on the Whirlwind.',
        match: ['africainwords.com'],
      },
      {
        name: 'Image & Text (SciELO South Africa)',
        url: 'https://scielo.org.za',
        description:
          'Peer-reviewed South African journal on SciELO. Documents the Government Gazette banning (10 May 1968) of Ernest Cole\'s photo-book House of Bondage.',
        match: ['scielo.org.za'],
      },
      {
        name: 'Taylor & Francis — academic journals',
        url: 'https://www.tandfonline.com',
        description:
          'Scholarly journals (e.g. English Studies in Africa) cited for title-level censorship histories such as the banning of Lewis Nkosi\'s Home and Exile.',
        match: ['tandfonline.com'],
      },
      {
        name: 'California State University — ScholarWorks',
        url: 'https://scholarworks.calstate.edu',
        description:
          'Open-access theses and dissertations, cited for apartheid literary-censorship scholarship (e.g. the ban on Gordimer\'s Occasion for Loving).',
        match: ['scholarworks.calstate.edu'],
      },
      {
        name: 'Encyclopaedia Britannica',
        url: 'https://www.britannica.com',
        description:
          'Reference biographies cited for title-level bans where primary records are offline — e.g. Alex La Guma\'s and Jack Cope\'s works prohibited under apartheid.',
        match: ['britannica.com'],
      },
      {
        name: 'Encyclopedia.com',
        url: 'https://www.encyclopedia.com',
        description:
          'Aggregated reference biographies, cited for apartheid-era title bans such as Sheila Roberts’ He’s My Brother.',
        match: ['encyclopedia.com'],
      },
      {
        name: 'Helen Suzman Foundation',
        url: 'https://hsf.org.za',
        description:
          'South African liberal think-tank, cited for the apartheid ban on Brian Bunting\'s The Rise of the South African Reich.',
        match: ['hsf.org.za'],
      },
      {
        name: 'Trevor Huddleston Memorial Centre',
        url: 'https://www.trevorhuddleston.net',
        description:
          'Archive of the anti-apartheid priest Trevor Huddleston, cited for the South African ban on his memoir Naught for Your Comfort (1956).',
        match: ['trevorhuddleston.net'],
      },
      {
        name: 'National Museum of Taiwan Literature',
        url: 'https://tlvm.nmtl.gov.tw',
        description:
          'The NMTL\'s virtual-museum exhibitions on White Terror–era censorship name specific titles banned under KMT martial law (works by Lu Xun, Ba Jin, Mao Dun, Chen Yingzhen and others).',
        match: ['tlvm.nmtl.gov.tw'],
      },
      {
        name: 'The Asia-Pacific Journal: Japan Focus',
        url: 'https://apjjf.org',
        description:
          'Peer-reviewed journal on East Asia, cited for the South Korean ban on Bruce Cumings\'s The Origins of the Korean War under Chun Doo-hwan.',
        match: ['apjjf.org'],
      },
      {
        name: 'Right Livelihood Foundation',
        url: 'https://rightlivelihood.org',
        description:
          'Laureate profiles document free-expression cases, cited for the lèse-majesté suppression of Sulak Sivaraksa\'s Unmasking Thai Society.',
        match: ['rightlivelihood.org'],
      },
      {
        name: 'Spanish Wikipedia — censorship catalogues',
        url: 'https://es.wikipedia.org',
        description:
          'Spanish-language Wikipedia articles (e.g. Censura durante el franquismo) cited for Franco-era and Latin American title bans where English coverage is thin.',
        match: ['es.wikipedia.org'],
      },
      {
        name: 'Global Literature in Libraries Initiative (GLLI)',
        url: 'https://glli-us.org',
        description:
          'Translators/librarians initiative profiling world literature; cited for title-level censorship histories of translated and banned works.',
        match: ['glli-us.org'],
      },
      {
        name: 'Văn Việt',
        url: 'https://vanviet.info',
        description:
          'Independent Vietnamese literary site (Ban Vận động Văn đoàn Độc lập) documenting censored and unpublished Vietnamese writing; cited for title-level suppression in Vietnam.',
        match: ['vanviet.info'],
      },
      {
        name: 'SciELO Brazil',
        url: 'https://www.scielo.br',
        description:
          'Open-access Brazilian academic journals. A recurring cite-of-record for Latin American censorship scholarship — e.g. Reimão\'s study of military-dictatorship (DCDP) book bans in Estudos Avançados, and the censorship of Luandino Vieira\'s Luuanda in Revista Brasileira de História.',
        match: ['scielo.br'],
      },
      {
        name: 'Libros destruidos y prohibidos en dictadura (Chile)',
        url: 'https://www.librosprohibidos.cl',
        description:
          'Research catalogue by José Miguel Moral Bravo and Miguel Ramos Rojas of books prohibited, seized or destroyed in Chile under the military dictatorship (1973–1989), with a page per title. Each Chilean record drawn from it links to that page; we take the facts (title, author, what happened) and write our own descriptions.',
        match: ['librosprohibidos.cl'],
      },
      {
        name: 'Hungarian Literature Online (HLO)',
        url: 'https://hlo.hu',
        description:
          'English-language site of the literary institution Petőfi Literary Museum; its survey of Kádár-era censorship is a recurring cite-of-record for specific Hungarian book bans (Haraszti, Zilahy\'s razored Dukays, recalled foreign titles).',
        match: ['hlo.hu'],
      },
      {
        name: 'The Metaxas Project',
        url: 'https://metaxas-project.com',
        description:
          'Research site on Greece\'s 1936–41 Metaxas regime; documents the 1936 book-burnings and the school-text bans of specific titles (Sophocles\' Antigone, Plato\'s Republic, Myrivilis, Papantoniou).',
        match: ['metaxas-project.com'],
      },
      {
        name: 'University of Kansas — Banned Books in Communist Poland',
        url: 'https://guides.lib.ku.edu/c.php?g=95123&p=618653',
        description:
          'KU Libraries research guide cataloguing PRL-era (1945–89) banned and samizdat Polish titles with per-title detail (Hłasko, Tyrmand, Miłosz, Konwicki).',
        match: ['guides.lib.ku.edu'],
      },
    ],
  },
  {
    heading: 'News & journalistic',
    blurb:
      'Reporting on bans in jurisdictions without a public register. Used as the citation of record when the originating ministry hasn\'t published the title list itself.',
    entries: [
      {
        name: 'Amazon — statement on When Harry Became Sally',
        url: 'https://www.aboutamazon.com/md/news/company-news/amazon-statement-on-when-harry-became-sally',
        description:
          'Cited in our essay on why we do not link to Amazon, for the removal of the book and its later return to the store.',
      },
      {
        name: 'MIT Technology Review — Amazon sales rankings (2009)',
        url: 'https://www.technologyreview.com/2009/04/14/214244/amazon-blames-book-delisting-on-ham-fisted-error/',
        description:
          'Cited in the same essay for gay and lesbian titles losing their sales rankings in April 2009 and for the explanation Amazon gave.',
      },
      {
        name: 'The New York Times, reprinted by the Arkansas Democrat-Gazette (2020)',
        url: 'https://www.arkansasonline.com/news/2020/feb/11/amazon-s-book-bans-draws-concern-202002/',
        description:
          'Cited in the same essay for the books Amazon stopped selling and booksellers’ account of its rules.',
      },
      {
        name: 'infoDOCKET (Library Journal)',
        url: 'https://www.infodocket.com/2011/02/18/books-pulled-from-shelves-in-tennessee-and-new-hampshire/',
        description:
          'Library news digest, cited for the 2011 removal of a title in the Bedford School District, New Hampshire.',
        match: ['infodocket.com'],
      },
      {
        name: 'DVB (Democratic Voice of Burma)',
        url: 'https://english.dvb.no',
        description:
          'Exile Burmese broadcaster; reported the junta\'s 2025 bans of LGBTQ+ themed books.',
        match: ['dvb.no'],
      },
      {
        name: 'The Cambodia Daily',
        url: 'https://english.cambodiadaily.com',
        description:
          'English-language Cambodian daily; reported the 2004 ban of Who Is Angkar?.',
        match: ['cambodiadaily.com'],
      },
      {
        name: 'Al-Monitor',
        url: 'https://www.al-monitor.com',
        description:
          'Syndicates AFP and regional reporting; cited for the 2024 Algiers Book Fair exclusion of Houris.',
        match: ['al-monitor.com'],
      },
      {
        name: 'Amu TV',
        url: 'https://amu.tv',
        description:
          'Afghan exile broadcaster; reported Taliban book confiscations in Kabul.',
        match: ['amu.tv'],
      },
      {
        name: 'Kurdistan24',
        url: 'https://www.kurdistan24.net',
        description:
          'Kurdish news outlet in Erbil; reported the 2017 Idil court ruling that banned nine books on Kurdish and Yezidi subjects in Turkey.',
        match: ['kurdistan24.net'],
      },
      {
        name: 'Hukumonline',
        url: 'https://www.hukumonline.com',
        description:
          'Indonesian legal news service; its January 2010 report on the Attorney General\'s decree of 22 December 2009 names the five books banned that day.',
        match: ['hukumonline.com'],
      },
      {
        name: 'China News Service (中新网)',
        url: 'https://www.chinanews.com',
        description:
          'Chinese state-run news agency; its 30 July 2009 report on the reissue of Jia Pingwa\'s Ruined City (废都) after a 17-year ban is the source for that ban.',
        match: ['chinanews.com'],
      },
      {
        name: 'Martina Spáčilová — Zmizelé knihy (Charles University, 2014)',
        url: 'https://dspace.cuni.cz/handle/20.500.11956/72113',
        description:
          'Master\'s thesis listing Czech books that were banned, stopped or pulped around 1968–72 during early normalisation in Czechoslovakia, compiled from Brabec\'s Slovník zakázaných autorů (1991) and other sources; used for 112 domestic titles.',
        match: ['dspace.cuni.cz'],
      },
      {
        name: 'Hong Kong Free Press',
        url: 'https://hongkongfp.com',
        description:
          'English-language journalism on Hong Kong post-2020 NSL-era library removals and CSD seizures. Cited where official disclosure is absent.',
        match: ['hongkongfp.com'],
      },
      {
        name: 'The Guardian',
        url: 'https://www.theguardian.com',
        description:
          'Used across multiple jurisdictions for book-ban reporting where the original gazette or court ruling isn\'t accessible directly: 2015 Venice mayor children\'s book removals (Italy), Hungary\'s 2021 Wonderland Is for Everyone disclaimer order, Hong Kong 2020 library purges, Poland Mein Kampf publisher case, Ireland Censorship of Publications appeals.',
        match: ['theguardian.com'],
      },
      {
        name: 'BBC News',
        url: 'https://www.bbc.com/news',
        description:
          'BBC reporting across the global press-freedom beat. Cited for Ukraine\'s 2015 38-book ban of Russian-nationalist titles, Singapore\'s 2015 lifting of 240 publications, and various individual cases across South Asia and the Middle East.',
        match: ['bbc.com'],
      },
      {
        name: 'The Straits Times (Singapore)',
        url: 'https://www.straitstimes.com',
        description:
          'Singapore\'s flagship English daily. Cited for the Undesirable Publications Act ban cases: 2017 four-book extremist-content ban (Book of Tawheed series, Encyclopaedia for Fiqh, Islamic Guidance for a Muslim) and 2018 three-book ban (Wisdom of Jihad, Things that Nullify One\'s Islaam, What Islam Is All About).',
        match: ['straitstimes.com'],
      },
      {
        name: 'Channel News Asia (CNA)',
        url: 'https://www.channelnewsasia.com',
        description:
          'Singapore-based regional broadcaster (Mediacorp). Cited for Singapore book bans (Red Lines / Cherian George 2021) and the 2015 MDA lift of 240 previously-prohibited titles.',
        match: ['channelnewsasia.com'],
      },
      {
        name: 'Daily News Egypt',
        url: 'https://www.dailynewsegypt.com',
        description:
          'Cairo-based English daily. Cited for the assassination of secularist author Faraj Foda (8 June 1992) by Al-Jamaa al-Islamiya and the burning of his books in the lead-up.',
        match: ['dailynewsegypt.com'],
      },
      {
        name: 'United Press International (UPI)',
        url: 'https://www.upi.com',
        description:
          'UPI archives covering 20th-century international book-ban events. Primary source for the Indonesian Constitutional Court\'s 13 October 2010 ruling (Decision 6-7/PUU-VIII/2010) striking down the Attorney General\'s 1963 PNPS book-banning authority, plus 1994 Kenya opposition-book bans.',
        match: ['upi.com'],
      },
      {
        name: 'Associated Press',
        url: 'https://apnews.com',
        description:
          'AP wire reports cited as primary source where the originating jurisdiction\'s register is not publicly accessible.',
        match: ['apnews.com'],
      },
      {
        name: 'The Independent (UK)',
        url: 'https://www.independent.co.uk',
        description:
          'UK national daily; cited for Pope Francis\'s public defence of Piccolo Uovo after Venice\'s 2015 children\'s book ban (Italy) and similar cross-border culture-war stories.',
        match: ['independent.co.uk'],
      },
      {
        name: 'The New York Times',
        url: 'https://www.nytimes.com',
        description:
          'NYT cultural-affairs reporting cited for high-profile international book-ban cases (Brugnaro Venice 2015, Singapore UPA prosecutions, Russian crackdowns) where the originating gazette is not public.',
        match: ['nytimes.com'],
      },
      {
        name: 'The Hindu',
        url: 'https://www.thehindu.com',
        description:
          'Chennai-based English daily. Cited for Indian Supreme Court and state-level High Court rulings on book bans not yet indexed by Indian Kanoon.',
        match: ['thehindu.com'],
      },
      {
        name: 'Korea Times',
        url: 'https://www.koreatimes.co.kr',
        description:
          'South Korean English daily. Cited for the 2008 Ministry of National Defense\'s 23-book military-distribution ban and its 2011 expansion.',
        match: ['koreatimes.co.kr'],
      },
      {
        name: 'Irish Times',
        url: 'https://www.irishtimes.com',
        description:
          'Cited for historical Irish Censorship of Publications Act cases (Edna O\'Brien, Lee Dunne) and the modern reissue of Ireland\'s first banned book.',
        match: ['irishtimes.com'],
      },
      {
        name: 'Rediff.com (India)',
        url: 'https://www.rediff.com',
        description:
          'Indian English-language news portal. Cited for Ayesha Siddiqa\'s Military Inc. (Pakistan 2007 launch-suppression case) which Indian press covered when Pakistani outlets were under government pressure.',
        match: ['rediff.com'],
      },
      {
        name: 'Notes from Poland',
        url: 'https://notesfrompoland.com',
        description:
          'English-language news on Polish politics and culture. Cited for PiS-era curriculum reforms and 2024 reversals affecting school reading lists.',
        match: ['notesfrompoland.com'],
      },
      {
        name: 'Mada Masr (Egypt)',
        url: 'https://www.madamasr.com',
        description:
          'Independent Cairo-based news outlet (English + Arabic). Cited for the Ahmed Naji court case (The Use of Life, 2015-2018) and other contemporary Egyptian press-freedom developments.',
        match: ['madamasr.com'],
      },
      {
        name: 'Radio Free Asia',
        url: 'https://www.rfa.org',
        description:
          'US-funded broadcasting service covering Asian countries with restricted press. Cited for Vietnam, China, and Tibet book-ban events not documented in domestic media.',
        match: ['rfa.org'],
      },
      {
        name: 'Voice of America (regional services)',
        url: 'https://www.voanews.com',
        description:
          'VOA\'s country services (VOA Zimbabwe, VOA Persian, VOA Africa) document book-related press-freedom incidents in jurisdictions with limited independent media. Cited per regional outlet (e.g. voazimbabwe.com).',
        match: ['voanews.com', 'voazimbabwe.com'],
      },
      {
        name: 'Africanews / AllAfrica / Daily Nation (Kenya) / Daily Monitor (Uganda) / The Punch (Nigeria)',
        url: 'https://www.africanews.com',
        description:
          'Pan-African and per-country English-language reporting. Cited across Kenya, Uganda, Tanzania, Nigeria, Morocco, Zimbabwe, and South Africa ban cases — particularly important where the originating ministry\'s register is not published publicly.',
        match: ['africanews.com', 'allafrica.com', 'nation.africa', 'monitor.co.ug', 'punchng.com'],
      },
      {
        name: 'Regional press — Middle East & North Africa',
        url: 'https://raseef22.net',
        description:
          'Raseef22 (Arab independent journalism), Morocco World News, The New Arab, The Markaz Review (US-based MENA literary review), ArabLit (Arabic literature in translation), France 24 Observers (citizen-journalism) — cited collectively for MENA book-ban cases where the originating authority hasn\'t published the list itself. Particular use for Libya, Morocco, Lebanon cases.',
        match: ['raseef22.net', 'moroccoworldnews.com', 'newarab.com', 'themarkaz.org', 'arablit.org', 'observers.france24.com'],
      },
      {
        name: 'Russian independent press in exile',
        url: 'https://meduza.io/en',
        description:
          'Meduza (Latvia-based), The Moscow Times (in exile since 2022), and The Insider (theins.press) collectively cover post-2022 Russian book bans, school-curriculum reforms targeting LGBT and anti-war content, and the contemporary expansion of the FSEM. All three are designated "undesirable" or "foreign agent" by Russia and operate from outside the country.',
        match: ['meduza.io', 'themoscowtimes.com', 'theins.press'],
      },
      {
        name: 'The EastAfrican',
        url: 'https://www.theeastafrican.co.ke',
        description:
          'Nairobi-based pan-East-African weekly. Cited for Tanzania, Uganda, and Kenya book-ban events — particularly the 2023 Tanzanian children\'s book restrictions on sex-education content.',
        match: ['theeastafrican.co.ke'],
      },
      {
        name: 'Uganda / Zimbabwe regional press & NGOs',
        url: 'https://acme-ug.org',
        description:
          'African Centre for Media Excellence (Uganda), Chapter Four Uganda, The Independent (Uganda), Daily Monitor, The Standard (Zimbabwe), VOA Zimbabwe, Brittle Paper (African lit blog), Making Queer History — cluster of regional sources cited per individual case where domestic gazettes don\'t document the ban itself.',
        match: ['acme-ug.org', 'chapterfouruganda.org', 'independent.co.ug', 'thestandard.co.zw', 'brittlepaper.com', 'makingqueerhistory.com'],
      },
      {
        name: 'Malaysian + South-East Asian press',
        url: 'https://www.malaymail.com',
        description:
          'Malay Mail and Focus Malaysia — cited for Malaysian KDN ban orders where the gazette legal-notice citation is insufficient (modern post-2020 cases with court-of-appeal context).',
        match: ['malaymail.com', 'focusmalaysia.my'],
      },
      {
        name: 'Tanzanian Affairs / scholarly journals',
        url: 'https://www.tzaffairs.org',
        description:
          'Tanzanian Affairs (UK-based scholarly newsletter), Emerald journals, SJSU ScholarWorks, UNISA Press — academic citations for African and Asian book-censorship history.',
        match: ['tzaffairs.org', 'emerald.com', 'scholarworks.sjsu.edu', 'unisapressjournals.co.za'],
      },
      {
        name: 'Comic Book Legal Defense Fund (CBLDF)',
        url: 'https://cbldf.org',
        description:
          'US NGO documenting comics/graphic-novel censorship internationally. Cited for the 2015 Venice mayor children\'s book ban (Italy) including the full 49-title list.',
        match: ['cbldf.org'],
      },
      {
        name: 'Google News — "banned books" feed',
        url: 'https://news.google.com/rss/search?q=banned+books&hl=en-US&gl=US&ceid=US:en',
        description:
          'Aggregated RSS feed ingested by the news-display pipeline. Surfaces local US reporting on school and library challenges between the structured PEN America updates.',
      },
      {
        name: 'The Washington Post',
        url: 'https://www.washingtonpost.com',
        description:
          'Cited for apartheid-era literary bans, including the Publications Appeal Board ban on Etienne Leroux\'s Magersfontein, O Magersfontein!.',
        match: ['washingtonpost.com'],
      },
      {
        name: 'Los Angeles Times',
        url: 'https://www.latimes.com',
        description:
          'Cited for Egyptian Al-Azhar book bans (Mohamed Emara\'s The Scientific Report) and the apartheid ban on Mary Benson\'s Mandela biography.',
        match: ['latimes.com'],
      },
      {
        name: 'Daily Maverick',
        url: 'https://www.dailymaverick.co.za',
        description:
          'South African outlet. Anthony Akerman\'s reporting is cited for the first Afrikaans literary bans — Brink\'s Kennis van die Aand and Breytenbach\'s Skryt — with Government Gazette references.',
        match: ['dailymaverick.co.za'],
      },
      {
        name: 'Sunday Times (South Africa)',
        url: 'https://www.timeslive.co.za',
        description:
          'South African paper whose books pages are cited for previously-banned titles reissued post-apartheid, e.g. Helen Joseph\'s If This Be Treason.',
        match: ['sundaytimes.timeslive.co.za'],
      },
      {
        name: 'Christian Science Monitor',
        url: 'https://www.csmonitor.com',
        description:
          'Cited for Al-Azhar / Islamic Research Council book bans in Egypt, such as Gamal al-Banna\'s Responsibility for the Failure of the Islamic State.',
        match: ['csmonitor.com'],
      },
      {
        name: 'The New Inquiry',
        url: 'https://thenewinquiry.com',
        description:
          'Literary and cultural magazine, cited for the 1966 Egyptian seizure and ban of Sonallah Ibrahim\'s That Smell (Tilka al-Ra’iha).',
        match: ['thenewinquiry.com'],
      },
      {
        name: 'South China Morning Post',
        url: 'https://www.scmp.com',
        description:
          'Hong Kong daily, cited for East Asian book bans including Li Ao\'s prohibited works in Taiwan and the South Korean obscenity case over Ma Kwang-su\'s Happy Sara.',
        match: ['scmp.com'],
      },
      {
        name: 'Taipei Times',
        url: 'https://www.taipeitimes.com',
        description:
          'Taiwanese English-language daily, cited for White Terror–era book bans (Jin Yong\'s Condor Heroes, Kuo Liang-hui\'s The Locked Heart, and others).',
        match: ['taipeitimes.com'],
      },
      {
        name: 'The National (UAE)',
        url: 'https://www.thenationalnews.com',
        description:
          'Abu Dhabi-based outlet, cited for Saudi Arabian book-fair confiscations such as Wael Ghonim\'s Revolution 2.0 at the Riyadh International Book Fair.',
        match: ['thenationalnews.com'],
      },
      {
        name: 'Global Voices',
        url: 'https://globalvoices.org',
        description:
          'International citizen-media network, cited for the 2008 South Korean Ministry of National Defense list of books banned from military barracks.',
        match: ['globalvoices.org'],
      },
      {
        name: 'Turkish Publishers Association — Freedom to Publish Reports',
        url: 'https://turkyaybir.org.tr/documents/yayinlama-ozgurlugu-raporlari/',
        description:
          'Annual reports by Türkiye Yayıncılar Birliği (2013–2025, in Turkish) on court confiscation orders, sales bans and decisions that a book is harmful to minors. Where a report names no author or no year for a measure, the title is not imported.',
        match: ['turkyaybir.org.tr'],
      },
      {
        name: 'Susma24',
        url: 'https://susma24.com',
        description:
          'Turkish platform against censorship and self-censorship. Its news reports are cited for court bans, prison refusals and restrictions on individual books in Turkey.',
        match: ['susma24.com'],
      },
      {
        name: 'Resmî Gazete — Official Gazette of Turkey',
        url: 'https://www.resmigazete.gov.tr',
        description:
          'The state gazette, which publishes the decisions of the Board for the Protection of Minors from Harmful Publications (Law 1117) and earlier government bans.',
        match: ['resmigazete.gov.tr'],
      },
      {
        name: 'Bianet',
        url: 'https://bianet.org',
        description:
          'Turkish independent news outlet, cited for obscenity prosecutions of Turkish editions (Burroughs\'s The Soft Machine, Palahniuk\'s Snuff) and the Satanic Verses translation ban.',
        match: ['bianet.org'],
      },
      {
        name: 'EurasiaNet',
        url: 'https://eurasianet.org',
        description:
          'Cited for the Turkish obscenity trial of William Burroughs\'s The Soft Machine (Sel Publishing).',
        match: ['eurasianet.org'],
      },
      {
        name: 'Prachatai English',
        url: 'https://prachataienglish.com',
        description:
          'Thai independent news site, cited for the Royal Gazette ban on Andrew MacGregor Marshall\'s A Kingdom in Crisis.',
        match: ['prachataienglish.com'],
      },
      {
        name: 'Al-Fanar Media',
        url: 'https://al-fanarmedia.org',
        description:
          'Coverage of Arab higher education and culture, cited for Kuwait\'s language-dependent book bans (Arabic editions of The Forty Rules of Love and 1984).',
        match: ['al-fanarmedia.org'],
      },
      {
        name: 'Hyperallergic',
        url: 'https://hyperallergic.com',
        description:
          'Arts publication, cited for Kuwait\'s ~4,000-title ban wave (Victor Hugo, Maya Angelou) and the artist installation memorialising it.',
        match: ['hyperallergic.com'],
      },
      {
        name: 'Document Journal',
        url: 'https://www.documentjournal.com',
        description:
          'Cited for Kuwait\'s ban on a Disney adaptation of The Little Mermaid — the case that drew international attention to Kuwaiti book censorship.',
        match: ['documentjournal.com'],
      },
      {
        name: 'The New Publishing Standard',
        url: 'https://thenewpublishingstandard.com',
        description:
          'Publishing-industry outlet, cited for the ~1,000 titles barred from the 2018 Kuwait International Book Fair, including Dostoevsky\'s The Brothers Karamazov.',
        match: ['thenewpublishingstandard.com'],
      },
      {
        name: 'Radio Dabanga',
        url: 'https://www.dabangasudan.org',
        description:
          'Sudan-focused outlet; the cite-of-record for Khartoum International Book Fair confiscations (Baraka Sakin\'s The Messiah of Darfur, Kazantzakis, and more).',
        match: ['dabangasudan.org'],
      },
      {
        name: 'NPR',
        url: 'https://www.npr.org',
        description:
          'US public radio; cited for international book-ban reporting, e.g. the most-requested banned books in Jordan (2010).',
        match: ['npr.org'],
      },
      {
        name: 'Dawn',
        url: 'https://www.dawn.com',
        description:
          'Pakistan\'s leading English daily; cited for Pakistani book bans and seizures.',
        match: ['dawn.com'],
      },
      {
        name: 'The Friday Times',
        url: 'https://thefridaytimes.com',
        description:
          'Pakistani weekly; cited for Pakistani title bans and censorship cases.',
        match: ['thefridaytimes.com'],
      },
      {
        name: 'Minute Mirror',
        url: 'https://minutemirror.com.pk',
        description:
          'Pakistani daily; cited (with PEIRA) for textbook and title bans in Pakistan.',
        match: ['minutemirror.com.pk'],
      },
      {
        name: 'RFE/RL (Gandhara)',
        url: 'https://www.rferl.org',
        description:
          'Radio Free Europe/Radio Liberty\'s Gandhara service; cited for book bans in Pakistan, Afghanistan and Central Asia.',
        match: ['rferl.org'],
      },
      {
        name: 'The Jakarta Post',
        url: 'https://www.thejakartapost.com',
        description:
          'Indonesia\'s main English daily; cited for Indonesian book bans and Attorney-General confiscations.',
        match: ['thejakartapost.com'],
      },
      {
        name: 'Tuổi Trẻ',
        url: 'https://tuoitre.vn',
        description:
          'Major Vietnamese daily; cited for Vietnamese title withdrawals and bans.',
        match: ['tuoitre.vn'],
      },
      {
        name: 'Havana Times',
        url: 'https://havanatimes.org',
        description:
          'English-language outlet on Cuba; cited for Cuban book censorship cases.',
        match: ['havanatimes.org'],
      },
      {
        name: 'The Arab Weekly',
        url: 'https://thearabweekly.com',
        description:
          'Pan-Arab weekly; cited for Algerian and other Arab-world book bans (e.g. Benchicou\'s Bouteflika biography).',
        match: ['thearabweekly.com'],
      },
      {
        name: 'Ammon News',
        url: 'https://en.ammonnews.net',
        description:
          'Jordanian news agency; cited for Department of Press and Publications book withdrawals.',
        match: ['ammonnews.net'],
      },
      {
        name: 'Doha News',
        url: 'https://dohanews.co',
        description:
          'Qatar-focused outlet; cited for the Ministry of Culture ban on Mohanalakshmi Rajakumar\'s Love Comes Later.',
        match: ['dohanews.co'],
      },
      {
        name: 'Euronews',
        url: 'https://www.euronews.com',
        description:
          'European broadcaster; cited for the Algiers Book Fair ban on Kamel Daoud\'s Houris.',
        match: ['euronews.com'],
      },
      {
        name: 'Publishing Perspectives',
        url: 'https://publishingperspectives.com',
        description:
          'International publishing-industry outlet; cited for UAE confiscations and Gulf book-clearance bottlenecks.',
        match: ['publishingperspectives.com'],
      },
      {
        name: 'Publishers Weekly',
        url: 'https://www.publishersweekly.com',
        description:
          'US publishing trade magazine; cited for international ban and censorship reporting.',
        match: ['publishersweekly.com'],
      },
      {
        name: 'Literary Hub',
        url: 'https://lithub.com',
        description:
          'Literary news site; cited for title-level censorship and banned-book reporting.',
        match: ['lithub.com'],
      },
      {
        name: 'London Review of Books',
        url: 'https://www.lrb.co.uk',
        description:
          'UK literary review; cited for essays documenting specific title bans.',
        match: ['lrb.co.uk'],
      },
      {
        name: 'Zenda',
        url: 'https://www.zendalibros.com',
        description:
          'Spanish-language literary site; cited for Franco-era and Latin American book-censorship histories.',
        match: ['zendalibros.com'],
      },
      {
        name: 'Scroll.in',
        url: 'https://scroll.in',
        description:
          'Indian news site; a recurring cite-of-record for Indian book bans, publisher withdrawals and court restraints (e.g. the Punjab textbook bans and the Ramdev biography injunction).',
        match: ['scroll.in'],
      },
      {
        name: 'Asia-Plus',
        url: 'https://asiaplustj.info',
        description:
          'Tajik news agency; the cite-of-record for Tajikistan\'s Interior Ministry list of banned Salafi titles and other Central Asian book restrictions.',
        match: ['asiaplustj.info', 'asiaplus.news'],
      },
      {
        name: 'Al Jazeera',
        url: 'https://www.aljazeera.com',
        description:
          'Qatari international broadcaster; cited for book bans across the Middle East and South/Central Asia (e.g. the Taliban\'s university-curriculum bans in Afghanistan).',
        match: ['aljazeera.com'],
      },
      {
        name: 'CIVICUS Monitor',
        url: 'https://monitor.civicus.org',
        description:
          'Global civil-society alliance tracking civic-space violations; cited for title-level book-fair seizures such as Oman\'s Muscat International Book Fair confiscations.',
        match: ['civicus.org'],
      },
      {
        name: 'International Anthony Burgess Foundation',
        url: 'https://www.anthonyburgess.org',
        description:
          'Archive of the novelist Anthony Burgess; its banned-books pages document the 1968 Malta confiscation and destruction of dozens of titles from Burgess\'s personal library.',
        match: ['anthonyburgess.org'],
      },
      {
        name: 'El Día (Dominican Republic)',
        url: 'https://eldia.com.do',
        description:
          'Dominican daily; cited for its roster of books prohibited under the Trujillo dictatorship (Galíndez, Requena and others).',
        match: ['eldia.com.do'],
      },
    ],
  },
  {
    heading: 'Sources for country profiles',
    blurb:
      'Used to check the introductory texts on the country pages (December 2026). They are background sources and do not add ban records. Sources listed elsewhere on this page are not repeated.',
    entries: [
      {
        name: 'Acts Online',
        url: 'https://www.acts.co.za/films/16__classification_of_publications',
        description: 'Cited for the text on the country page for South Africa.',
      },
      {
        name: 'American Civil Liberties Union',
        url: 'https://www.aclu.org/cases/e-k-v-department-of-defense-education-activity',
        description: 'Cited for the text on the country page for the United States.',
      },
      {
        name: 'Attorney General\'s Chambers of Malaysia',
        url: 'https://lom.agc.gov.my/ilims/upload/portal/akta/LOM/EN/Act%20301%20-%20Printing%20Presses%20And%20Publications%20Act%201984.pdf',
        description: 'Cited for the text on the country page for Malaysia.',
      },
      {
        name: 'Bundeszentrale für politische Bildung',
        url: 'https://www.bpb.de/apuz/32144/die-hauptverwaltung-des-leselandes?p=all',
        description: 'Cited for the text on the country page for Germany.',
      },
      {
        name: 'CELS',
        url: 'https://www.cels.org.ar/web/en/2017/03/rodolfo-walsh-40-anos-de-su-desaparicion',
        description: 'Cited for the text on the country page for Argentina.',
      },
      {
        name: 'Comisión Provincial por la Memoria',
        url: 'https://www.comisionporlamemoria.org/archivos/educacion/memoria-en-las-aulas/dossierlibros.pdf',
        description: 'Cited for the text on the country page for Argentina.',
      },
      {
        name: 'Congressional-Executive Commission on China',
        url: 'https://www.cecc.gov/resources/legal-provisions/regulation-on-the-administration-of-publishing-chinese-and-english-text',
        description: 'Cited for the text on the country page for China.',
      },
      {
        name: 'Daily NK',
        url: 'https://www.dailynk.com/english/reactionary-culture-law-explained/',
        description: 'Cited for the text on the country page for North Korea.',
      },
      {
        name: 'EBSCO Research Starters',
        url: 'https://www.ebsco.com/research-starters/politics-and-government/history-censorship-south-africa',
        description: 'Cited for the text on the country page for South Africa.',
      },
      {
        name: 'Federal Ministry of Justice',
        url: 'https://www.gesetze-im-internet.de/englisch_gg/englisch_gg.html',
        description: 'Cited for the text on the country page for Germany.',
      },
      {
        name: 'Jewish Telegraphic Agency',
        url: 'https://www.jta.org/archive/two-ships-seized-in-palestine-for-transporting-jews-censor-bans-u-s-books',
        description: 'Cited for the text on the country page for Palestine.',
      },
      {
        name: 'Legal Information Institute',
        url: 'https://www.law.cornell.edu/constitution/first_amendment',
        description: 'Cited for the text on the country page for the United States.',
      },
      {
        name: 'LitNet',
        url: 'https://www.litnet.co.za/andre-brinks-kennis-van-die-aand-published-50-years-ago-was-the-first-afrikaans-literary-work-to-be-banned/',
        description: 'Cited for the text on the country page for South Africa.',
      },
      {
        name: 'Military.com',
        url: 'https://www.military.com/daily-news/2025/10/23/judge-orders-military-schools-restore-banned-books.html',
        description: 'Cited for the text on the country page for the United States.',
      },
      {
        name: 'Ministry of Home Affairs',
        url: 'https://www.mha.gov.sg/media-room/newsroom/mha-statement-in-response-to-media-queries-on-red-lines/',
        description: 'Cited for the text on the country page for Singapore.',
      },
      {
        name: 'New Zealand Gazette',
        url: 'https://gazette.howison.co.nz/nzg/1965/issue/1/page/22',
        description: 'Cited for the text on the country page for New Zealand.',
      },
      {
        name: 'NPR / Associated Press',
        url: 'https://wnyc.org/npr/g-s1-133697',
        description: 'Cited for the text on the country page for China.',
      },
      {
        name: 'numbers.sg',
        url: 'https://numbers.sg/singapore/banned/',
        description: 'Cited for the text on the country page for Singapore.',
      },
      {
        name: 'Penang Institute',
        url: 'https://penanginstitute.org/issues/1018-the-policing-and-politics-of-the-malay-language/',
        description: 'Cited for the text on the country page for Malaysia.',
      },
      {
        name: 'South African Government',
        url: 'https://www.gov.za/documents/constitution/chapter-2-bill-rights',
        description: 'Cited for the text on the country page for South Africa.',
      },
      {
        name: 'SOVA Center',
        url: 'https://www.sova-center.ru/en/misuse/news-releases/2026/10/d47149/',
        description: 'Cited for the text on the country page for Russia.',
      },
      {
        name: 'Texas Public Radio',
        url: 'https://www.tpr.org/news/2026-10-09/pen-america-reports-record-school-book-bans-with-texas-accounting-for-over-8-000-titles',
        description: 'Cited for the text on the country page for the United States.',
      },
      {
        name: 'Tiempo Argentino',
        url: 'https://www.tiempoar.com.ar/ta_article/memoria-encendida-quema-libros/',
        description: 'Cited for the text on the country page for Argentina.',
      },
      {
        name: 'Ushuaia Anda Leyendo',
        url: 'https://ushuaiaandaleyendo.org/2022/03/24/dia-de-la-memoria-por-la-verdad-y-la-justicia/',
        description: 'Cited for the text on the country page for Argentina.',
      },
      {
        name: 'Wilson Center',
        url: 'https://www.wilsoncenter.org/article/part-2-timeline-irans-fatwa-rushdie',
        description: 'Cited for the text on the country page for Iran.',
      },
      {
        name: 'Xinhua',
        url: 'https://www.xinhuanet.com/english/2018-03/21/c_137055471.htm',
        description: 'Cited for the text on the country page for China.',
      },
      {
        name: 'Yahoo News Singapore',
        url: 'https://sg.news.yahoo.com/book-political-cartoons-censorship-cherian-george-sonny-liew-blocked-imda-122700585.html',
        description: 'Cited for the text on the country page for Singapore.',
      },
    ],
  },
  {
    heading: 'Sources for individual bans',
    blurb:
      'Used to confirm single ban records whose year had only been taken from the publication date (December 2026).',
    entries: [
      {
        name: 'Acta Universitatis Lodziensis',
        url: 'https://czasopisma.uni.lodz.pl/polonica/article/download/1880/1507/7559',
        description: 'Cited for the record or year of an individual ban.',
        match: ['czasopisma.uni.lodz.pl'],
      },
      {
        name: 'America Magazine',
        url: 'https://www.americamagazine.org/faith/1993/02/06/greene-haiti/',
        description: 'Cited for the record or year of an individual ban.',
        match: ['americamagazine.org'],
      },
      {
        name: 'BBC News',
        url: 'https://news.bbc.co.uk/2/hi/south_asia/419428.stm',
        description: 'Cited for the record or year of an individual ban.',
        match: ['news.bbc.co.uk'],
      },
      {
        name: 'bilarabiya.net',
        url: 'https://bilarabiya.net/22949.html',
        description: 'Cited for the record or year of an individual ban.',
        match: ['bilarabiya.net'],
      },
      {
        name: 'British Columbia Library Association',
        url: 'https://web.archive.org/web/2013/http://www.bcla.bc.ca/ifc/Censorship%20BC/1950.html',
        description: 'Cited for the record or year of an individual ban.',
        match: ['web.archive.org'],
      },
      {
        name: 'CAPONEU',
        url: 'https://caponeu.eu/cdp/novels/mala-apokalipsa',
        description: 'Cited for the record or year of an individual ban.',
        match: ['caponeu.eu'],
      },
      {
        name: 'Digital Literature Academy (DIA)',
        url: 'https://dia.hu/en/node/3569/s/biography_en',
        description: 'Cited for the record or year of an individual ban.',
        match: ['dia.hu'],
      },
      {
        name: 'Graham Greene Birthplace Trust',
        url: 'https://grahamgreenebt.org/kevin-ruane-film-quiet-american-1958/',
        description: 'Cited for the record or year of an individual ban.',
        match: ['grahamgreenebt.org'],
      },
      {
        name: 'IDN Times',
        url: 'https://www.idntimes.com/life/inspiration/buku-pramoedya-ananta-toer-yang-pernah-dilarang-c1c2-01-5fz5v-jcfztd',
        description: 'Cited for the record or year of an individual ban.',
        match: ['idntimes.com'],
      },
      {
        name: 'Jewish Journal',
        url: 'https://jewishjournal.com/culture/arts/film/386774/reading-lolita-in-tehran-eran-riklis-brings-a-story-of-courage-and-resistance-to-the-israeli-film-festival/',
        description: 'Cited for the record or year of an individual ban.',
        match: ['jewishjournal.com'],
      },
      {
        name: 'Jornal Opção',
        url: 'https://www.jornalopcao.com.br/colunas-e-blogs/imprensa/prisao-de-renato-tapajos-e-censura-a-romance-podem-ter-sido-tentativa-de-frear-outros-livros-589772/',
        description: 'Cited for the record or year of an individual ban.',
        match: ['jornalopcao.com.br'],
      },
      {
        name: 'Matca Literară',
        url: 'https://matcaliterara.ro/amintiri-despre-carti-periculoase/',
        description: 'Cited for the record or year of an individual ban.',
        match: ['matcaliterara.ro'],
      },
      {
        name: 'Minews ID',
        url: 'https://minews.id/kisah/mengenang-pram-dan-karya-tetraloginya?amp=1',
        description: 'Cited for the record or year of an individual ban.',
        match: ['minews.id'],
      },
      {
        name: 'Nawaat',
        url: 'https://nawaat.org/2009/10/03/la-regente-de-carthage-les-extraits-du-livre-evenement-sur-leila-trabelsi-epouse-ben-ali/',
        description: 'Cited for the record or year of an individual ban.',
        match: ['nawaat.org'],
      },
      {
        name: 'Nippon.com',
        url: 'https://www.nippon.com/en/people/e00094/',
        description: 'Cited for the record or year of an individual ban.',
        match: ['nippon.com'],
      },
      {
        name: 'NPR (via MPR News)',
        url: 'https://www.mprnews.org/story/2019/12/03/npr-books-milan-kunderas-czech-citizenship-is-restored-after-40-years',
        description: 'Cited for the record or year of an individual ban.',
        match: ['mprnews.org'],
      },
      {
        name: 'Planetlyrik',
        url: 'https://www.planetlyrik.de/wolf-biermann-die-drahtharfe/2019/01/',
        description: 'Cited for the record or year of an individual ban.',
        match: ['planetlyrik.de'],
      },
      {
        name: 'Sega',
        url: 'https://www.segabg.com/hot/category-the-war/zaharova-1984-e-za-liberalizma-ne-za-totalitarizma',
        description: 'Cited for the record or year of an individual ban.',
        match: ['segabg.com'],
      },
      {
        name: 'Substack (dobrychlapec)',
        url: 'https://dobrychlapec.substack.com/p/the-padilla-affair',
        description: 'Cited for the record or year of an individual ban.',
        match: ['dobrychlapec.substack.com'],
      },
      {
        name: 'The Modern Novel',
        url: 'https://www.themodernnovel.org/asia/other-asia/vietnam/duong/novel/',
        description: 'Cited for the record or year of an individual ban.',
        match: ['themodernnovel.org'],
      },
      {
        name: 'The Spectator',
        url: 'https://www.spectator.co.uk/article/chan-koon-chung-banned-in-china',
        description: 'Cited for the record or year of an individual ban.',
        match: ['spectator.co.uk'],
      },
      {
        name: 'Time',
        url: 'https://content.time.com/time/subscriber/article/0,33009,896225,00.html',
        description: 'Cited for the record or year of an individual ban.',
        match: ['content.time.com'],
      },
      {
        name: 'University of Vermont',
        url: 'https://blog.uvm.edu/waw-poetry/?p=7',
        description: 'Cited for the record or year of an individual ban.',
        match: ['blog.uvm.edu'],
      },
      {
        name: 'Verbrannte und Verbannte',
        url: 'https://verbrannte-und-verbannte.de/person/4369',
        description: 'Cited for the record or year of an individual ban.',
        match: ['verbrannte-und-verbannte.de'],
      },
      {
        name: 'Vintage Classics',
        url: 'https://static.fnac-static.com/multimedia/PT/pdf/9780099561361.pdf',
        description: 'Cited for the record or year of an individual ban.',
        match: ['static.fnac-static.com'],
      },
    ],
  },
  {
    heading: 'Enrichment APIs — covers, descriptions, bios',
    blurb:
      'These services don\'t document bans; they supply metadata layered on top of each ban record — cover images, book descriptions, ISBNs, author photos, and author biographies. Each title and author is queried through a name-variant ladder (English meaning → canonical → transliteration → native script) so non-Latin works get reasonable hit rates against Anglo-indexed catalogues.',
    entries: [
      {
        name: 'Open Library (Internet Archive)',
        url: 'https://openlibrary.org',
        description:
          'Cover images via the OL Covers API, descriptions via Open Library Works, and author photos via Open Library Authors. Open Library data is published under a CC0 public domain dedication.',
      },
      {
        name: 'Google Books',
        url: 'https://books.google.com',
        description:
          'Fallback cover images, ISBN-13 lookup via industryIdentifiers, and book descriptions for titles missing from Open Library. Used via the Google Books API.',
      },
      {
        name: 'Wikidata',
        url: 'https://www.wikidata.org',
        description:
          'Author photo lookup via Wikidata Q-IDs (P18 image property), filtered to human writers via occupation labels. Provides the highest-quality author headshots where available.',
      },
      {
        name: 'Wikimedia Commons',
        url: 'https://commons.wikimedia.org',
        description:
          'Image hosting backing both Wikidata P18 results and Wikipedia infobox thumbnails. Permitted on this site via the allowed-image-hosts whitelist.',
      },
      {
        name: 'Wikipedia (author bios)',
        url: 'https://en.wikipedia.org',
        description:
          'Author bio extracts pulled via the Wikipedia REST summary API. Walked through the author-name ladder so non-Latin authors like 阎连科 (Yan Lianke) match via either English form or native script.',
      },
      {
        name: 'OpenAI GPT (fallback description generator)',
        url: 'https://openai.com',
        description:
          'GPT-4o-mini is used as a last-resort description writer for books missing both Open Library and Google Books entries. Generated descriptions are flagged `ai_drafted=true` so editors can distinguish them from sourced text.',
      },
    ],
  },
]

async function fetchBansBySource(): Promise<Map<string, number>> {
  const sb = adminClient()
  const counts = new Map<string, number>()
  // PostgREST's `count` aggregate on a related table returns
  // `[{ count: N }]` per parent row instead of materialising every
  // ban_source_links row. Cuts the response from ~3000 join rows to ~70
  // parent rows × a single integer each. Combined with the 1-hour ISR
  // cache above, this page is effectively free under normal traffic.
  // ban_sources passed PostgREST's 1,000-row cap (1,115 rows on 2026-10-19), so
  // page through it; an unpaged select silently dropped the tail.
  const PAGE = 1000
  const data: unknown[] = []
  for (let from = 0; ; from += PAGE) {
    const { data: page, error } = await sb
      .from('ban_sources')
      .select('id, source_url, ban_source_links(count)')
      .order('id')
      .range(from, from + PAGE - 1)
    if (error || !page?.length) break
    data.push(...page)
    if (page.length < PAGE) break
  }
  for (const row of data as Array<{
    source_url: string | null
    ban_source_links: Array<{ count: number }> | null
  }>) {
    const url = (row.source_url ?? '').toLowerCase()
    const n = row.ban_source_links?.[0]?.count ?? 0
    if (!n) continue
    counts.set(url, (counts.get(url) ?? 0) + n)
  }
  return counts
}

function countMatching(
  counts: Map<string, number>,
  matchers: readonly string[] | undefined,
): number {
  if (!matchers || matchers.length === 0) return 0
  let total = 0
  for (const [url, n] of counts) {
    if (matchers.some(m => url.includes(m.toLowerCase()))) {
      total += n
    }
  }
  return total
}

export default async function SourcesPage() {
  const counts = await fetchBansBySource()
  const totalBans = [...counts.values()].reduce((a, n) => a + n, 0)

  return (
    <main>
      <section className="relative pt-10 md:pt-14 px-6 md:px-9 pb-10 md:pb-14 bg-white">
        <div className="max-w-4xl mx-auto">
          <Eyebrow>Reference · Sources and citations</Eyebrow>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight leading-[1.05] text-gray-900">
            Where the data comes from.
          </h1>
          <p className="mt-6 max-w-[720px] font-serif text-lg md:text-xl leading-relaxed text-gray-900">
            Every ban in this catalogue links back to its originating source — a public register, an NGO report, an academic archive, or a news article.
          </p>
          <p className="mt-3 max-w-[720px] text-sm md:text-base leading-relaxed text-gray-700">
            The list below shows every source family currently in use, the count of ban records attributed to it, and where the data comes from. The catalogue currently aggregates <strong>{totalBans.toLocaleString('en-US')}</strong> source citations across <strong>{counts.size}</strong> distinct source URLs.
          </p>
          <p className="mt-3 max-w-[720px] text-sm md:text-base leading-relaxed text-gray-700">
            Many of these are the free-expression organisations that fight censorship as well as document it. See the full directory of{' '}
            <Link href="/organizations" className="text-brand hover:underline">organisations defending the freedom to read</Link>.
          </p>

          <Link
            href="/dataset"
            className="group mt-8 flex max-w-[720px] items-center gap-4 rounded-xl border border-brand/20 bg-brand-light/60 px-5 py-4 transition-colors hover:bg-brand-light"
          >
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium uppercase tracking-wider text-brand">
                Free · CSV · CC-BY-4.0
              </p>
              <p className="mt-1 text-sm md:text-base font-medium text-gray-900">
                Download the whole catalogue as a free CSV dataset
              </p>
            </div>
            <span className="shrink-0 text-sm font-semibold text-brand group-hover:underline">
              Get the data&nbsp;→
            </span>
          </Link>
        </div>
      </section>

      <SectionShell tone="cream">
        <div className="max-w-4xl mx-auto">
      {CATEGORIES.map(category => (
        <section key={category.heading} className="mb-12">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-gray-900 mb-2 pb-3 border-b border-oxblood/30">{category.heading}</h2>
          <p className="text-sm text-gray-600 mb-5 max-w-3xl leading-relaxed">
            {category.blurb}
          </p>
          <div className="flex flex-col gap-4">
            {category.entries.map(source => {
              const banCount = countMatching(counts, source.match)
              const isPlanned = !!source.planned
              return (
                <div
                  key={source.name}
                  className={`border rounded-xl p-5 ${
                    isPlanned
                      ? 'border-dashed border-gray-300 bg-gray-50/50'
                      : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 mb-2 flex-wrap">
                    <h3 className="text-base font-semibold flex items-center gap-2 min-w-0">
                      <span className={isPlanned ? 'text-gray-500' : ''}>
                        {source.name}
                      </span>
                      {isPlanned && (
                        <span className="text-[10px] uppercase tracking-wider font-medium bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                          planned
                        </span>
                      )}
                    </h3>
                    <div className="flex items-center gap-3 text-xs shrink-0">
                      {banCount > 0 && (
                        <span className="text-gray-500 font-medium tabular-nums">
                          {banCount.toLocaleString('en-US')} bans
                        </span>
                      )}
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline truncate max-w-[260px]"
                      >
                        {source.url.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {source.description}
                  </p>
                  {source.register && (
                    <p className="mt-2 text-sm">
                      <Link href={source.register.href} className="font-medium text-oxblood hover:underline">
                        {source.register.label} →
                      </Link>
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}
        </div>
      </SectionShell>

      <SectionShell tone="white">
        <div className="max-w-4xl mx-auto">

      <div className="mt-2 border rounded-xl p-6 bg-white">
        <h2 className="font-serif text-lg md:text-xl font-semibold mb-3 text-gray-900">Data limitations</h2>
        <div className="text-sm text-gray-600 leading-relaxed flex flex-col gap-3">
          <p>
            This catalogue is not a neutral global census of book bans — it is a record of what has
            been documented. Coverage is strongest for the United States, where PEN America and the
            ALA provide structured, annual data. It is weakest where decisions
            are not published or we have not imported a source.
          </p>
          <p>
            US bans are also structurally different: most are school-district removals — local
            administrative decisions — rather than national prohibitions. Each removal is counted
            separately, which inflates the US total relative to countries where a single government
            decree bans a book everywhere at once.
          </p>
          <p>
            Read the full explanation in our{' '}
            <a
              href="/methodology"
              className="underline hover:text-gray-800"
            >
              methodology essay
            </a>
            .
          </p>
        </div>
      </div>

      <div className="mt-10 border-l-4 border-brand pl-5 py-2">
        <p className="text-sm text-gray-700 leading-relaxed">
          Want to work with this data yourself? The full catalogue — every book, every ban, every
          source citation — is available as a{' '}
          <Link
            href="/dataset"
            className="underline font-medium hover:text-gray-900"
          >
            downloadable dataset
          </Link>{' '}
          in CSV, JSON, and SQLite.
        </p>
      </div>

      <p className="mt-10 text-xs text-neutral-500 leading-relaxed">
        If you spot an error or want to suggest a source, please{' '}
        <a
          href="https://github.com/ludo-raedts/banned-books-org/issues"
          target="_blank"
          rel="noopener noreferrer"
          className="text-oxblood hover:underline"
        >
          open an issue on GitHub
        </a>
        .
      </p>
        </div>
      </SectionShell>
    </main>
  )
}
