#!/usr/bin/env tsx
/** 2026-12-21: the descriptions neutralise-sales-copy-descriptions.ts could not repair.
 *
 *  A. 28 books whose description was praise only (a review quote, "from the author of …",
 *     "perfect for fans of …") with nothing about the book itself, so there was no content
 *     to rewrite from. Each gets a short description written from one page that does
 *     describe the book; that page is stored as description_source_url.
 *  B. 2 books that carried another book's description:
 *     #665  Sexual Ethics (Auguste Forel, 1908) had the Open Library work, ISBN and
 *           description of Wilhelm Reich's The Sexual Revolution. Described from the
 *           Project Gutenberg text of the 1908 English edition, which is linked as well.
 *     #1066 The Tale of Steven (Rebecca Sugar, 2019) had the ISBN, cover, genres and
 *           description of Conrad's The Secret Agent, and "Anonymous" as its author.
 *  C. Three publication years confirmed by the same sources (FIELD_FIXES).
 *
 *  All 30 texts are stamped llm_grounded_single ("cited source, AI-summarised") with
 *  ai_drafted = true: they were written by an AI model from the cited page and nothing else.
 *
 *  Dry-run by default; --apply writes, backs up first, then busts the changed pages.
 *    pnpm tsx --env-file=.env.local scripts/_fix_praise_only_descriptions_2026_12_21.ts [--apply] */
import { promises as fs } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustChangedPages } from './lib/revalidate'

const BACKUP = 'data/praise-only-descriptions-backup-2026-12-21.json'

