// Free guides by other organisations for the books in the Reading Club.
//
// Our own guides cover the ban record and questions grounded in it. Publishers,
// libraries and the Unite Against Book Bans coalition publish material we do
// not: chapter-by-chapter teaching guides, author interviews, and "book
// résumés" (reviews, awards, age range and the outcome of past challenges,
// written for people defending a title before a school board).
//
// Every URL here was loaded and matched to its title on 2026-12-20. Keyed by
// books.slug. Add an entry only after opening the page yourself: publisher
// guide URLs break silently when the book id or ISBN in the path changes.

export type ReadingClubResource = {
  /** What it is, e.g. "Reader's guide". */
  label: string
  /** Who publishes it. */
  by: string
  url: string
}

const RESUME = 'Book résumé'
const UABB = 'Unite Against Book Bans'
const PRH = 'Penguin Random House'
const resume = (path: string): ReadingClubResource => ({
  label: RESUME,
  by: UABB,
  url: `https://bookresumes.uniteagainstbookbans.org/${path}/`,
})
const prh = (label: string, path: string): ReadingClubResource => ({
  label,
  by: PRH,
  url: `https://www.penguinrandomhouse.com/books/${path}`,
})

const RESOURCES: Record<string, ReadingClubResource[]> = {
  '1984': [prh("Reader's guide", '326569/1984-by-george-orwell/9780452284234/readers-guide/')],
  'animal-farm': [
    prh("Reader's guide", '327220/animal-farm-by-george-orwell-with-a-foreword-by-ann-patchett-and-a-new-introduction-by-tea-obreht/readers-guide/'),
  ],
  'the-handmaids-tale': [
    prh("Reader's guide", '557793/the-handmaids-tale-movie-tie-in-by-margaret-atwood/9780525435006/readers-guide/'),
    resume('the-handmaids-tale'),
  ],
  'the-trial': [prh("Teacher's guide", '89257/the-trial-by-franz-kafka/9780805209990/teachers-guide/')],
  'the-picture-of-dorian-gray': [
    {
      label: 'Book-club discussion sheet',
      by: 'Colorado State Library',
      url: 'https://www.coloradovirtuallibrary.org/wp-content/uploads/2024/11/Picture-of-Dorian-Gray-Discussion-Questions-Branded-Accessible.pdf',
    },
  ],
  lolita: [prh("Reader's guide", '119445/lolita-by-vladimir-nabokov-introduction-by-martin-amis/9780679410430/readers-guide/')],
  'all-quiet-on-the-western-front': [
    prh("Teacher's guide", '140301/all-quiet-on-the-western-front-by-erich-maria-remarque-introduction-by-sebastian-faulks/9780593688670/teachers-guide/'),
  ],
  persepolis: [prh("Teacher's guide", '160890/persepolis-by-marjane-satrapi/teachers-guide'), resume('persepolis')],
  maus: [
    prh("Teacher's guide", '171060/maus-i-a-survivors-tale-by-art-spiegelman/9780394747231/teachers-guide/'),
    resume('maus-a-survivors-tale'),
  ],
  'sold-patricia-mccormick': [
    {
      label: 'Discussion guide with author interview',
      by: 'the publisher, on the author\'s site',
      url: 'https://www.patriciamccormick.com/_files/ugd/ea2dd3_421491b266d945b1ab614ebb8cebaf81.pdf',
    },
    resume('sold-2'),
  ],
  'the-perks-of-being-a-wallflower': [
    {
      label: 'Discussion guide',
      by: 'AdLit (WETA)',
      url: 'https://www.adlit.org/books-and-authors/reading-discussion-guides/perks-being-wallflower-stephen-chbosky',
    },
    resume('the-perks-of-being-a-wallflower'),
  ],
  'gender-queer': [
    {
      label: 'Teaching guide',
      by: 'Boston University Center for Educating Critically',
      url: 'https://sites.bu.edu/centerforeducatingcritically/resources/book-guides/gender-queer/',
    },
    resume('gender-queer-a-memoir'),
  ],
  'last-night-at-the-telegraph-club': [
    prh("Teacher's guide", '565819/last-night-at-the-telegraph-club-by-malinda-lo/9780525555254/teachers-guide/'),
    resume('last-night-at-the-telegraph-club-by-malinda-lo-fiction-young-adult'),
  ],
  'looking-for-alaska': [
    prh("Reader's guide with author Q&A", '292717/looking-for-alaska-by-john-green/9780593109069/readers-guide/'),
    resume('looking-for-alaska-by-john-green-fiction-young-adult'),
  ],
  'a-clockwork-orange': [
    {
      label: 'Background: the novel, the film, the invented slang',
      by: 'International Anthony Burgess Foundation',
      url: 'https://www.anthonyburgess.org/a-clockwork-orange/',
    },
  ],
  'and-tango-makes-three': [
    {
      label: 'Philosophy discussion guide for children',
      by: 'Prindle Institute for Ethics',
      url: 'https://www.prindleinstitute.org/books/and-tango-makes-three/',
    },
    resume('and-tango-makes-three'),
  ],
  'the-giver': [prh("Reader's guide", '104094/the-giver-by-lois-lowry/readers-guide/'), resume('the-giver')],
  speak: [
    {
      label: 'Discussion guide',
      by: 'Macmillan, hosted by TeachingBooks',
      url: 'https://school.teachingbooks.net/media/pdf/macmillan/Speak_DG.pdf',
    },
    resume('speak'),
  ],
  'i-know-why-the-caged-bird-sings': [
    prh("Teacher's guide", '3924/i-know-why-the-caged-bird-sings-by-maya-angelou/9780812980028/teachers-guide/'),
    resume('i-know-why-the-caged-bird-sings'),
  ],
  'the-bluest-eye': [
    {
      label: 'Discussion questions',
      by: 'ReadingGroupGuides.com',
      url: 'https://www.readinggroupguides.com/reviews/the-bluest-eye/guide',
    },
    resume('the-bluest-eye'),
  ],
  beloved: [
    prh("Reader's guide", '117647/beloved-by-toni-morrison/9780525659273/readers-guide/'),
    resume('beloved-by-toni-morrison-fiction-adult'),
  ],
  'to-kill-a-mockingbird': [resume('to-kill-a-mockingbird')],
  'the-color-purple': [
    {
      label: "Teacher's guide",
      by: PRH,
      url: 'https://images.penguinrandomhouse.com/promo_image/9780143135692_7734.pdf',
    },
    resume('the-color-purple'),
  ],
  'the-hate-u-give': [
    {
      label: 'Discussion questions',
      by: 'ReadingGroupGuides.com',
      url: 'https://www.readinggroupguides.com/reviews/the-hate-u-give/guide',
    },
    resume('the-hate-u-give'),
  ],
  'the-absolutely-true-diary-of-a-part-time-indian': [
    {
      label: "Educator's guide",
      by: 'Little, Brown',
      url: 'https://www.hachettebookgroup.com/wp-content/uploads/2024/02/HBGSites_LB-School-Library_Education-Guides_Absolutely-True-Diary-of-a-Part-Time-Indian.pdf',
    },
    resume('the-absolutely-true-diary-of-a-part-time-indian'),
  ],
}

export function getReadingClubResources(bookSlug: string | null | undefined): ReadingClubResource[] {
  return bookSlug ? (RESOURCES[bookSlug] ?? []) : []
}
