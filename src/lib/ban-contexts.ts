// Ban-context registry.
//
// The problem this solves: thousands of books in the archive belong to a small
// number of named censorship *events* (Nazi withdrawal lists, the Russian
// extremist register, a specific statute). Individually most of these books are
// obscure — a title and one ban row, no description. But we DO know the context:
// the event they were caught up in. Rather than generate per-book prose (heavy,
// and a confabulation risk our QA doctrine forbids), we write the context ONCE
// per event here and attach it by matching the ban's already-loaded source URL.
//
// Cost model: the book-page callout adds ZERO queries and ZERO columns — it
// reads the `ban_source_links` data the page already fetches. The /contexts hub
// pages run one bounded, ISR-cached query each. The prose lives in code.
//
// Matching is OR over the strategies in `match`:
//   - sourceUrlIncludes: case-insensitive substring of a cited ban source_url
//     (the same signal the /sources page tallies by). Primary path.
//   - bookSlugs: an explicit allowlist, for events with no distinct source URL
//     (e.g. the Loi Gayssot books, tagged editorially).

export type BanContext = {
  /** URL segment: /contexts/<slug>. */
  slug: string
  /** Display name of the event/law. */
  title: string
  /** Short kicker shown in the callout, e.g. "German-occupied France · 1940". */
  badge: string
  /**
   * One or two sentences for the on-book callout. Must be accurate about what
   * inclusion means: for Nazi lists the book is a *victim* of censorship;
   * for the Gayssot statute the book was banned for its own content. Never
   * exonerate or endorse — just state the event.
   */
  short: string
  /** When true, /contexts/<slug> renders a full long-form hub page. */
  hasHub: boolean
  /**
   * ISO-3166 alpha-2 of the jurisdiction this event belongs to. When set
   * (alongside `countryCard`), the country page surfaces a link to the hub.
   */
  country?: string
  /** Card copy for the link shown on the matching country page. */
  countryCard?: { title: string; blurb: string }
  match: {
    sourceUrlIncludes?: string[]
    bookSlugs?: string[]
  }
}