const REWRITES: Record<number, { slug: string; source: string; text: string }> = {
  283: {
    slug: 'jesus-land-a-memoir',
    source: 'https://www.counterpointpress.com/books/jesus-land/',
    text: `A memoir by Julia Scheeres about her teenage years with her adopted brother David. Julia is white and David is Black; both are sixteen in the mid-1980s, when their Christian fundamentalist family moves to rural Indiana, where the two meet racism wherever they go. At home their mother is distant, more occupied with her church's missionaries than with her children, and their father is violent. The book then moves to Escuela Caribe, a religious reform school in the Dominican Republic whose disciplinary regime is designed to force repentance from its students.`,
  },
  350: {
    slug: 'unravel-me',
    source: 'https://openlibrary.org/works/OL19963111W',
    text: `The second novel in Tahereh Mafi's Shatter Me series. Juliette has escaped to Omega Point, the headquarters of the rebel resistance and a refuge for people with abilities like hers. She is out of the hands of The Reestablishment, which planned to use her as a weapon, but Warner, her former captor, is not willing to let her go without a fight.`,
  },
  606: {
    slug: 'peyton-place',
    source: 'https://en.wikipedia.org/wiki/Peyton_Place_(novel)',
    text: `Grace Metalious's 1956 novel is set in a small, conservative New England town and runs from 1937 into the years after the Second World War. Constance MacKenzie has come back to Peyton Place posing as a widow, to hide that her daughter Allison, who dreams of becoming a writer, was born outside marriage. On the poor side of town Allison's friend Selena Cross is abused by her stepfather, Lucas. Through these and other townspeople the novel takes up hypocrisy, social inequality and class privilege, in a plot that includes incest, abortion, adultery and murder. It was filmed in 1957 and became a television series that ran from 1964 to 1969.`,
  },
  693: {
    slug: 'on-clowns-norman-manea',
    source: 'https://www.publishersweekly.com/9780802114150',
    text: `A collection of essays by Norman Manea, who left for the West in 1986, about life in Romania under the dictatorship of Nicolae Ceaușescu. The essays examine the relationship between the writer, the state bureaucracy with its censorship, and a population that had adapted to lies and repression, and describe the suspension, cunning and silence that the regime imposed on artists and on anyone trying to keep their integrity. One essay presents the historian of religion Mircea Eliade as a fascist sympathiser; another takes apart the circle around Ceaușescu that enforced cultural conformity by denouncing "foreigners" and "liberals".`,
  },
  1414: {
    slug: 'she-gets-the-girl',
    source: 'https://www.kirkusreviews.com/book-reviews/rachael-lippincott/she-gets-the-girl/',
    text: `A young adult romance by Rachael Lippincott and Alyson Derrick, who are married to each other. Alex Blackwood and Molly Parker are both starting their first year at the University of Pittsburgh, and each wants to change how others see her and to win the girl she is interested in. Molly, whose mother is a transracial adoptee from Korea, was socially anxious at school and worries that her closeness to her mother holds her back. Alex is outwardly confident, but her single mother's drinking left her with responsibilities beyond her years. Being queer is not the source of conflict in the story; what the two work through with each other's help are questions of self-expression, family, community and racial identity.`,
  },
  1958: {
    slug: 'this-winter-a-heartstopper-novella',
    source: 'https://www.kirkusreviews.com/book-reviews/alice-oseman/this-winter/',
    text: `A three-chapter novella by Alice Oseman with occasional illustrations, set during moments that the fourth volume of her Heartstopper graphic novels does not show. Charlie has come home from in-patient treatment for anorexia, and the story follows his family through a difficult Christmas Day: his parents, his mother above all, avoid talking about anything serious, and he and his mother keep clashing. Each chapter has a different narrator. His older sister Tori wants to support him and struggles with guilt and loneliness, Charlie tells the second chapter, and their seven-year-old brother Oliver the third. Charlie's boyfriend Nick appears as a source of comfort.`,
  },
  3106: {
    slug: 'i-was-born-for-this',
    source: 'https://en.wikipedia.org/wiki/Alice_Oseman',
    text: `Alice Oseman's third novel, published in May 2018. It follows Angel Rahimi, a devoted fan of the boy band The Ark, and Jimmy Kaga-Ricci, the band's lead singer. The book explores fandom culture, obsession and identity, alongside the themes that run through Oseman's other work: teenage friendship, sexuality and gender, and mental illness.`,
  },
  4595: {
    slug: 'long-way-home',
    source: 'https://www.overdrive.com/media/2812888/long-way-home',
    text: `The third novel in Katie McGarry's young adult Thunder Road series. Seventeen-year-old Violet grew up around the Reign of Terror motorcycle club, raised on its code that girls stand back and let the boys protect them. After her father, a member, is killed while carrying out club business, she wants to cut her ties with the club to protect herself and her vulnerable younger brother, and that includes Chevy, the boy she has known and loved all her life. When a rival club comes after her, old secrets surface, and Violet begins to question what she thought she knew about her father and the club and has to decide which of her old friends she can trust.`,
  },
  5378: {
    slug: 'a-midsummer-tights-dream',
    source: 'https://www.slj.com/review/a-midsummer-tights-dream',
    text: `A comic novel for teenagers by Louise Rennison, the follow-up to Withering Tights. Tallulah Casey returns to Dother Hall, a performing-arts school on the Yorkshire moors, this time as a permanent student. The school is in financial trouble and may have to close unless the students raise enough money. Tallulah leans on advice about boys from her more experienced cousin Georgia while she tries to work out where she stands with three of them, and in the school's production of A Midsummer Night's Dream she is passed over for the fairy queen and plays Bottom. The book is written in British slang and comes with a glossary.`,
  },
  5659: {
    slug: 'how-not-to-disappear',
    source: 'https://booksforkeeps.co.uk/review/how-not-to-disappear/',
    text: `A novel by Clare Furniss with two narrators. Hattie Lockwood is pregnant by her friend Reuben, who is away in St Tropez and has not been told. A phone call from a neighbour reveals that Hattie has a great-aunt she has never heard of: Gloria, a retired actress who has dementia and wants to settle unfinished business while she still can. Hattie, who has only just passed her driving test, drives her to Cambridge, the Lake District and Whitby. Gloria's own chapters go back to South London in the late 1950s, when she too was pregnant at seventeen and in love with Sam, a boy her family would not accept because of the colour of his skin. Family secrets come out along the way.`,
  },
  5837: {
    slug: 'paragons-and-paragone-van-eyck-raphael-michelangelo-caravaggio-bernini',
    source: 'https://shop.getty.edu/products/paragons-and-paragone-978-0892369645',
    text: `A collection of essays on Renaissance and Baroque art by Rudolf Preimesberger, professor emeritus at the Freie Universität Berlin. Its subject is the paragone, the idea of competition and rivalry among the arts, which was argued with particular intensity in the Renaissance: sculptors against painters, modern artists against the ancients, painting against poetry. The debate is best known from written sources; Preimesberger argues that it was also carried on in works of art themselves, and uses it as a key to works such as Van Eyck's Ghent Altarpiece and Michelangelo's Pietà in St. Peter's Basilica. His readings draw on social history, biography, rhetoric, art theory and wordplay.`,
  },
  6247: {
    slug: 'one-mans-bible',
    source: 'https://en.wikipedia.org/wiki/One_Man%27s_Bible',
    text: `A novel by Gao Xingjian, published in Chinese in 1999 and later translated into English by Mabel Lee. Its unnamed narrator is an alter ego of the author. The chapters alternate between his life in China during the Cultural Revolution and his life afterwards, and the book moves back and forth in time rather than telling a linear story: a hotel room in Hong Kong, where he talks with his lover Margarethe, gives way to memories of his childhood, of relatives who have since died and of the campaigns of Mao's followers against anyone suspected of reactionary thinking. Throughout, the narrator reflects on how he looked for freedom and how to keep it.`,
  },
  6416: {
    slug: 'gone-with-the-wind',
    source: 'https://en.wikipedia.org/wiki/Gone_with_the_Wind_(novel)',
    text: `Margaret Mitchell's historical novel, first published in 1936, is set in Clayton County and Atlanta, Georgia, during the American Civil War and the Reconstruction era. It follows Scarlett O'Hara, the spoiled eldest daughter of a well-to-do plantation owner, who has to use every means at her disposal to claw her way out of poverty after Sherman's March to the Sea. The story opens in April 1861, when sixteen-year-old Scarlett learns that Ashley Wilkes, the neighbour she secretly loves, is to marry his cousin Melanie Hamilton, and meets Rhett Butler. Mitchell received the Pulitzer Prize for Fiction for the book in 1937, and it was adapted into the 1939 film of the same name. It remains a controversial reference point for later writers of the South, both Black and white.`,
  },
  7860: {
    slug: 'blackout',
    source: 'https://en.wikipedia.org/wiki/Blackout_(young_adult_novel)',
    text: `A young adult novel written jointly by Dhonielle Clayton, Tiffany D. Jackson, Nic Stone, Angie Thomas, Ashley Woodfolk and Nicola Yoon, released in June 2021. It consists of six interlinked stories about Black teenagers and love, all set on a single day when a summer heatwave causes a power cut across New York City. Among the thirteen teenagers it follows are two exes who have to put their rivalry aside to walk from Manhattan to a block party in Brooklyn, two boys trapped on the subway and best friends stuck in a library. The authors have said they wanted to write a book about Black love and joy rather than about police brutality.`,
  },
  7945: {
    slug: 'the-vanquishers',
    source: 'https://www.kirkusreviews.com/book-reviews/kalynn-bayron/the-vanquishers/',
    text: `The first book in a middle-grade fantasy series by Kalynn Bayron. Malika "Boog" Wilson and her friends Cedrick and Jules are sixth graders at Victor Garcia Middle School, in a community that marks the defeat of the last hive of vampires with Vanquisher Appreciation Week. Boog's parents are among the few who still take precautions against the vampires coming back, which embarrasses her. The three friends take in Aaron, a new student from Colorado, and grow suspicious of the new guidance counsellor, Mr. Rupert, who seems too interested in their group. When Aaron disappears during a school fundraiser at the Royal Roller Rink, the search for him reveals how deeply Boog's parents were involved the last time vampires were a threat. The main characters are cued as Black and Latine; Jules uses they/them pronouns and Cedrick has two dads.`,
  },
  8888: {
    slug: 'final-appeal',
    source: 'https://www.scottoline.com/books/standalone/final-appeal/',
    text: `Lisa Scottoline's second novel, a work of suspense set in Philadelphia and told in the first person. Grace Rossi, a lawyer starting over after a divorce, takes a part-time job as a law clerk to a federal judge and finds herself assigned to a death penalty appeal. She begins an affair with her boss, the Chief Judge, who is then found dead in what appears to be a suicide. As Grace looks for the truth about his death, she uncovers a trail of bribery, judicial misconduct and corruption that had defeated the FBI.`,
  },
  9415: {
    slug: 'the-center-of-everything',
    source: 'https://www.kirkusreviews.com/book-reviews/laura-moriarty/the-center-of-everything/',
    text: `Laura Moriarty's first novel, set in Kerrville, Kansas, during the Reagan era. Ten-year-old Evelyn Bucknow is the daughter of Tina, a single mother on welfare. Evelyn's grandfather, a Vietnam veteran, has disowned Tina, and her grandmother Eileen, an Evangelical and an admirer of Reagan, does not believe Tina will get to heaven. Evelyn's fourth-grade classmates taunt her for being poor and fatherless, yet she is at the top of her class and wins the science prize over the town's rich girl. Her neighbour and first love, Travis Rowley, falls for her new friend Deena, and Tina becomes pregnant by her married boss, who leaves town; the baby has an intellectual disability. Through all of it Evelyn relies on her intelligence as the way out of her mother's circumstances.`,
  },
  9474: {
    slug: 'the-true-and-outstanding-adventures-of-the-hunt-sisters',
    source: 'https://www.publishersweekly.com/9780316735025',
    text: `Elisabeth Robinson's first novel is told in letters and covers one year in the life of Olivia Hunt, a 34-year-old film producer whose career is struggling. As the book opens she learns that her younger sister Madeline, recently married and settled in the sisters' Ohio hometown, has leukaemia. Olivia flies back and forth between California and Ohio while trying to put together a big-budget film of Don Quixote, and in long letters to friends and family she reflects on the choices she has made. She and her ex-boyfriend Michael, a painter in New Mexico, still love each other but have both put their careers first. When the film finally gets going, she leaves to shoot in Spain. The sisters' mother, a children's book writer, and their father, a retired attorney and an alcoholic, also figure in the story.`,
  },
  10009: {
    slug: 'the-truth-about-sexual-behavior-and-unplanned-pregnancy',
    source: 'https://archive.org/details/truthaboutsexual0000howa',
    text: `A reference book for teenagers in the Facts On File series The Truth About, whose A-to-Z volumes set out to cover issues affecting teens in a straightforward and nonjudgmental way. After an opening section on risk-taking, alphabetical entries deal with, among other subjects, abortion, contraceptives, dating, conception, pregnancy and childbirth, prenatal care, teenage pregnancy and its prevention, drugs, alcohol and sex, sexual orientation, gender identity, sexually transmitted diseases, sex and the law, sexual predators and sexual violence. Recurring features are headed "Q & A", "Teens Speak" and "Fact or Fiction?", and the volume closes with hotlines and help sites. The first edition appeared in 2005 with Mark J. Kittleson as general editor; the contents described here are those of the revised 2009 edition by Elissa Howard-Barr.`,
  },
  12693: {
    slug: 'the-multiorgasmic-man',
    source: 'https://harpercollins.com.au/products/9780722533253',
    text: `A sexual self-help guide for men by Mantak Chia and Douglas Abrams Arava, based on Taoist principles. It explains physical and psychological techniques which, the authors say, allow men of all ages to have multiple orgasms and to widen their range of sexual experience. Its sections cover yin and yang in sexuality and the role of sexual energy, ways of building up that energy to prolong pleasure, how to become multi-orgasmic, solutions to sexual problems, and lovemaking in later life. The book also argues that the practice improves general physical and emotional fitness.`,
  },
  17605: {
    slug: 'the-love-curse-of-melody-mcintyre',
    source: 'https://www.kirkusreviews.com/book-reviews/robin-talley/the-love-curse-of-melody-mcintyre/',
    text: `A young adult novel by Robin Talley set in the performing arts department of Beaconville High School, which believes in curses. Ever since two disastrous productions of Macbeth, one of which burned the building down in 1906, cast and crew have followed every theatre superstition and invented a new one for each show. Melody, known as Mel, is the stage manager; during her first full show in the job her girlfriend breaks up with her in public in the middle of the play. Told by the crew that her love life sets off a curse, Mel agrees that the superstition for the spring musical, Les Misérables, will be that she does not fall in love, and then she starts talking to Odile, one of its stars. Mel is bisexual and Odile is questioning her identity. The book is laid out like a play, with a prologue, scenes and an epilogue.`,
  },
  18924: {
    slug: 'faith-ringgold',
    source: 'https://catalog.library.loudoun.gov/?resourceid=12149638&section=resource',
    text: `A short illustrated biography for children of the African American artist Faith Ringgold, written and illustrated by Mike Venezia for the series Getting to Know the World's Greatest Artists. It presents Ringgold as the creator of the painted story quilt, an art form that combines oral history with colourful paintings on quilted fabric and canvas. The book has 32 pages and was published by Children's Press.`,
  },
  1066: {
    slug: 'the-tale-of-steven',
    source: 'https://www.abramsbooks.com/product/steven-universe-the-tale-of-steven_9781683358312/',
    text: `A picture book by Rebecca Sugar, the creator of the animated series Steven Universe, illustrated by Elle Michalka and Angie Wang and published in 2019. It is the official adaptation of "Change Your Mind", the hour-long special that Cartoon Network aired that year and that brought Pink Diamond's storyline to its conclusion. A companion to the series in the style of the earlier book The Answer, it tells of Pink Diamond's escape from Homeworld, Rose Quartz's life on Earth and the creation of Steven Universe, and it does so in an interactive format that presents the events from several conflicting points of view.`,
  },
  24454: {
    slug: 'behind-my-eyes',
    source: 'https://en.wikipedia.org/wiki/Behind_My_Eyes',
    text: `A poetry collection by Li-Young Lee, published in 2008 and written while he was living in Chicago. Many of the poems invoke the Christian God, addressing him directly or assuming his presence in the background; Lee has said he wanted "deeper arguments with God, deeper encounters with God". In "Virtues of a Boring Husband" a husband talks to his wife to help her fall asleep, and "God Seeks a Destiny" draws on a childhood memory of climbing a tree and watching his father through a window of the house. Reviewers also noted the poems about immigrants and refugees and about the political terror in Lee's family history.`,
  },
  24846: {
    slug: 'zenith',
    source: 'https://openlibrary.org/works/OL19728124W',
    text: `A science fiction novel by Sasha Alsberg and Lindsay Cummings, the first book of the Androma Saga. Androma Racella is known across the Mirabel Galaxy as the Bloody Baroness, a powerful mercenary; to the all-girl crew of her glass starship, the Marauder, she is Andi, their friend and leader. When a routine mission goes wrong, the crew find themselves at the mercy of a bounty hunter from Andi's past. Elsewhere in the galaxy, on the planet Xen Ptera, a ruler waits to take revenge for the destruction of her people, with a plan that would tear Mirabel in two. The journey that follows could restore order to the ship or start a war.`,
  },
  25615: {
    slug: 'an-honest-president-the-life-and-presidencies-of-grover-cleveland',
    source: 'https://openlibrary.org/works/OL34974W',
    text: `A biography of Grover Cleveland by H. Paul Jeffers. Cleveland made his name as mayor of Buffalo, won the governorship of New York by a landslide and became the first Democrat elected president after the Civil War; he served two non-consecutive terms. Jeffers presents him as a reformer and an enemy of political machines who joined Theodore Roosevelt in fighting party bosses, vetoed bills he regarded as raids on the Treasury, defended the Monroe Doctrine while resisting American imperialism, and stood his ground against Wall Street in an era of big business. The book also covers the scandal and the gossip in the press that accompanied his time in office.`,
  },
  26230: {
    slug: 'the-arsonists-city',
    source: 'https://en.wikipedia.org/wiki/The_Arsonists%27_City',
    text: `Hala Alyan's second novel follows the Nasr family. After his father's death Idris Nasr, now the head of the family, decides to sell the house in Beirut where he grew up. His wife Mazna dislikes the house for the memories it holds of her youth and of Zakaria, Idris's childhood friend, yet she asks their children to help stop the sale. The children grew up in the United States and have struggled to find their place there; the youngest, Naj, has moved back to Beirut despite having to stay closeted there. When the family gathers at the house to hold a service for Idris's father, the story turns to the years of the civil war and to what happened between Mazna, Zakaria and Idris. The novel moves between past and present to show how war and family secrets are handed down from parents to children.`,
  },
  26938: {
    slug: 'a-reaper-at-the-gates-bk-3',
    source: 'https://en.wikipedia.org/wiki/A_Reaper_at_the_Gates',
    text: `The third novel in Sabaa Tahir's young adult fantasy series An Ember in the Ashes, published in 2018 and told in the first person by three alternating narrators. Laia, a Scholar, has realised that to save her people she must defeat the Nightbringer, an ancient jinn set on destroying them. Elias, now the Soul Catcher, is bound to the forest called the Waiting Place, where he passes ghosts on to the next world; his ties to the living, and to Laia above all, put that task at risk. In the capital, Antium, Helene Aquilla, the Blood Shrike, tries to keep her sister Livia safe from Livia's husband, Emperor Marcus, and to bring down both him and the Commandant, Keris Veturia, who is growing more powerful.`,
  },
  27129: {
    slug: 'death-note-vol-7-zero',
    source: 'https://openlibrary.org/works/OL8756323W',
    text: `The seventh volume of the manga Death Note, written by Tsugumi Ohba and illustrated by Takeshi Obata. After a high-speed chase, Light and the task force catch the newest Kira. Light gets back his Death Note and with it his memories, and the plans he laid before he went into confinement now come to light one by one. By manipulating both humans and Shinigami he reaches the strongest position he has yet held, until a new threat appears and he faces an attack on two fronts.`,
  },
  665: {
    slug: 'sexual-ethics-forel',
    source: 'https://www.gutenberg.org/ebooks/71898',
    text: `A short treatise by the Swiss psychiatrist August Forel, translated from the German by Ashley Dukes and published in London in 1908 with an introduction by C. W. Saleeby, who calls it the gist of Forel's larger work The Sexual Question. The first part deals with ethics in general and rejects both Kant's categorical imperative and religious commandments as its foundation; the second applies this to sexual life. Forel holds that sexual desire is in itself neither moral nor immoral and should be judged by whether it benefits or harms the individual, society and future generations. He condemns prostitution and marriage for money, defends contraception, and argues for the equality of husband and wife before the law and for easy divorce. He classes homosexuality as a perversion but calls it comparatively harmless between adults and criticises the laws that punish it. The book is also openly eugenic: Forel wants people he considers unfit to be kept from having children.`,
  },
}

