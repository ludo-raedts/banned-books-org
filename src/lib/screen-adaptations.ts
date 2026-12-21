// Screen-adaptation registry.
//
// One hand-researched entry per book in the essay
// /essays/banned-books-made-into-movies: the screen versions of the twenty
// most widely banned books, and whether the FILM was censored too.
//
// Single source of truth for three consumers, so they can never drift apart:
//   1. the essay page (HTML)            src/app/essays/banned-books-made-into-movies/page.tsx
//   2. its markdown twin                src/lib/markdown-pages/banned-books-made-into-movies.ts
//   3. the "On screen" link on a book   src/app/books/[slug]/page.tsx  (anchor = book slug)
//
// Scope: the catalogue documents BOOKS only (see /scope). Film bans are
// editorial context here and are deliberately NOT rows in the bans table.
//
// Sourcing bar (2026-12-20): every film-censorship claim and every quote below
// was read in the source listed under `sources`. Claims that circulate widely
// but did not survive checking are named as such in the text instead of being
// silently dropped. Quotes are verbatim; a translated quote is marked with
// `translatedFrom` and the translation is ours.
//
// Inline markup in `paragraphs` and the essay's framing text is a tiny subset
// of markdown, rendered by renderInline() on the page and passed through
// as-is to the .md twin:  *italic*  and  [link text](/path-or-url).
//
// Privacy: videos render through <YouTubeEmbed> (facade + youtube-nocookie),
// so nothing loads from YouTube until the reader clicks play.

export const SCREEN_ESSAY_HREF = '/essays/banned-books-made-into-movies'

/** The ranking snapshot the top 20 was taken from (v_top_banned_books). */
export const SCREEN_RANKING_DATE = '2026-12-20'

export type ScreenVerdict = 'film-banned' | 'contested' | 'never-filmed'

export type ScreenWork = {
  title: string
  year: number
  /** Director, or creator for a series. */
  by: string
  kind: 'film' | 'tv-film' | 'tv-play' | 'series'
}

export type ScreenQuote = {
  text: string
  speaker: string
  /** Who the speaker is in relation to the work, e.g. "director". */
  role: string
  /** Where and when it was said or published. */
  source: string
  url?: string
  /** Set when `text` is our translation, e.g. "Italian". */
  translatedFrom?: string
}

export type ScreenVideo = {
  videoId: string
  /** Accessible/player title. */
  title: string
  /** Channel credit shown under the player. */
  credit: string
}

export type ScreenSource = { label: string; url: string }

export type ScreenEntry = {
  /** Book slug. Also the anchor id on the essay page. */
  slug: string
  /** Rank in the catalogue on SCREEN_RANKING_DATE (by distinct countries). */
  rank: number
  title: string
  author: string
  /** Countries with a documented ban of the BOOK on SCREEN_RANKING_DATE. */
  countries: number
  verdict: ScreenVerdict
  /** One-line answer to "was the film banned?", shown as the entry's label. */
  verdictLine: string
  works: ScreenWork[]
  paragraphs: string[]
  video?: ScreenVideo
  quotes: ScreenQuote[]
  sources: ScreenSource[]
  /** Link text for the "On screen" line on the book page. Unique per book. */
  bookPageLinkText: string
}

export const SCREEN_GROUPS: {
  verdict: ScreenVerdict
  id: string
  heading: string
  /** Short label for the at-a-glance table. */
  label: string
  intro: string[]
}[] = [
  {
    verdict: 'film-banned',
    id: 'banned-twice',
    heading: 'Banned twice: the book, then the film',
    label: 'Film banned',
    intro: [
      'Ten of the twenty were banned in both forms. In each case below a censor, a prosecutor, a regulator or a head of government stopped the screen version itself, somewhere, and not only the book it came from. They are in the order of the ranking.',
    ],
  },
  {
    verdict: 'contested',
    id: 'filmed-not-banned',
    heading: 'Filmed, fought over, never banned',
    label: 'Filmed, not banned',
    intro: [
      'For these four I found no country that banned the screen version. That does not mean nobody tried, or that nothing was changed on the way to the screen. It also does not mean the films were shown everywhere. A state that bans a novel rarely gets as far as refusing the film: it is simply never imported, and nothing is written down.',
    ],
  },
  {
    verdict: 'never-filmed',
    id: 'never-filmed',
    heading: 'Never filmed',
    label: 'Never filmed',
    intro: [
      'Six of the twenty have no screen adaptation that I could find, including the two most widely banned books in the catalogue. Three of them still have a film story worth telling.',
    ],
  },
]

/** Framing text before the at-a-glance table. A block is a heading or a paragraph. */
export const SCREEN_INTRO: ({ heading: string } | { text: string })[] = [
  { heading: 'Twenty books, three questions' },
  { text: 'A book ban and a film ban are different instruments. A book is stopped by customs officers, courts and school boards, one country or one county at a time. A film, in most countries and for most of the twentieth century, needed a censor’s certificate before anyone could see it at all, so one refusal could keep it off every screen in a country. I wanted to know what happens when the same story meets both.' },
  { text: 'So I took the twenty most widely banned books in this catalogue, ranked by the number of countries with a documented ban, and asked three questions of each. Was it filmed? Was the film banned too? And what did the people who wrote it, directed it or starred in it say? The list is the ranking as it stood on 20 December 2026; the [live top 100](/top-100-banned-books) moves as records are added.' },
  { text: 'The short answer: fourteen of the twenty reached the screen, and ten of those fourteen were banned, refused or ordered removed somewhere. Six have never been filmed at all, including the two at the top of the list.' },
  { text: 'One note on method. This catalogue documents books, not films. The film bans below are not in the database and are not counted in any figure on this site. They are here as context, each with its sources behind a fold. Where a famous film ban turned out to be a myth, I say so. The videos are click-to-play: until you press play, only a still image is fetched from YouTube.' },
]

export const SCREEN_OUTRO_HEADING = 'What the pattern says'

export const SCREEN_OUTRO: string[] = [
  'Put the twenty side by side and a few things show up that no single case does.',
  'The film censor was slower to let go than the book censor. *The Story of O* waited until 2000 for a British certificate. *Ulysses* waited until 2000 in Ireland, a country that never banned the novel. *Tropic of Cancer* is still marked unsuitable in the British censor’s records. The usual explanation is the audience: a book is read by one person at a time, and a film is shown to a crowd.',
  'Most of the film bans here were about sex. Eight of the ten banned films come from books that were themselves banned as obscene or for what they say about desire, from *Fanny Hill* to *Heartstopper*. The exceptions are *All Quiet on the Western Front*, banned for what it said about war, and *The Da Vinci Code*, banned for what it said about Christ. The three political novels on the list, *Nineteen Eighty-Four*, *Animal Farm* and *Brave New World*, have no documented film ban at all.',
  'That last point needs the caveat this site attaches to everything: no record is not no censorship. The countries that banned Orwell probably never had to refuse his films a certificate, because the films were never going to be imported. A film ban leaves paper only where there is a licensing system, a court to appeal to and a press to report it, which is why Britain, Ireland, India and Weimar Germany are all over this page and the Soviet Union is not.',
  'It is also why so many of these bans ended in a judgment you can still read. New York’s ban on *Lady Chatterley* produced a Supreme Court opinion. Andhra Pradesh’s ban on *The Da Vinci Code* produced forty-eight pages from a High Court judge. The Italian seizures of the *Decameron* were undone one by one by a court in Trento. A banned book often just disappears from the shelf. A banned film, with a distributor’s money behind it, goes to court.',
  'And then there is the censorship that never needed a ban: a script rewritten for the censor before shooting (*Lolita*), a finished film no studio would release (*Lolita* again), an ending changed by the people paying for it (*Animal Farm*), an album quietly left out of a children’s series (*Tintin in the Congo*). None of these would appear in a database of banned films. All of them changed what people could see.',
  'The strangest case is the first one. The most banned book in this catalogue has never been filmed, and the only time a censor stepped in on its behalf, its author asked him to step back.',
]