export const BAN_CONTEXTS: BanContext[] = [
  {
    slug: 'liste-otto',
    title: 'Liste Otto',
    badge: 'German-occupied France · 1940',
    short:
      'This title appears on the Liste Otto — the list of books the German occupation authorities, with the agreement of French publishers, ordered withdrawn from sale in occupied France from September 1940. Its presence here marks the book as a target of Nazi censorship.',
    hasHub: true,
    country: 'FR',
    countryCard: {
      title: 'The Liste Otto — books banned in occupied France →',
      blurb:
        'The Nazi occupation’s list of books withdrawn from sale in France from 1940, with the agreement of French publishers — the works of Jewish, anti-Nazi and émigré authors.',
    },
    match: { sourceUrlIncludes: ['fr.wikisource.org/wiki/ouvrages_litt'] },
  },
  {
    slug: 'berlin-1938-verbannte-buecher',
    title: 'Nazi list of banned books (1938)',
    badge: 'Nazi Germany · 1938',
    short:
      'This title was on the Nazi “Liste des schädlichen und unerwünschten Schrifttums” — the official register of “harmful and undesirable writing” as it stood on 31 December 1938. Its presence here marks the book as a target of Nazi censorship.',
    hasHub: true,
    country: 'DE',
    countryCard: {
      title: 'The 1938 Nazi list of banned books →',
      blurb:
        'The Nazi regime’s register of “harmful and undesirable” writing as it stood at the end of 1938 — more than 4,500 condemned titles, often an author’s entire output.',
    },
    match: { sourceUrlIncludes: ['berlin.de/verbannte-buecher'] },
  },
  {
    slug: 'russia-federal-extremist-list',
    title: 'Russia’s Federal List of Extremist Materials',
    badge: 'Russia · ongoing',
    short:
      'This title is on Russia’s Federal List of Extremist Materials, maintained by the Ministry of Justice: works that Russian courts have declared “extremist” and that are illegal to distribute in Russia.',
    hasHub: true,
    country: 'RU',
    countryCard: {
      title: 'Russia’s Federal List of Extremist Materials →',
      blurb:
        'The state register of works Russian courts have ruled “extremist,” maintained by the Ministry of Justice since 2007 — illegal to distribute, or to produce or store for distribution.',
    },
    match: {
      sourceUrlIncludes: ['minjust.gov.ru', 'federal_list_of_extremist_materials'],
    },
  },
  {
    slug: 'loi-gayssot',
    title: 'The Loi Gayssot',
    badge: 'France · 1990 law',
    short:
      'This book was banned in France by ministerial order under Article 14 of the 1881 press law, which then let the Interior Minister ban foreign publications (repealed in 2004), not under the Loi Gayssot. The Loi Gayssot of 1990 is France’s wider law on Holocaust denial: it makes it a criminal offence to dispute the Nazi crimes against humanity established at Nuremberg.',
    hasHub: true,
    country: 'FR',
    countryCard: {
      title: 'The Loi Gayssot — France’s Holocaust-denial law →',
      blurb:
        'France’s 1990 Holocaust-denial statute, the denial works here that were banned by ministerial order, and why documenting that is not endorsement.',
    },
    match: {
      bookSlugs: [
        'lholocauste-au-scanner',
        'rapport-dexpertise-sur-la-formation-et-le-controle-de-la-presence-de-composes-cyanures-dans-les-chambres-a-gaz-dauschwitz',
        'le-massacre-doradour',
        'les-camps-de-concentration-allemands-1941-1945-mythes-propages-realites-occultees',
      ],
    },
  },
  {
    slug: 'malaysia-banned-publications',
    title: 'Malaysia’s banned-publications register',
    badge: 'Malaysia · ongoing',
    short:
      'This title is in the Malaysian Home Ministry’s register of prohibition orders. Since 1984 such orders are made under the Printing Presses and Publications Act, which lets the Minister of Home Affairs prohibit publications judged prejudicial to public order, morality or security, among other grounds; older entries in the register predate that Act.',
    hasHub: true,
    country: 'MY',
    countryCard: {
      title: 'Malaysia’s banned-publications register →',
      blurb:
        'Titles in the Home Ministry’s register of prohibited publications, from gazette orders of the 1950s to bans under the Printing Presses and Publications Act 1984 — religious works, political writing and literature.',
    },
    match: { sourceUrlIncludes: ['epq.kdn.gov.my'] },
  },
  {
    slug: 'argentina-dictatorship-censorship',
    title: 'Argentina’s military dictatorship (1976–1983)',
    badge: 'Argentina · 1976–1983',
    short:
      'This book was banned in Argentina under the 1976–1983 military dictatorship (the “Proceso”), which censored by decree — and in some cases burned by the ton — books it branded “subversive.”',
    hasHub: true,
    country: 'AR',
    countryCard: {
      title: 'Censorship under the military dictatorship (1976–1983) →',
      blurb:
        'Books banned by decree, and in 1980 burned by the ton, during Argentina’s last dictatorship — which treated literature it disliked as “subversive.”',
    },
    match: { sourceUrlIncludes: ['memoriaabierta', 'apm.gov.ar'] },
  },
  {
    slug: 'index-librorum-prohibitorum',
    title: 'The Index Librorum Prohibitorum',
    badge: 'Catholic Church · 1559–1966',
    short:
      'This work was placed on the Index Librorum Prohibitorum, the Catholic Church’s list of forbidden books. Catholics were barred from reading listed works without permission. Some works were later taken off the list; the Index as a whole lost the force of Church law in 1966.',
    hasHub: true,
    country: 'VA',
    countryCard: {
      title: 'The Index Librorum Prohibitorum →',
      blurb:
        'The Catholic Church’s list of forbidden books (1559–1966), from Galileo in the 17th century to Sartre in the 20th. Its final edition listed some 4,000 works.',
    },
    match: { sourceUrlIncludes: ['index_librorum_prohibitorum', 'index-librorum-prohibitorum-catholic', 'index-librorum-prohibitorum-1938'] },
  },
  {
    slug: 'portugal-estado-novo',
    title: 'Portugal’s Estado Novo censorship (1933–1974)',
    badge: 'Portugal · 1933–1974',
    short:
      'This title was banned in Portugal under the Estado Novo, the authoritarian regime of António de Oliveira Salazar and Marcelo Caetano. The regime censored publications and seized and banned books; this title appears in the inventory of works it suppressed.',
    hasHub: true,
    country: 'PT',
    countryCard: {
      title: 'Censorship under the Estado Novo (1933–1974) →',
      blurb:
        'Books suppressed by Portugal’s authoritarian Estado Novo, which censored, seized and banned publications from 1933 until the Carnation Revolution of 1974.',
    },
    match: { sourceUrlIncludes: ['bibliblogue.wordpress.com', '200412livrosproibidos33_74'] },
  },
  {
    slug: 'irish-censorship-board',
    title: 'The Irish Censorship of Publications Board',
    badge: 'Ireland · 1930–2016',
    short:
      'This title was banned by Ireland’s Censorship of Publications Board, the statutory body that prohibited more than 12,000 books and periodicals as “indecent or obscene” between 1930 and 2016. Under the 1967 Act, a ban on a book as indecent or obscene lapses after twelve years unless the Board bans it again.',
    hasHub: true,
    country: 'IE',
    countryCard: {
      title: 'The Irish Censorship of Publications Board →',
      blurb:
        'The statutory board that banned more than 12,000 books and magazines in Ireland between 1930 and 2016 — sweeping up many major Irish writers before most of the bans quietly lapsed.',
    },
    match: {
      sourceUrlIncludes: [
        'sites.nd.edu/irish-hesburgh',
        'censorship_of_publications_act_1929',
        'book_censorship_in_the_republic_of_ireland',
      ],
    },
  },
  {
    // Sources (read 2026-11-07): Texas Legislature Online bill history + enrolled
    // analysis for SB 12 / SB 13 (89R); txftrp.org/one_year_of_sb_12_and_sb_13.
    // Deliberately no causal claim per book: TXFTRP itself reports most removals
    // came from internal reviews, and some 2025 rows may predate Sept 1, 2025.
    slug: 'texas-sb13-2025-26',
    title: 'Texas school library removals under SB 12 and SB 13 (2025–26)',
    badge: 'Texas · 2025–26 school year',
    short:
      'This title appears in the Texas Freedom to Read Project’s record of school library removals and restrictions in the 2025–26 school year, compiled from public information requests to Texas districts. That school year began under Senate Bills 12 and 13, in effect from September 1, 2025; SB 13 gives school boards approval over new library purchases and bars student access to a challenged book until the challenge is decided. The group reports that most removals followed internal reviews by administrators rather than formal challenges.',
    hasHub: false,
    match: { sourceUrlIncludes: ['txftrp.org/one_year_of_sb_12_and_sb_13'] },
  },
  {
    // Sources (read 2026-11-09): § 1006.28(2)(a)2 and (2)(e), Florida Statutes
    // (leg.state.fl.us); the FDOE 2025–26 report itself; WLRN 2025-09-19 on
    // Penguin Random House v. Gibson (M.D. Fla., Aug 13, 2025; appealed Sept 11).
    slug: 'florida-hb1069-2025-26',
    title: 'Florida school removals reported under HB 1069 (2025–26)',
    badge: 'Florida · 2025–26 school year',
    short:
      'This title is on the Florida Department of Education’s list of materials that school districts removed or discontinued in the 2025–26 school year after an objection by a parent or county resident. Under § 1006.28 of Florida law, as amended by HB 1069 in 2023, such objections can argue that a book depicts or describes sexual conduct or is inappropriate for the grade level; districts must report every removal, and the department publishes the statewide list. In August 2025 a federal judge ruled parts of HB 1069 unconstitutional; the state has appealed.',
    hasHub: false,
    match: { sourceUrlIncludes: ['fldoe.org/file/5574/2526-sdrps'] },
  },
  {
    // Source: Kai Ekholm, "Kielletyt kirjat 1944–1946" (University of Jyväskylä), Liite 5.
    slug: 'finland-library-withdrawals-1944-46',
    title: 'Finnish public-library withdrawals (1944–46)',
    badge: 'Finland · 1944–46',
    short:
      'This title was among the books withdrawn from Finnish public libraries in 1944–46, after the armistice with the Soviet Union, on the orders of the Allied Control Commission and at the initiative of the Ministry of Justice. Its presence records the withdrawal, not a judgement of the book.',
    hasHub: false,
    match: { sourceUrlIncludes: ['jyx.jyu.fi/handle/123456789/107681'] },
  },
  {
    // Source: "Beslaglagte bøker", annex to Nasjonal samling Propaganda Message no. 8 (1944), National Library of Norway.
    slug: 'norway-beslaglagte-boker-1944',
    title: 'Confiscated books under the German occupation of Norway (1944)',
    badge: 'Occupied Norway · 1944',
    short:
      'This title was on “Beslaglagte bøker”, a 1944 list issued by Nasjonal samling, the collaborationist party under the German occupation of Norway, ordering copies removed from public book collections and bookshops. Its presence marks the book as a target of occupation-era censorship.',
    hasHub: false,
    match: { sourceUrlIncludes: ['urn.nb.no/urn:nbn:no-nb_digibok_2021032348574'] },
  },
  {
    // Source: Ōtsuka Nanae, 参考書誌研究 77 (2016), National Diet Library — transcription of the Imperial Library's ban register.
    slug: 'japan-home-ministry-bans-1923-45',
    title: 'Japanese Home Ministry publication bans (1923–1945)',
    badge: 'Imperial Japan · 1923–45',
    short:
      'This title was banned by Japan’s Home Ministry under the Publishing Law and recorded in the Imperial Library’s register, either as a threat to public order (political) or to public morals (sexual content). The ban date is the one given in that register.',
    hasHub: false,
    match: { sourceUrlIncludes: ['dl.ndl.go.jp/pid/10205753'] },
  },
  {
    // Source: PEN Belarus, bannedbooks.penbelarus.org — transcription of the two official Belarusian lists.
    slug: 'belarus-official-lists',
    title: 'Belarus’s official lists of banned publications',
    badge: 'Belarus · ongoing',
    short:
      'This title is on one of Belarus’s official lists: the Republican List of Extremist Materials (court-ordered) or the list of publications harmful to national interests (Ministry of Information). Distributing it in Belarus is illegal.',
    hasHub: false,
    match: {
      sourceUrlIncludes: [
        'bannedbooks.penbelarus.org/en/harmful_list',
        'bannedbooks.penbelarus.org/en/extremist_list',
        'bannedbooks.penbelarus.org/en/breath-of-freedom',
      ],
    },
  },
  {
    slug: 'mein-kampf',
    title: 'Mein Kampf: how countries have handled Hitler’s book',
    badge: 'Many countries · 1934 to today',
    short:
      'Few books have been handled so differently from country to country: banned outright, blocked through copyright, prosecuted, allowed with annotation, or left on sale. Read how governments and courts have weighed spreading knowledge against spreading propaganda.',
    hasHub: true,
    match: { bookSlugs: ['mein-kampf'] },
  },
]