/** Other fields corrected from the same sources. `from` is the value the row must still have. */
const FIELD_FIXES: { id: number; column: string; from: unknown; to: unknown; why: string }[] = [
  { id: 7860, column: 'first_published_year', from: 2019, to: 2021, why: 'Wikipedia: released on June 22, 2021' },
  { id: 25615, column: 'first_published_year', from: null, to: 2000, why: 'Open Library OL34974W: first published 2000' },
  { id: 27129, column: 'first_published_year', from: null, to: 2005, why: 'Open Library OL8756323W: first published 2005' },
  // #665 Sexual Ethics — detach from Reich's The Sexual Revolution
  { id: 665, column: 'openlibrary_work_id', from: 'OL1992673W', to: 'OL44694219W', why: 'OL1992673W is Reich, Die Sexualität im Kulturkampf; OL44694219W is Forel, Sexual ethics (The New Age Press, 1908)' },
  { id: 665, column: 'isbn13', from: '9780671787653', to: null, why: 'ISBN of the 1975 Pocket edition of Reich, The Sexual Revolution' },
  { id: 665, column: 'isbn_status', from: 'valid', to: 'not_found', why: 'a 1908 edition has no ISBN' },
  { id: 665, column: 'gutenberg_id', from: null, to: 71898, why: 'Project Gutenberg ebook 71898 is this edition' },
  { id: 665, column: 'gutenberg_status', from: 'not_found', to: 'valid', why: 'see gutenberg_id' },
  // #1066 The Tale of Steven — detach from Conrad's The Secret Agent
  { id: 1066, column: 'isbn13', from: '9781425050337', to: '9781419741487', why: 'old ISBN is The Secret Agent (ReadHowYouWant, 2006); new one is the Abrams 2019 edition (Open Library OL20792097W)' },
  { id: 1066, column: 'openlibrary_work_id', from: null, to: 'OL20792097W', why: 'Open Library work for The Tale of Steven' },
  { id: 1066, column: 'cover_url', from: 'https://covers.openlibrary.org/b/id/8239401-L.jpg', to: 'https://covers.openlibrary.org/b/id/14320041-L.jpg', why: 'old cover is the Penguin edition of The Secret Agent; new cover checked by eye' },
  { id: 1066, column: 'first_published_year', from: 2022, to: 2019, why: 'Abrams, 2019' },
  { id: 1066, column: 'genres', from: ['political-fiction', 'thriller'], to: ['picture-book', 'children'], why: 'genres belonged to The Secret Agent' },
]