export const SCREEN_ENTRIES: ScreenEntry[] = [
  // ── Banned twice ──────────────────────────────────────────────────────────
  {
    slug: 'lady-chatterleys-lover',
    rank: 5,
    title: 'Lady Chatterley’s Lover',
    author: 'D.H. Lawrence',
    countries: 15,
    verdict: 'film-banned',
    verdictLine: 'Refused a licence in New York; the US Supreme Court overturned the ban in 1959',
    works: [
      { title: 'L’Amant de lady Chatterley', year: 1955, by: 'Marc Allégret', kind: 'film' },
      { title: 'Lady Chatterley’s Lover', year: 2022, by: 'Laure de Clermont-Tonnerre', kind: 'film' },
    ],
    paragraphs: [
      'The first screen version to reach America was French: Marc Allégret’s *L’Amant de lady Chatterley* (1955), with Danielle Darrieux. Every film then needed a state licence to be shown in New York, and the distributor, Kingsley International Pictures, applied for one. The state’s Motion Picture Division found three scenes “immoral” and refused a licence unless they were cut. On appeal the state’s Board of Regents went further. The whole theme was immoral, it ruled, because the film presented adultery “as a desirable, acceptable and proper pattern of behavior”.',
      'That sentence lost New York the case. On 29 June 1959 the US Supreme Court ruled for the film in *Kingsley International Pictures Corp. v. Regents*. New York had not banned what the film showed. It had banned an idea, and that, Justice Potter Stewart wrote, is what the First Amendment exists to protect. Justice Felix Frankfurter, who had watched the film, added that he was “more than surprised” that anyone had banned it.',
      'There have been at least five screen versions since. The most recent, for Netflix in 2022, was directed by Laure de Clermont-Tonnerre, who read the old ban as being about one thing.',
    ],
    video: {
      videoId: 'ZOkXE3B0pDA',
      title: 'Lady Chatterley’s Lover (2022): official trailer',
      credit: 'Netflix · official trailer for the 2022 film',
    },
    quotes: [
      {
        text: 'It protects advocacy of the opinion that adultery may sometimes be proper, no less than advocacy of socialism or the single tax.',
        speaker: 'Justice Potter Stewart',
        role: 'opinion of the Court',
        source: 'Kingsley International Pictures Corp. v. Regents, 360 U.S. 684 (1959)',
        url: 'https://www.law.cornell.edu/supremecourt/text/360/684',
      },
      {
        text: 'People were definitely not ready to see a woman being free sexually and free in general.',
        speaker: 'Laure de Clermont-Tonnerre',
        role: 'director of the 2022 film',
        source: 'W Magazine, 30 November 2022',
        url: 'https://www.wmagazine.com/culture/lady-chatterlys-lover-netflix-director-laure-de-clermont-tonnerre-interview',
      },
    ],
    sources: [
      { label: 'Kingsley International Pictures Corp. v. Regents, 360 U.S. 684 (1959), full opinion', url: 'https://www.law.cornell.edu/supremecourt/text/360/684' },
      { label: 'First Amendment Encyclopedia (MTSU) on the case', url: 'https://firstamendment.mtsu.edu/article/kingsley-international-pictures-v-board-of-regents/' },
      { label: 'W Magazine interview with Laure de Clermont-Tonnerre', url: 'https://www.wmagazine.com/culture/lady-chatterlys-lover-netflix-director-laure-de-clermont-tonnerre-interview' },
    ],
    bookPageLinkText: 'Lady Chatterley’s Lover on screen: the film ban the US Supreme Court struck down',
  },
  {
    slug: 'the-da-vinci-code',
    rank: 7,
    title: 'The Da Vinci Code',
    author: 'Dan Brown',
    countries: 10,
    verdict: 'film-banned',
    verdictLine: 'Banned in Pakistan, Egypt, Jordan, Sri Lanka, Samoa and seven Indian states; pulled from cinemas in China',
    works: [{ title: 'The Da Vinci Code', year: 2006, by: 'Ron Howard', kind: 'film' }],
    paragraphs: [
      'Ron Howard’s film opened the Cannes festival on 17 May 2006 and went on release around the world two days later. Within a month it had been banned in Pakistan, as blasphemous; in Egypt, where the culture minister told parliament the book would be confiscated as well; in Jordan; in Sri Lanka, by order of the president after a letter from the Catholic bishops; and in Samoa, where the censor’s ban covered cinemas and local television.',
      'India’s national censor passed the film with an adult certificate and a disclaimer. Seven states banned it anyway, by the BBC’s count, among them Punjab, Andhra Pradesh and the three mostly Christian states of the north-east, Nagaland, Meghalaya and Mizoram. Tamil Nadu suspended screenings for two months. Two of those decisions were thrown out in court within weeks. The Andhra Pradesh High Court noted that the officials who banned the film had not seen it.',
      'China did something different. It let the film run for three weeks, then the two state distributors ordered every cinema to stop showing it from 9 June. The stated reason was a month reserved for local films. An industry executive told the Associated Press it was the first foreign film to be withdrawn in China after being approved.',
      'Two things stand out. In Pakistan, Egypt, Jordan and Sri Lanka the request came from a Christian minority and was granted by a government of another faith. And some of the bans that circulate online do not survive checking. Iran’s ban of July 2006 was on reprinting the Persian translation of the book; the film was never released there. The prime minister of the Solomon Islands said he would seek a ban, and I found no record that one followed.',
    ],
    video: {
      videoId: '5sU9MT8829k',
      title: 'The Da Vinci Code (2006): official trailer',
      credit: 'Sony Pictures Entertainment · official trailer',
    },
    quotes: [
      {
        text: 'It’s not theology, and I don’t think it should be misunderstood as such.',
        speaker: 'Ron Howard',
        role: 'director',
        source: 'press conference at the Cannes festival, May 2006',
        url: 'https://editorial.rottentomatoes.com/article/cannes-da-vinci-code-director-and-cast-speak/',
      },
      {
        text: 'The Constitution does not confer or tolerate such individualised hyper-sensitive private censor intrusion into and regulation of guaranteed freedom of others.',
        speaker: 'Justice Goda Raghu Ram',
        role: 'Andhra Pradesh High Court, quashing the state’s ban',
        source: 'as reported in The Hindu, 22 June 2006',
        url: 'https://web.archive.org/web/20190907112041/https://www.thehindu.com/todays-paper/high-court-quashes-ap-ban-on-film/article3122850.ece',
      },
    ],
    sources: [
      { label: 'BBC News, 4 June 2006: Pakistan bans the film; Andhra Pradesh the seventh Indian state', url: 'http://news.bbc.co.uk/2/hi/south_asia/5045672.stm' },
      { label: 'Reuters via Ynet: Egypt’s culture minister announces the ban in parliament', url: 'https://www.ynetnews.com/articles/1,7340,L-3262603,00.html' },
      { label: 'Hindustan Times, 25 May 2006: Sri Lanka’s president orders a ban', url: 'https://www.hindustantimes.com/india/sri-lanka-bans-the-da-vinci-code/story-QduRmBmWmTbbv4oBzBj0ZN.html' },
      { label: 'Screen Daily, 8 June 2006: China pulls the film', url: 'https://www.screendaily.com/china-pulls-da-vinci-code-to-protect-local-films/4027597.article' },
      { label: 'CBS News / AP, 8 June 2006: first approved foreign film withdrawn in China', url: 'https://www.cbsnews.com/news/china-pulls-da-vinci-code-movie' },
      { label: 'BBC News, 18 May 2006: India’s censor clears the film', url: 'http://news.bbc.co.uk/2/hi/south_asia/4995122.stm' },
      { label: 'Oneindia / UNI, 4 June 2006: Nagaland, Meghalaya and Mizoram ban the film', url: 'https://www.oneindia.com/2006/06/04/ne-tightens-noose-around-the-da-vinci-code-1149489812.html' },
      { label: 'The Hindu, 22 June 2006: High Court quashes the Andhra Pradesh ban', url: 'https://web.archive.org/web/20190907112041/https://www.thehindu.com/todays-paper/high-court-quashes-ap-ban-on-film/article3122850.ece' },
      { label: 'Pacific Islands Report, May 2006: Samoa’s censor bans the film; Solomon Islands PM to seek a ban', url: 'https://web.archive.org/web/20090510084256/http://archives.pireport.org/archive/2006/may/05-24-11.htm' },
      { label: 'Middle East Times, 31 May 2006: Egypt’s censors hold the film back; Jordan has banned it', url: 'https://web.archive.org/web/20140413131828/http://www.mafhoum.com/press9/280C36.htm' },
      { label: 'Oneindia / UNI, 7 July 2006: Madras High Court quashes the Tamil Nadu suspension', url: 'https://www.oneindia.com/2006/07/07/hc-permits-screening-of-da-vinci-code-1152284745.html' },
      { label: 'RTÉ / Reuters, 26 July 2006: Iran bans the book, not the film', url: 'https://www.rte.ie/entertainment/2006/0726/407464-davincicode/' },
    ],
    bookPageLinkText: 'The Da Vinci Code on screen: where the 2006 film was banned, and where it was not',
  },
  {
    slug: 'tropic-of-cancer',
    rank: 8,
    title: 'Tropic of Cancer',
    author: 'Henry Miller',
    countries: 10,
    verdict: 'film-banned',
    verdictLine: 'Refused a certificate in Britain in 1970; no later classification on record',
    works: [{ title: 'Tropic of Cancer', year: 1970, by: 'Joseph Strick', kind: 'film' }],
    paragraphs: [
      'Joseph Strick filmed Miller’s novel in Paris three years after his *Ulysses* (see [below](#ulysses)), with Rip Torn as Miller and Ellen Burstyn as Mona. The narration, Miller noted, was taken word for word from the book, which was the point and the problem.',
      'In Britain the film was submitted to the censor by Paramount and marked “unsuitable for classification” on 29 May 1970. The board’s public database shows no later entry for the film. On the record, it has never been passed. In the United States it was released with an X rating, and it was re-rated NC-17 in 1992.',
      'Miller, whose novel had been contraband in the English-speaking world for most of his life, thought audiences might find the film mild.',
    ],
    quotes: [
      {
        text: '[It’s] possible that a public that has been feeding on raw meat will find [the movie] Tropic Of Cancer tame, even innocent, like the author himself.',
        speaker: 'Henry Miller',
        role: 'author',
        source: '“Tropic of Cancer Revisited”, Playboy, June 1970, as quoted (with its bracketed edits) by the Miller research blog Cosmodemonic Telegraph Company',
        url: 'https://cosmotc.blogspot.com/2008/05/filming-tropic-of-cancer.html',
      },
    ],
    sources: [
      { label: 'BBFC record: Tropic of Cancer (1970), unsuitable for classification, 29 May 1970', url: 'https://www.bbfc.co.uk/release/tropic-of-cancer-q29sbgvjdglvbjpwwc0yodmxnzk' },
      { label: 'Cosmodemonic Telegraph Company: “Filming Tropic of Cancer” (ratings history, Miller’s 1970 Playboy piece)', url: 'https://cosmotc.blogspot.com/2008/05/filming-tropic-of-cancer.html' },
    ],
    bookPageLinkText: 'Tropic of Cancer on screen: the 1970 film Britain’s censor never passed',
  },
  {
    slug: 'all-quiet-on-the-western-front',
    rank: 11,
    title: 'All Quiet on the Western Front',
    author: 'Erich Maria Remarque',
    countries: 7,
    verdict: 'film-banned',
    verdictLine: 'Banned in Germany in 1930, before the book; also in Austria, Italy and New Zealand',
    works: [
      { title: 'All Quiet on the Western Front', year: 1930, by: 'Lewis Milestone', kind: 'film' },
      { title: 'All Quiet on the Western Front', year: 1979, by: 'Delbert Mann', kind: 'tv-film' },
      { title: 'Im Westen nichts Neues', year: 2022, by: 'Edward Berger', kind: 'film' },
    ],
    paragraphs: [
      'This is the one case in the twenty where the film was banned before the book. Lewis Milestone’s adaptation won the Academy Award for best picture in 1930. When it reached Berlin that December, Joseph Goebbels, then the Nazi party’s leader in the city, turned the screening of 5 December into a riot. SA men threw stink bombs, released white mice in the cinema and harassed the audience. “The film will fall tomorrow,” he wrote in his diary.',
      'It did. On 11 December 1930 Germany’s supreme film censorship board banned it, under the Weimar Republic, more than two years before Hitler took power. A cut version was allowed back in September 1931. In 1933 the new regime banned the film outright, and banned and burned the novel.',
      'Austria banned the film on 10 January 1931, after riots in Vienna. Mussolini’s Italy banned it. New Zealand had been first of all, in June 1930, when the chief censor ruled that it was not entertainment; it was released there after cuts and an appeal.',
      'Two bans that are often repeated turn out to be wrong, according to Andrew Kelly’s history of the film. France did not keep it out until 1963: it played there, with cuts, until war broke out in 1939. And Poland and Australia cut the film without banning it. The first German-language version, directed by Edward Berger, did not come until 2022.',
    ],
    video: {
      videoId: 'grapXipP3fM',
      title: 'All Quiet on the Western Front (1930): trailer',
      credit: 'Rotten Tomatoes Classic Trailers · trailer for the 1930 film',
    },
    quotes: [
      {
        text: 'Some of them came to me and told me that it was a terrible picture and that no one should see … [it] because it was all false. And I felt very bad about it.',
        speaker: 'Lew Ayres',
        role: 'lead actor in the 1930 film, on the German crew of the liner Bremen in the mid-1930s',
        source: 'quoted in Andrew Kelly, Filming All Quiet on the Western Front (I.B. Tauris, 1998), p. 127',
      },
      {
        text: 'I was born in 1970, but I remember so well, from my childhood, feeling ashamed of being German.',
        speaker: 'Edward Berger',
        role: 'director of the 2022 film',
        source: 'Screen International',
        url: 'https://www.screendaily.com/features/all-quiet-on-the-western-front-director-talks-extreme-shoot-german-shame/5177200.article',
      },
    ],
    sources: [
      { label: 'US Holocaust Memorial Museum: Erich Maria Remarque, in depth', url: 'https://encyclopedia.ushmm.org/content/en/article/erich-maria-remarque-in-depth' },
      { label: 'Deutsches Historisches Museum (Zeughauskino) on the December 1930 disruptions', url: 'https://www.dhm.de/zeughauskino/vorfuehrung/all-quiet-on-the-western-front-im-westen-nichts-neues-4779/' },
      { label: 'taz: the ban of 11 December 1930 and Goebbels’s diary entry', url: 'https://taz.de/!353533' },
      { label: 'Bundeszentrale für politische Bildung: banned outright in 1933', url: 'https://www.bpb.de/themen/medien-journalismus/krieg-in-den-medien/130625/einer-der-ersten-synchronisierten-antikriegsspielfilme/' },
      { label: 'Jerold Simmons, “Film and International Politics: The Banning of All Quiet on the Western Front in Germany and Austria, 1930–1931”, The Historian 52 (1989)', url: 'https://psi329.cankaya.edu.tr/uploads/files/Simmons%2C%20Banning%20of%20All%20Quiet%20on%20the%20Western%20Front%20%281989%29.pdf' },
      { label: 'Harry Ransom Center: bans in Italy and elsewhere; France censored a scene', url: 'https://sites.utexas.edu/ransomcentermagazine/2014/05/14/all-quiet/' },
    ],
    bookPageLinkText: 'All Quiet on the Western Front on screen: the film Germany banned before the book',
  },
  {
    slug: 'the-decameron',
    rank: 13,
    title: 'The Decameron',
    author: 'Giovanni Boccaccio',
    countries: 7,
    verdict: 'film-banned',
    verdictLine: 'Seized by prosecutors in several Italian regions in 1971; every complaint dismissed',
    works: [
      { title: 'Il Decameron', year: 1971, by: 'Pier Paolo Pasolini', kind: 'film' },
    ],
    paragraphs: [
      'Boccaccio’s book spent four centuries on the Vatican’s Index. Pier Paolo Pasolini’s film of it lasted one day in Italian cinemas before the first complaint. It had already won a Silver Bear in Berlin in June 1971. It opened in Italy on 25 August 1971, in Trento, and was reported to the Trento prosecutor for obscenity on the 26th.',
      'What followed was a ban by a thousand small cuts. Citizens across Italy filed complaints, and prosecutors in several regions ordered the film seized in their own districts. Each time the court in Trento, which had jurisdiction because the film had opened there, ordered it released. Every complaint was eventually dismissed. The film was never banned nationally and never stopped being interrupted.',
      'Pasolini said he had wanted to make something cheerful. Within a year Italian cinemas were full of cheap imitations with “Decameron” in the title.',
    ],
    video: {
      videoId: '_yKX9j88VHM',
      title: 'The Decameron (1971): “Pasolini the Painter”, a clip from the film',
      credit: 'The Criterion Collection · clip from the 1971 film',
    },
    quotes: [
      {
        text: 'Why not give the screen a story that is also choral, but in a different key: cheerful, happy, sunny, secular?',
        speaker: 'Pier Paolo Pasolini',
        role: 'director, in the film’s 1970 press book',
        source: 'quoted in Il Giornale, 13 February 2022',
        url: 'https://www.ilgiornale.it/news/cos-prese-forma-sogno-proibito-decameron-2010016.html',
        translatedFrom: 'Italian',
      },
    ],
    sources: [
      { label: 'Trentino Cultura (Province of Trento): the Trento premiere, the complaint of 26 August 1971, seizures and releases', url: 'https://www.cultura.trentino.it/Approfondimenti/Pier-Paolo-Pasolini-a-Trento-Il-Decameron-in-prima-nazionale' },
      { label: 'Il Giornale, 13 February 2022: seizures in several regions, all dismissed in Trento', url: 'https://www.ilgiornale.it/news/cos-prese-forma-sogno-proibito-decameron-2010016.html' },
      { label: 'BBFC record: The Decameron (1971)', url: 'https://www.bbfc.co.uk/release/the-decameron-q29sbgvjdglvbjpwwc0yodu5nzk' },
    ],
    bookPageLinkText: 'The Decameron on screen: Pasolini’s film and its seizures across Italy',
  },
  {
    slug: 'ulysses',
    rank: 14,
    title: 'Ulysses',
    author: 'James Joyce',
    countries: 6,
    verdict: 'film-banned',
    verdictLine: 'Banned in Ireland from 1967 to 2000, where the book itself was never banned',
    works: [{ title: 'Ulysses', year: 1967, by: 'Joseph Strick', kind: 'film' }],
    paragraphs: [
      'Ireland never banned *Ulysses* the novel. It banned the film for thirty-three years. Joseph Strick shot it in Dublin and, by his own account, used only Joyce’s words. The Irish film censor refused it a certificate in 1967, and so did the appeals board. It was refused again in 1974. It was finally passed, uncut, in September 2000, and had its first public Irish screening in February 2001, with the director and the censor who had approved it in the same room.',
      'Other countries found their own ways to handle it. Britain’s censor asked for cuts, so the Greater London Council licensed the uncut film for London itself, while Blackpool, Great Yarmouth, Birmingham, Coventry, Solihull and Oxford banned it locally. New Zealand’s censor allowed it only for adults, in audiences segregated by sex. At the 1967 Cannes festival, Strick found that the French subtitles had been blotted out with a grease pencil. When he went to the projection room to protest he was thrown out, and he withdrew the film.',
    ],
    video: {
      videoId: 'Cc1YZzEk9Kk',
      title: 'Ulysses (1967): Joseph Strick in conversation at the Barbican',
      credit: 'Barbican Centre · director Joseph Strick discusses the film (40 min)',
    },
    quotes: [
      {
        text: 'It was humiliating for me to have this film banned in Ireland. I shot the film with absolute fidelity to the book. There isn’t a word in the film that isn’t taken from the book.',
        speaker: 'Joseph Strick',
        role: 'director',
        source: 'The Irish Times, 27 September 2000',
        url: 'https://www.irishtimes.com/news/ban-on-ulysses-film-lifted-after-33-years-1.1124561',
      },
    ],
    sources: [
      { label: 'The Irish Times, 27 September 2000: ban on Ulysses film lifted after 33 years', url: 'https://www.irishtimes.com/news/ban-on-ulysses-film-lifted-after-33-years-1.1124561' },
      { label: 'The Irish Times, 11 November 2000: Strick on Ireland, Cannes and New Zealand', url: 'https://www.irishtimes.com/news/strick-bearing-bawdy-greeks-sees-ulysses-come-home-at-last-1.1115261' },
      { label: 'RTÉ Archives: the book was never banned in Ireland, the film was', url: 'https://www.rte.ie/archives/2016/0129/763878-ulysses-the-film' },
      { label: 'BBFC record: Ulysses (1967), classified with cuts', url: 'https://bbfc.co.uk/release/ulysses-q29sbgvjdglvbjpwwc0ynjmzotq' },
      { label: 'Sue Barber, Journal of British Cinema and Television 21(1), 2024: the GLC certificate and local bans', url: 'https://pureadmin.qub.ac.uk/ws/portalfiles/portal/425100390/Journal_article_local_censorship_amended_HARVARD_REFS_.pdf' },
      { label: 'AFI Catalog: Ulysses (1967)', url: 'https://catalog.afi.com/Film/23185-ULYSSES' },
    ],
    bookPageLinkText: 'Ulysses on screen: the 1967 film Ireland banned for 33 years',
  },
  {
    slug: 'the-story-of-o',
    rank: 16,
    title: 'The Story of O',
    author: 'Pauline Réage',
    countries: 6,
    verdict: 'film-banned',
    verdictLine: 'Refused a certificate in Britain in 1975; passed in 2000',
    works: [{ title: 'Histoire d’O', year: 1975, by: 'Just Jaeckin', kind: 'film' }],
    paragraphs: [
      'Just Jaeckin’s film, with Corinne Cléry in the title role, was submitted to the British Board of Film Censors and marked “unsuitable for classification” on 27 November 1975. It stayed that way for a quarter of a century. On 11 February 2000 the board passed it with an 18 certificate, and the BBC reported its television premiere that autumn as the end of a film “effectively banned for 25 years”.',
      'Britain had banned the novel too, in 1956. Cléry, attacked at the time for taking the part, still defends it.',
    ],
    video: {
      videoId: '3ufrnI9k6FM',
      title: 'Histoire d’O (1975): opening sequence',
      credit: 'MultiCathyU (fan upload, not an official channel) · opening two minutes of the 1975 film',
    },
    quotes: [
      {
        text: 'I am an actress, and for me nudity too is a stage costume.',
        speaker: 'Corinne Cléry',
        role: 'lead actress',
        source: 'Libero Quotidiano, 13 August 2024',
        url: 'https://www.liberoquotidiano.it/news/spettacoli/40093070/corinne-clery-affondo-attrice-onlyfans-rovina-giovani/',
        translatedFrom: 'Italian',
      },
    ],
    sources: [
      { label: 'BBFC record: The Story of O, refused 27 November 1975, passed 18 on 11 February 2000', url: 'https://www.bbfc.co.uk/release/the-story-of-o-q29sbgvjdglvbjpwwc0yode2ntq' },
      { label: 'BBC News, 10 October 2000: Story of O to get its TV premiere', url: 'http://news.bbc.co.uk/2/hi/entertainment/965572.stm' },
    ],
    bookPageLinkText: 'The Story of O on screen: the 1975 film Britain refused for 25 years',
  },

  {
    slug: 'heartstopper',
    rank: 10,
    title: 'Heartstopper',
    author: 'Alice Oseman',
    countries: 7,
    verdict: 'film-banned',
    verdictLine: 'Turkey’s broadcast regulator ordered the 2026 film removed from Netflix',
    works: [
      { title: 'Heartstopper', year: 2022, by: 'Alice Oseman', kind: 'series' },
      { title: 'Heartstopper Forever', year: 2026, by: 'Wash Westmoreland', kind: 'film' },
    ],
    paragraphs: [
      'The newest ban on this page is four months old. Alice Oseman’s graphic novels became a Netflix series that ran for three seasons from April 2022, and ended with a feature film, *Heartstopper Forever*, released on 17 July 2026.',
      'Turkey had already ruled the books harmful to minors. When the series arrived in 2022, Netflix Turkey moved it from a 13+ to an 18+ rating and added a notice citing that ruling. In August 2026 the broadcast regulator RTÜK went further. It fined Netflix and ordered the film removed from its Turkish catalogue. The film was already rated 18+; the regulator’s objection, as reported, was that it presented same-sex relationships positively to younger viewers. I could not confirm whether Netflix has complied.',
      'Oseman has answered each ban of the books in much the same words. These are from 2023, after a Hungarian bookshop chain was fined for selling *Heartstopper* without a wrapper.',
    ],
    video: {
      videoId: 'locuQ-skySE',
      title: 'Heartstopper Forever (2026): official trailer',
      credit: 'Netflix · official trailer for the 2026 film',
    },
    quotes: [
      {
        text: 'Queer young people deserve to see themselves in literature. Queerness is not inappropriate for kids.',
        speaker: 'Alice Oseman',
        role: 'author and screenwriter',
        source: 'Instagram post, as reported by PinkNews, 19 July 2023',
        url: 'https://www.thepinknews.com/2023/07/19/alice-oseman-slams-fine-hungarian-bookshop-heartstopper/',
      },
    ],
    sources: [
      { label: 'Türkiye Today, 13 August 2026: RTÜK fines Netflix and orders the Heartstopper film removed', url: 'https://www.turkiyetoday.com/nation/turkiye-fines-netflix-disney-prime-video-hbo-max-over-content-violations-3226039' },
      { label: 'Il Sole 24 Ore, 13 August 2026: Turkey fines Netflix, HBO and Disney+', url: 'https://en.ilsole24ore.com/art/turkey-fines-netflix-hbo-and-disney-for-promoting-homosexuality-AJsehol' },
      { label: 'bianet, 14 June 2022: Netflix Turkey reclassifies the series as 18+', url: 'https://bianet.org/haber/netflix-turkey-described-the-heartstopper-series-about-lgbti-youth-as-harmful-263296' },
      { label: 'Netflix Tudum, 17 July 2026: Heartstopper Forever is now streaming', url: 'https://www.netflix.com/tudum/articles/heartstopper-movie-alice-oseman-plot-news' },
      { label: 'PinkNews, 19 July 2023: Oseman on the Hungarian bookshop fine', url: 'https://www.thepinknews.com/2023/07/19/alice-oseman-slams-fine-hungarian-bookshop-heartstopper/' },
    ],
    bookPageLinkText: 'Heartstopper on screen: the Netflix series, and the film Turkey ordered removed',
  },
  {
    slug: 'fanny-hill',
    rank: 12,
    title: 'Fanny Hill',
    author: 'John Cleland',
    countries: 7,
    verdict: 'film-banned',
    verdictLine: 'A film of the novel was refused a certificate in Britain in 1965',
    works: [
      { title: 'Fanny Hill', year: 1964, by: 'Russ Meyer', kind: 'film' },
      { title: 'Fanny Hill', year: 1968, by: 'Mac Ahlberg', kind: 'film' },
      { title: 'Fanny Hill', year: 1983, by: 'Gerry O’Hara', kind: 'film' },
      { title: 'Fanny Hill', year: 2007, by: 'James Hawes (script: Andrew Davies)', kind: 'series' },
    ],
    paragraphs: [
      'Britain banned Cleland’s novel in 1749 and again in 1964. The year after that second ban, on 20 January 1965, a film called *Fanny Hill* was submitted to the British censor and marked “unsuitable for classification”. The board’s record names no director. By its date it is almost certainly Russ Meyer’s 1964 version, and a *Fanny Hill* from the same distributor was passed with cuts in May 1968. A Swedish version was cut in 1969, and a British one in 1983.',
      'Then the climate changed completely. In October 2007 the BBC broadcast the novel as a two-part costume drama, adapted by Andrew Davies, who is better known for *Pride and Prejudice*. I found no record that anyone tried to stop it.',
    ],
    video: {
      videoId: 'zCuwz9ckm54',
      title: 'Fanny Hill (2007, BBC): a scene from the serial',
      credit: 'Acorn Media US · scene from the 2007 BBC serial',
    },
    quotes: [
      {
        text: 'She is on a mission: she wants to tell the truth about men’s dealings with women, and to set down for the first time ever that women’s desire is at least equal to men’s.',
        speaker: 'Andrew Davies',
        role: 'screenwriter of the 2007 BBC serial',
        source: 'BBC Press Office, 1 October 2007',
        url: 'https://www.bbc.co.uk/pressoffice/pressreleases/stories/2007/10_october/01/fanny.shtml',
      },
    ],
    sources: [
      { label: 'BBFC record: Fanny Hill, unsuitable for classification, 20 January 1965', url: 'https://www.bbfc.co.uk/release/fanny-hill-q29sbgvjdglvbjpwwc0yndyxnzk' },
      { label: 'BBFC record: Fanny Hill, passed with cuts, 17 May 1968', url: 'https://www.bbfc.co.uk/release/fanny-hill-q29sbgvjdglvbjpwwc0ynze5mtq' },
      { label: 'BBFC record: Swedish Fanny Hill, passed with cuts, 20 February 1969', url: 'https://www.bbfc.co.uk/release/swedish-fanny-hill-q29sbgvjdglvbjpwwc0ynzc3mzy' },
      { label: 'BBFC record: Fanny Hill (1983), passed with cuts', url: 'https://www.bbfc.co.uk/release/fanny-hill-q29sbgvjdglvbjpwwc00otg0nzc' },
      { label: 'BBC Press Office, 1 October 2007: Andrew Davies’s Fanny Hill for BBC Four', url: 'https://www.bbc.co.uk/pressoffice/pressreleases/stories/2007/10_october/01/fanny.shtml' },
    ],
    bookPageLinkText: 'Fanny Hill on screen: refused by the censor in 1965, a BBC costume drama in 2007',
  },
  {
    slug: 'portnoys-complaint',
    rank: 19,
    title: 'Portnoy’s Complaint',
    author: 'Philip Roth',
    countries: 5,
    verdict: 'film-banned',
    verdictLine: 'Banned in Australia until the new prime minister lifted the ban in December 1972',
    works: [{ title: 'Portnoy’s Complaint', year: 1972, by: 'Ernest Lehman', kind: 'film' }],
    paragraphs: [
      'Australia’s ban on Roth’s novel, imposed in 1969, is one of the best-known censorship fights in that country’s history. The film, written and directed by Ernest Lehman and released in the United States in June 1972, was banned there as well.',
      'It did not last. On 8 December 1972, in his first days in office, Prime Minister Gough Whitlam personally lifted the ban on the film, which was let into the country uncut for audiences over 18. I could not establish which body had imposed the ban, or when.',
      'Roth did not help the film’s case. According to his biographer Blake Bailey, he refused to see it.',
    ],
    video: {
      videoId: 'hXaRC0PIgSA',
      title: 'Portnoy’s Complaint (1972): preview clip',
      credit: 'Warner Bros. Rewind · clip from the 1972 film',
    },
    quotes: [],
    sources: [
      { label: 'The Press (Christchurch), 9 December 1972, p. 16: “Whitlam on ‘Portnoy’” (NZPA-Reuter, via Papers Past)', url: 'https://paperspast.natlib.govt.nz/newspapers/CHP19721209.2.141' },
      { label: 'The Hollywood Reporter: excerpt from Blake Bailey, Philip Roth: The Biography', url: 'https://www.hollywoodreporter.com/news/philip-roth-the-biography-excerpt-how-nicole-kidman-broke-philip-roths-heart' },
    ],
    bookPageLinkText: 'Portnoy’s Complaint on screen: the film ban Gough Whitlam lifted in his first week',
  },

  // ── Filmed, fought over, never banned ─────────────────────────────────────
  {
    slug: 'lolita',
    rank: 3,
    title: 'Lolita',
    author: 'Vladimir Nabokov',
    countries: 16,
    verdict: 'contested',
    verdictLine: 'Never banned; censored in advance in 1962, and without a US distributor in 1997',
    works: [
      { title: 'Lolita', year: 1962, by: 'Stanley Kubrick', kind: 'film' },
      { title: 'Lolita', year: 1997, by: 'Adrian Lyne', kind: 'film' },
    ],
    paragraphs: [
      'No country banned either film of *Lolita*, as far as I can document. Both were censored anyway, by different means.',
      'Stanley Kubrick’s 1962 version was shaped for the censors before a frame was shot. The script was revised to win approval from Hollywood’s Production Code office and from the British censor, and a co-author of the Code was hired as a consultant. The Catholic Legion of Decency demanded cuts and then gave the film a special classification, on condition that it was advertised as for over-18s only. A British campaign to have it banned failed. Kubrick said later that had he realised how severe the limits would be, he probably would not have made the film. Nabokov, credited with the screenplay, first saw the result a few days before the premiere.',
      'Adrian Lyne’s 1997 version had the opposite problem: it was finished, and nobody would release it. It premiered in Spain in September 1997. No major American studio would distribute it, and it first reached American audiences on the cable channel Showtime in August 1998. In Australia a campaign led by a government MP tried to have it banned; the classification board rated it R18+ in March 1999 and a review was refused.',
    ],
    video: {
      videoId: 'viyXn6IX9lw',
      title: 'Lolita (1962): original theatrical trailer',
      credit: 'Warner Bros. Rewind · original trailer for the 1962 film',
    },
    quotes: [
      {
        text: 'A few days before, at a private screening, I had discovered that Kubrick was a great director, that his Lolita was a first-rate film with magnificent actors, and that only ragged odds and ends of my script had been used.',
        speaker: 'Vladimir Nabokov',
        role: 'author and credited screenwriter',
        source: 'foreword to Lolita: A Screenplay (1974)',
        url: 'https://www.penguinrandomhouse.com/books/119446/lolita-a-screenplay-by-vladimir-nabokov/',
      },
      {
        text: 'The idea of precensorship seems very sinister to me.',
        speaker: 'Adrian Lyne',
        role: 'director of the 1997 film',
        source: 'The Village Voice, 21 July 1998',
        url: 'https://www.villagevoice.com/looking-for-lolita/',
      },
    ],
    sources: [
      { label: 'James Fenwick, “Lolita, Censorship, and Controversy” (2023, Sheffield Hallam University repository)', url: 'https://shura.shu.ac.uk/30051/3/Fenwick-LolitaCensorshipandControversy%28AM%29.pdf' },
      { label: 'The Village Voice, 21 July 1998: “Looking for Lolita”', url: 'https://www.villagevoice.com/looking-for-lolita/' },
      { label: 'Penguin Random House: excerpt from Nabokov’s foreword to Lolita: A Screenplay', url: 'https://www.penguinrandomhouse.com/books/119446/lolita-a-screenplay-by-vladimir-nabokov/' },
      { label: 'BBFC record: Lolita (1997), passed 18', url: 'https://www.bbfc.co.uk/release/lolita-q29sbgvjdglvbjpwwc0zmtk1oda' },
      { label: 'Refused-Classification.com: the 1999 Australian classification fight', url: 'https://www.refused-classification.com/censorship/film-1/lolita/' },
    ],
    bookPageLinkText: 'Lolita on screen: two films, no ban, and censorship all the same',
  },
  {
    slug: '1984',
    rank: 4,
    title: 'Nineteen Eighty-Four',
    author: 'George Orwell',
    countries: 15,
    verdict: 'contested',
    verdictLine: 'Never banned; the 1954 BBC play was condemned in a parliamentary motion',
    works: [
      { title: 'Nineteen Eighty-Four', year: 1954, by: 'Rudolph Cartier (script: Nigel Kneale)', kind: 'tv-play' },
      { title: '1984', year: 1956, by: 'Michael Anderson', kind: 'film' },
      { title: 'Nineteen Eighty-Four', year: 1984, by: 'Michael Radford', kind: 'film' },
    ],
    paragraphs: [
      'The loudest fight over *Nineteen Eighty-Four* on screen happened in Britain, over a television play. The BBC broadcast Nigel Kneale’s adaptation live on Sunday 12 December 1954, with Peter Cushing as Winston Smith. Viewers made many hundreds of phone calls to the BBC that night. Two days later five Conservative MPs tabled a motion condemning the BBC’s tendency “to pander to sexual and sadistic tastes”. Other MPs tabled motions defending its courage. The BBC performed the play again that Thursday, uncut. The novel, a steady seller until then, became a bestseller within days.',
      'The 1956 feature film is a Cold War object in its own right: according to the historian Frances Stonor Saunders, $100,000 of its budget came from the US Information Agency. It later dropped out of circulation for decades. The story that Orwell’s widow had it withdrawn is widely repeated, and I could not find evidence for it. Michael Radford’s version, with John Hurt and Richard Burton, was shot in and around London in 1984. I found no ban of any of the three.',
    ],
    video: {
      videoId: 'P47DrP640Rs',
      title: 'The controversial 1954 BBC adaptation of Nineteen Eighty-Four: a 1965 look back',
      credit: 'BBC Archive · 1965 programme on the 1954 broadcast (21 min)',
    },
    quotes: [
      {
        text: 'In the play, Orwell shows a factory producing horror comics to debase the minds of the people. If his play is a horror comic, then it is a horror comic to expose what horror comics can do.',
        speaker: 'Peter Cushing',
        role: 'lead actor in the 1954 BBC play',
        source: 'Daily Express, 14 December 1954, as cited in Daniel Lea, “Horror Comics and Highbrow Sadism: Televising George Orwell in the 1950s”',
      },
    ],
    sources: [
      { label: 'BFI: the screen adaptations of Nineteen Eighty-Four', url: 'https://www.bfi.org.uk/features/nineteen-eighty-four-adaptations' },
      { label: 'Nigel Morris, Frames Cinema Journal (2012): the BBC, the US Information Agency and Nineteen Eighty-Four', url: 'https://framescinemajournal.com/article/keeping-it-all-in-the-nuclear-family-big-brother-auntie-bbc-uncle-sam-and-george-orwells-nineteen-eighty-four/' },
    ],
    bookPageLinkText: 'Nineteen Eighty-Four on screen: the BBC play that reached Parliament',
  },
  {
    slug: 'animal-farm',
    rank: 6,
    title: 'Animal Farm',
    author: 'George Orwell',
    countries: 13,
    verdict: 'contested',
    verdictLine: 'Never banned; secretly part-funded by the CIA, which had the ending changed',
    works: [
      { title: 'Animal Farm', year: 1954, by: 'John Halas and Joy Batchelor', kind: 'film' },
      { title: 'Animal Farm', year: 2025, by: 'Andy Serkis', kind: 'film' },
    ],
    paragraphs: [
      'The 1954 *Animal Farm* is the mirror image of a ban. Nobody stopped it; a government paid for it. Britain’s first animated feature, made by John Halas and Joy Batchelor, was part-funded in secret by the CIA. According to the British Film Institute, the impetus and the first money both came from the agency. Nothing on screen or in the publicity said so, and most of the people who made the film did not know.',
      'The money came with notes. Orwell’s digs at the West were toned down or removed, and so was his ending. In the book the animals look from pig to man and can no longer tell which is which. In the film they rise up and overthrow the pigs. A book banned across the Eastern bloc for what it said about one revolution was given, by the other side, a second one.',
      'I found no country that banned the film. Orwell died in January 1950 and never saw it, so there is no author’s verdict to quote.',
    ],
    video: {
      videoId: 'qBsQkZ-rRM8',
      title: 'Animal Farm (1954): trailer for the 4K restoration',
      credit: 'BFI · trailer for the restored 1954 film',
    },
    quotes: [],
    sources: [
      { label: 'BFI (Jez Stewart, 13 January 2025): Animal Farm at 70, the secret CIA funding and the changed ending', url: 'https://www.bfi.org.uk/features/animal-farm-animated-film-george-orwell-halas-batchelor' },
      { label: 'JSTOR Daily: “Turning Orwell into Propaganda”', url: 'https://daily.jstor.org/turning-orwell-into-propaganda/' },
      { label: 'Daniel J. Leab, Orwell Subverted: The CIA and the Filming of Animal Farm (Penn State University Press)', url: 'https://www.psupress.org/books/titles/978-0-271-02978-8.html' },
    ],
    bookPageLinkText: 'Animal Farm on screen: the cartoon the CIA paid for, with a new ending',
  },
  {
    slug: 'brave-new-world',
    rank: 17,
    title: 'Brave New World',
    author: 'Aldous Huxley',
    countries: 5,
    verdict: 'contested',
    verdictLine: 'Never banned; three television versions, the last cancelled after one season',
    works: [
      { title: 'Brave New World', year: 1980, by: 'Burt Brinckerhoff', kind: 'tv-film' },
      { title: 'Brave New World', year: 1998, by: 'Leslie Libman and Larry Williams', kind: 'tv-film' },
      { title: 'Brave New World', year: 2020, by: 'David Wiener', kind: 'series' },
    ],
    paragraphs: [
      'This is the quietest entry on the page. Huxley’s novel has never been made for the cinema. It has been made for American television three times: two NBC films, in 1980 and 1998, and a nine-episode series that launched the streaming service Peacock in July 2020. I found no ban, refusal or censor’s cut of any of them.',
      'What stopped the series was not a censor. It was cancelled after one season, three months after it began. That is closer to the fate Huxley imagined for difficult books than any ban is.',
    ],
    video: {
      videoId: 'As2sMgm0Szo',
      title: 'Brave New World (2020): official trailer',
      credit: 'Peacock · official trailer for the 2020 series',
    },
    quotes: [
      {
        text: 'I think Huxley wouldn’t be very surprised. He might be disappointed, but I think it seems to be an extension of what he was focused on and warning against.',
        speaker: 'David Wiener',
        role: 'showrunner of the 2020 series, on the world the series was released into',
        source: 'SYFY Wire, 17 July 2020',
        url: 'https://www.syfy.com/syfy-wire/brave-new-world-changes-aldous-huxley',
      },
    ],
    sources: [
      { label: 'SYFY Wire, 17 July 2020: interview with showrunner David Wiener', url: 'https://www.syfy.com/syfy-wire/brave-new-world-changes-aldous-huxley' },
      { label: 'Wikipedia: Brave New World (2020 TV series), premiere and cancellation dates', url: 'https://en.wikipedia.org/wiki/Brave_New_World_(2020_TV_series)' },
    ],
    bookPageLinkText: 'Brave New World on screen: three TV versions and no censor',
  },

  // ── Never filmed ──────────────────────────────────────────────────────────
  {
    slug: 'the-satanic-verses',
    rank: 1,
    title: 'The Satanic Verses',
    author: 'Salman Rushdie',
    countries: 22,
    verdict: 'never-filmed',
    verdictLine: 'The one film about it cast Rushdie as the villain, and he asked the censor to pass it',
    works: [],
    paragraphs: [
      'The most widely banned book in the catalogue has never been adapted for the screen. I found no film and no television version, in any country.',
      'There is a film about it, though, and its story runs the other way. *International Gorillay* (1990) is a Pakistani action film in which a group of heroes set out to find and kill an author called Salman Rushdie, who is shown as a drunk and a sadist. On 22 July 1990 the British Board of Film Classification refused it a certificate, on the grounds that it was libellous.',
      'That left Rushdie, in hiding and campaigning for free speech, protected by an act of censorship. He wrote to the board giving up his right to sue, and asked for the film to be shown. On 17 August 1990 the ban was lifted on appeal. The film, he wrote later, sank without trace.',
    ],
    quotes: [
      {
        text: '… he did not wish to be accorded ‘the dubious protection of censorship.’',
        speaker: 'Salman Rushdie',
        role: 'author, writing about himself in the third person',
        source: 'Joseph Anton: A Memoir (2012), as excerpted by NBC News',
        url: 'https://www.nbcnews.com/news/world/excerpt-salman-rushdies-new-book-joseph-anton-memoir-flna1C6337038',
      },
    ],
    sources: [
      { label: 'NBC News, 8 October 2012: excerpt from Salman Rushdie, Joseph Anton: A Memoir', url: 'https://www.nbcnews.com/news/world/excerpt-salman-rushdies-new-book-joseph-anton-memoir-flna1C6337038' },
      { label: 'LBC/IRN radio archive, 17 August 1990: the Video Appeals Committee lifts the ban', url: 'https://learningonscreen.ac.uk/lbc/search/index.php/segment/0007600588016' },
      { label: 'BBFC record: International Guerillas (1990)', url: 'https://www.bbfc.co.uk/release/international-guerillas-q29sbgvjdglvbjpwwc0yode4mdk' },
      { label: 'Camden New Journal, 18 August 2022: letter from former BBFC examiner Mike Bor', url: 'https://www.camdennewjournal.co.uk/article/one-example-of-salman-rushdies-bravery' },
    ],
    bookPageLinkText: 'The Satanic Verses on screen: never filmed, and the film ban Rushdie asked to have lifted',
  },
  {
    slug: 'mein-kampf',
    rank: 2,
    title: 'Mein Kampf',
    author: 'Adolf Hitler',
    countries: 18,
    verdict: 'never-filmed',
    verdictLine: 'Two films borrow its title, and one of them was banned',
    works: [],
    paragraphs: [
      'Nobody has adapted *Mein Kampf*, and it is hard to imagine what an adaptation would be. Two films carry its title. Both are against it.',
      'The first is Erwin Leiser’s documentary of 1960, made in Sweden from archive footage. It was shown in the United States, the Soviet Union and Hungary. According to the Deutsches Historisches Museum, it was under an exhibition ban in Spain and Portugal in the 1960s, when both were dictatorships. The second is Urs Odermatt’s 2009 film of George Tabori’s stage farce about the young Hitler in Vienna.',
      'So a film called *Mein Kampf* has been banned too, although it was an attack on the book and not a version of it.',
    ],
    quotes: [],
    sources: [
      { label: 'Deutsches Historisches Museum (Zeughauskino): Mein Kampf (Erwin Leiser, 1960)', url: 'https://www.dhm.de/zeughauskino/vorfuehrung/mein-kampf-1143/' },
      { label: 'filmportal.de: Den blodiga tiden / Mein Kampf, credits', url: 'https://www.filmportal.de/en/movie/den-blodiga-tiden_5c8c1e7c922f208ce040007f01003552' },
      { label: 'Austrian Films: Mein Kampf (Urs Odermatt, 2009)', url: 'https://austrianfilms.com/film/mein_kampf' },
    ],
    bookPageLinkText: 'Mein Kampf on screen: never adapted, and the anti-Nazi film that took its title',
  },
  {
    slug: 'the-communist-manifesto',
    rank: 9,
    title: 'The Communist Manifesto',
    author: 'Karl Marx and Friedrich Engels',
    countries: 8,
    verdict: 'never-filmed',
    verdictLine: 'One feature film ends with it being written',
    works: [],
    paragraphs: [
      'A pamphlet has no plot to film. The nearest thing is Raoul Peck’s *The Young Karl Marx* (2017), which follows Marx and Engels through the 1840s and ends as they publish the Manifesto. There is also *Manifestoon* (1995), an eight-minute collage by Jesse Drew that sets the text to clips from classic Hollywood cartoons.',
      'I found no ban of either. Peck was clear about what he wanted the film to do.',
    ],
    video: {
      videoId: 'hVTDoZLssg8',
      title: 'The Young Karl Marx (2017): trailer',
      credit: 'Rotten Tomatoes Indie · trailer for The Young Karl Marx, a film about the writing of the Manifesto',
    },
    quotes: [
      {
        text: 'If a young person can go and take a book, after watching I Am Not Your Negro or watching The Young Karl Marx, my job is done.',
        speaker: 'Raoul Peck',
        role: 'director of The Young Karl Marx',
        source: 'Democracy Now!, 27 February 2018',
        url: 'https://www.democracynow.org/2018/2/27/an_hour_with_filmmaker_raoul_peck',
      },
    ],
    sources: [
      { label: 'Democracy Now!, 27 February 2018: an hour with Raoul Peck', url: 'https://www.democracynow.org/2018/2/27/an_hour_with_filmmaker_raoul_peck' },
      { label: 'Video Data Bank: Manifestoon (Jesse Drew, 1995)', url: 'https://www.vdb.org/product/1403' },
    ],
    bookPageLinkText: 'The Communist Manifesto on screen: never filmed, but there is a film about writing it',
  },
  {
    slug: 'tropic-of-capricorn',
    rank: 15,
    title: 'Tropic of Capricorn',
    author: 'Henry Miller',
    countries: 6,
    verdict: 'never-filmed',
    verdictLine: 'No screen adaptation found; a film about Henry Miller was the first NC-17 release',
    works: [],
    paragraphs: [
      'Miller’s second *Tropic* has not been filmed, as far as I can find. The first was: see [Tropic of Cancer](#tropic-of-cancer) above.',
      'The film that comes closest is Philip Kaufman’s *Henry & June* (1990), based on Anaïs Nin’s book of the same name, about Miller in Paris in the years he was writing *Tropic of Cancer*. It has its own place in the history of film classification: when it opened on 5 October 1990 it was the first film released in the United States with the new NC-17 rating.',
    ],
    quotes: [],
    sources: [
      { label: 'History.com: Henry & June is the first NC-17 film, 5 October 1990', url: 'https://www.history.com/this-day-in-history/october-5/henry-june-is-first-nc-17-film' },
      { label: 'The Hollywood Reporter on Henry & June and the NC-17 rating', url: 'https://www.hollywoodreporter.com/news/nc-17-pioneer-henry-june-738161' },
    ],
    bookPageLinkText: 'Tropic of Capricorn on screen: never filmed, and the Henry Miller film that was',
  },
  {
    slug: 'and-tango-makes-three',
    rank: 18,
    title: 'And Tango Makes Three',
    author: 'Justin Richardson and Peter Parnell',
    countries: 5,
    verdict: 'never-filmed',
    verdictLine: 'No screen adaptation; only the publisher’s own read-aloud videos',
    works: [],
    paragraphs: [
      'The picture book about two male penguins raising a chick in Central Park Zoo is one of the most often challenged books in American school libraries, and nobody has made it into a film or a series. The only screen versions are the publisher’s own read-aloud videos.',
      'Its authors have spent twenty years answering for a picture book. This is Justin Richardson in 2023, after a Florida district removed the book under the state’s “Don’t Say Gay” law.',
    ],
    video: {
      videoId: '8J-iTU0XKQY',
      title: 'The Twenty Year Legacy of And Tango Makes Three',
      credit: 'Simon & Schuster Books · the publisher’s film about the book, not an adaptation',
    },
    quotes: [
      {
        text: 'I think that a book as true and as simple and gentle as And Tango Makes Three being banned, really exposes this law to be not much more than bigotry dressed up as rights to legislation.',
        speaker: 'Justin Richardson',
        role: 'co-author',
        source: 'CBC Radio, As It Happens, 23 June 2023',
        url: 'https://www.cbc.ca/radio/asithappens/and-tango-makes-three-florida-ban-lawsuit-1.6886916',
      },
    ],
    sources: [
      { label: 'CBC Radio, As It Happens, 23 June 2023: the authors challenge Florida’s law', url: 'https://www.cbc.ca/radio/asithappens/and-tango-makes-three-florida-ban-lawsuit-1.6886916' },
    ],
    bookPageLinkText: 'And Tango Makes Three on screen: why there is no film, and what its authors say about the bans',
  },
  {
    slug: 'tintin-in-the-congo',
    rank: 20,
    title: 'Tintin in the Congo',
    author: 'Hergé',
    countries: 5,
    verdict: 'never-filmed',
    verdictLine: 'The 1991 animated series adapted 21 Tintin albums and left this one out',
    works: [],
    paragraphs: [
      'Here the missing film is the story. The animated series *The Adventures of Tintin* (1991–92), made by the French studio Ellipse with Canada’s Nelvana, adapted twenty-one of the albums. It left out three: *Tintin in the Land of the Soviets*, the unfinished *Tintin and Alph-Art*, and *Tintin in the Congo*. The one screen version I found is an amateur one: [*Tintin au Congo*](https://www.imdb.com/title/tt35541868/), a Belgian comedy short that IMDb lists for 2025, with nothing there to suggest an official production.',
      'I found no statement from the producers explaining why. The French press gives the usual reason in two words: too colonialist. No court or censor was involved. The people adapting Tintin for children decided not to, sixteen years before a British bookshop chain moved the album to the adult shelves and a Belgian court was asked to ban it.',
    ],
    quotes: [],
    sources: [
      { label: 'VL Média: the 1991 series adapted every album but three', url: 'https://vl-media.fr/5-raisons-de-redecouvrir-le-dessin-anime-les-aventures-de-tintin/' },
      { label: 'Ozap: “Les Aventures de Tintin”, the albums the series left out', url: 'https://www.ozap.com/actu/-un-jour-un-generique-les-aventures-de-tintin/581237' },
      { label: 'IMDb: “Tintin au Congo” (short, Belgium, 2025)', url: 'https://www.imdb.com/title/tt35541868/' },
    ],
    bookPageLinkText: 'Tintin in the Congo on screen: the album the animated series left out',
  },
]

export function screenEntryForBook(slug: string): ScreenEntry | undefined {
  return SCREEN_ENTRIES.find(e => e.slug === slug)
}

export function screenEntriesByVerdict(verdict: ScreenVerdict): ScreenEntry[] {
  return SCREEN_ENTRIES.filter(e => e.verdict === verdict).sort((a, b) => a.rank - b.rank)
}

/** Deep link to a book's section on the essay page. */
export function screenAnchorHref(slug: string): string {
  return `${SCREEN_ESSAY_HREF}#${slug}`
}