export function getBanContext(slug: string): BanContext | undefined {
  return BAN_CONTEXTS.find((c) => c.slug === slug)
}

/**
 * Hub contexts to surface on a country page, by ISO alpha-2 code (any case).
 * Only entries with a `countryCard` and a hub are returned.
 */
export function contextsForCountry(code: string): BanContext[] {
  const cc = code.toUpperCase()
  return BAN_CONTEXTS.filter(
    (c) => c.hasHub && c.countryCard && c.country?.toUpperCase() === cc,
  )
}

// Minimal shape the matcher needs from a book — a subset of the book page's
// already-fetched data, so the callout costs no extra query.
type MatchableBook = {
  slug: string
  bans: { ban_source_links: { ban_sources: { source_url: string } | null }[] }[]
}

/** Returns every context a book belongs to (usually zero or one). */
export function contextsForBook(book: MatchableBook): BanContext[] {
  const urls = book.bans
    .flatMap((b) => b.ban_source_links.map((l) => l.ban_sources?.source_url ?? ''))
    .filter(Boolean)
    .map((u) => u.toLowerCase())

  return BAN_CONTEXTS.filter((ctx) => {
    if (ctx.match.bookSlugs?.includes(book.slug)) return true
    if (ctx.match.sourceUrlIncludes?.some((sub) => urls.some((u) => u.includes(sub)))) {
      return true
    }
    return false
  })
}

/**
 * The bans a context was matched on — those citing one of its source URLs.
 * Empty for an editorial `bookSlugs` match, which is tied to the book, not to
 * a ban row. Lets the page say which of a book's bans the context covers.
 */
export function bansForContext<B extends MatchableBook['bans'][number]>(ctx: BanContext, bans: B[]): B[] {
  const subs = ctx.match.sourceUrlIncludes
  if (!subs || subs.length === 0) return []
  return bans.filter((b) =>
    b.ban_source_links.some((l) => {
      const url = l.ban_sources?.source_url?.toLowerCase()
      return !!url && subs.some((sub) => url.includes(sub))
    }),
  )
}