/** #1066 was filed under "Anonymous"; the author is Rebecca Sugar. */
const AUTHOR_FIX = { bookId: 1066, fromSlug: 'anonymous', toSlug: 'rebecca-sugar', toName: 'Rebecca Sugar' }

// Lower-case you/your only: a title such as "Change Your Mind" is not an address to the reader.
const BANNED = /\b([Bb]estsell\w*|[Bb]est-sell\w*|acclaimed|award-winning|beloved|stunning|unforgettable|gripping|must-read|perfect for|fans of|you|your)\b/
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

async function main() {
  const APPLY = isApply()
  const pg = newPgClient()
  await pg.connect()
  try {
    for (const [id, rw] of Object.entries(REWRITES)) {
      if (rw.text.length < 250 || rw.text.length > 1000) throw new Error(`#${id}: ${rw.text.length} chars is outside 250–1000`)
      if (/[*_#<>]|\n/.test(rw.text)) throw new Error(`#${id}: markup or line break in text`)
      const m = rw.text.match(BANNED)
      if (m) throw new Error(`#${id}: sales word "${m[0]}"`)
    }

    const ids = Object.keys(REWRITES).map(Number)
    const fixCols = [...new Set(FIELD_FIXES.map(f => f.column))]
    const rows = (await pg.query(
      `select id, slug, title, description_book, description_source_type, description_source_url, ai_drafted, ${fixCols.join(', ')} from books where id = any($1) order by id`, [ids],
    )).rows as Record<string, unknown>[]
    if (rows.length !== ids.length) throw new Error(`expected ${ids.length} books, found ${rows.length}`)
    const byId = new Map(rows.map(r => [Number(r.id), r]))

    console.log('── descriptions')
    const textChanges: { id: number; slug: string; text: string; source: string; old: string }[] = []
    for (const id of ids) {
      const b = byId.get(id)!
      const rw = REWRITES[id]
      if (b.slug !== rw.slug) throw new Error(`#${id}: slug is ${b.slug}, expected ${rw.slug}`)
      const old = (b.description_book as string | null) ?? ''
      if (old === rw.text && b.description_source_type === 'llm_grounded_single' && b.description_source_url === rw.source) { console.log(`  = #${id} ${b.slug}: already written`); continue }
      console.log(`  ~ #${id} ${b.slug}: ${old.length} → ${rw.text.length} chars [${b.description_source_type} → llm_grounded_single] ${rw.source}`)
      textChanges.push({ id, slug: rw.slug, text: rw.text, source: rw.source, old })
    }

    console.log('── other fields')
    const fieldChanges: typeof FIELD_FIXES = []
    for (const f of FIELD_FIXES) {
      const cur = byId.get(f.id)?.[f.column]
      if (same(cur, f.to)) { console.log(`  = #${f.id} ${f.column}: already ${JSON.stringify(f.to)}`); continue }
      if (!same(cur, f.from)) throw new Error(`#${f.id} ${f.column}: is ${JSON.stringify(cur)}, expected ${JSON.stringify(f.from)}`)
      console.log(`  ~ #${f.id} ${f.column}: ${JSON.stringify(f.from)} → ${JSON.stringify(f.to)} (${f.why})`)
      fieldChanges.push(f)
    }
    const clash = (await pg.query(
      `select id, slug from books where id <> all($1) and (isbn13 = any($2) or openlibrary_work_id = any($3) or gutenberg_id = any($4))`,
      [ids, FIELD_FIXES.filter(f => f.column === 'isbn13' && f.to).map(f => f.to), FIELD_FIXES.filter(f => f.column === 'openlibrary_work_id').map(f => f.to), FIELD_FIXES.filter(f => f.column === 'gutenberg_id').map(f => f.to)],
    )).rows
    if (clash.length) throw new Error(`another book already holds one of the new identifiers: ${JSON.stringify(clash)}`)

    console.log('── author')
    const links = (await pg.query(
      `select a.id, a.slug, ba.role from book_authors ba join authors a on a.id = ba.author_id where ba.book_id = $1`, [AUTHOR_FIX.bookId],
    )).rows as { id: string; slug: string; role: string }[]
    const authorDone = links.length === 1 && links[0].slug === AUTHOR_FIX.toSlug
    if (!authorDone && !(links.length === 1 && links[0].slug === AUTHOR_FIX.fromSlug)) throw new Error(`#${AUTHOR_FIX.bookId}: unexpected authors ${JSON.stringify(links)}`)
    const existing = (await pg.query(`select id from authors where slug = $1`, [AUTHOR_FIX.toSlug])).rows[0]?.id as string | undefined
    console.log(authorDone ? `  = #${AUTHOR_FIX.bookId}: already ${AUTHOR_FIX.toSlug}` : `  ~ #${AUTHOR_FIX.bookId}: ${AUTHOR_FIX.fromSlug} → ${AUTHOR_FIX.toSlug} (${existing ? `existing author #${existing}` : 'new author row'})`)

    const total = textChanges.length + fieldChanges.length + (authorDone ? 0 : 1)
    if (!APPLY) { console.log(`\n  dry-run — ${textChanges.length} descriptions, ${fieldChanges.length} other fields and ${authorDone ? 0 : 1} author link would change. Re-run with --apply.`); return }
    if (total === 0) { console.log('\n  nothing to do'); return }

    await fs.writeFile(BACKUP, JSON.stringify({ note: 'Pre-change values.', books: rows, authorLinks: { bookId: AUTHOR_FIX.bookId, links } }, null, 1), { flag: 'wx' })
    console.log(`\n  backup → ${BACKUP}`)

    await pg.query('BEGIN')
    try {
      let n = 0
      for (const c of textChanges) {
        // The old text is part of the condition, so a concurrent edit is never overwritten.
        const r = await pg.query(
          `update books set description_book = $2, description_source_type = 'llm_grounded_single', description_source_url = $3, ai_drafted = true where id = $1 and coalesce(description_book, '') = $4`,
          [c.id, c.text, c.source, c.old],
        )
        n += r.rowCount ?? 0
      }
      if (n !== textChanges.length) throw new Error(`descriptions: ${n}/${textChanges.length} rows`)
      let m = 0
      for (const f of fieldChanges) {
        const r = await pg.query(`update books set ${f.column} = $2 where id = $1 and ${f.column} is not distinct from $3`, [f.id, f.to, f.from])
        m += r.rowCount ?? 0
      }
      if (m !== fieldChanges.length) throw new Error(`fields: ${m}/${fieldChanges.length} rows`)
      if (!authorDone) {
        const to = existing ?? (await pg.query(`insert into authors (slug, display_name) values ($1, $2) returning id`, [AUTHOR_FIX.toSlug, AUTHOR_FIX.toName])).rows[0].id
        const r = await pg.query(`update book_authors set author_id = $2 where book_id = $1 and author_id = $3`, [AUTHOR_FIX.bookId, to, links[0].id])
        if (r.rowCount !== 1) throw new Error(`author link: ${r.rowCount} rows`)
      }
      await pg.query('COMMIT')
      console.log(`  ✓ ${n} descriptions, ${m} other fields, ${authorDone ? 0 : 1} author link`)
    } catch (e) { await pg.query('ROLLBACK'); throw e }

    if (!authorDone) {
      try { await pg.query('select refresh_all_materialized_views()'); console.log('  materialized views refreshed') } catch (e) { console.log('  MV refresh skipped:', (e as Error).message) }
    }
    const slugs = [...new Set([...textChanges.map(c => c.slug), ...fieldChanges.map(f => String(byId.get(f.id)!.slug))])]
    await bustChangedPages({ bookSlugs: slugs, authorSlugs: authorDone ? [] : [AUTHOR_FIX.fromSlug, AUTHOR_FIX.toSlug] })
  } finally { await pg.end() }
}

main().catch(e => { console.error(e); process.exit(1) })
