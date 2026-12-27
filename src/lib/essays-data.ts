// Single source of truth for essay metadata.
// Used by /essays index, "More essays" footers, sitemap, and (future) RSS.
// Add a new essay here AND create src/app/essays/<slug>/page.tsx using <EssayLayout>.

export type Essay = {
  slug: string                  // Stable identifier. For new essays this is also the URL segment.
  href: string                  // Where the essay actually lives. Legacy essays keep their flat URL.
  title: string                 // Used for nav, cards, og:title fallback.
  dek: string                   // Short standfirst shown on cards and in the hero.
  publishedAt: string           // ISO date (YYYY-MM-DD). Used for sorting and og:article meta.
  updatedAt?: string            // ISO date of the last substantive revision (JSON-LD dateModified). Omit = never revised.
  readingTimeMin: number        // Manually set. Roughly words / 200, rounded up.
  relatedBookSlugs: string[]    // Curated. Looked up in books table by EssayRelatedBooks.
  draft?: boolean               // If true, hidden from index/footer/sitemap.
}

export const ESSAYS: Essay[] = [
  {
    slug: 'banned-books-made-into-movies',
    href: '/essays/banned-books-made-into-movies',
    title: 'Banned twice: what happened when the most-banned books became films',
    dek: 'Fourteen of the twenty most widely banned books in this catalogue became films or series. Ten of those were banned, refused or pulled somewhere too. The trailers, the sources, and what the authors, directors and actors said about it, plus the six books nobody has filmed, including the two at the top of the list.',
    publishedAt: '2026-12-20',
    readingTimeMin: 17,
    relatedBookSlugs: ['the-satanic-verses', 'lolita', 'lady-chatterleys-lover', 'all-quiet-on-the-western-front', 'ulysses', 'the-da-vinci-code'],
  },
  {
    slug: 'when-a-list-becomes-a-warning-label',
    href: '/essays/when-a-list-becomes-a-warning-label',
    title: 'When a banned-books list becomes a warning label',
    dek: 'AI tools can help schools and campaigners pick books for review. But what happens when a record of past censorship becomes a reason to scrutinise the next book? On Mason City, the new scanners, and the paradox of keeping an open archive of bans.',
    publishedAt: '2026-11-16',
    readingTimeMin: 10,
    relatedBookSlugs: ['maus', 'the-handmaids-tale', 'the-color-purple', 'beloved', 'gender-queer'],
  },
  {
    slug: 'censorship-without-a-list',
    href: '/essays/censorship-without-a-list',
    title: 'Censorship without a list',
    dek: 'We found no public, comprehensive list of books banned in East Germany (the GDR, the DDR) after 1953. The evidence sits in print-permit decisions, publishing files and books stopped on the way to the shop. How we built a sourced catalogue of 61 books by hand, where we looked, what we left out, and the patterns in what we found.',
    publishedAt: '2026-11-13',
    readingTimeMin: 9,
    relatedBookSlugs: ['rummelplatz', 'collin', '5-tage-im-juni', 'nachdenken-uber-christa-t', 'horns-ende', '1984'],
  },
  {
    slug: 'forbidden-library',
    href: '/essays/forbidden-library',
    title: 'The forbidden library',
    dek: 'Media artist Evgeniy Afonin turned this catalogue’s open data into a coil of barbed wire whose barbs are banned books, and over 100,000 people watched. On the artist, the five-line caption that says what the data cannot, and why the thinnest barbs are the most telling.',
    publishedAt: '2026-10-27',
    updatedAt: '2026-10-29',   // artist's correction: barbs, not rings
    readingTimeMin: 6,
    relatedBookSlugs: ['the-satanic-verses', 'lady-chatterleys-lover', '1984', 'lolita', 'tropic-of-cancer', 'animal-farm'],
  },
  {
    slug: 'the-librarians',
    href: '/essays/the-librarians',
    title: 'Looking for the arrested librarian',
    dek: 'A viral clip about Kim A. Snyder’s documentary The Librarians says librarians are being arrested for defending books. No such case could be confirmed — and what is actually happening to them is harder to wave away. On the film, the cartoon mouse with no clothes, and why precision is the censor’s enemy.',
    publishedAt: '2026-07-16',
    updatedAt: '2026-12-26',
    readingTimeMin: 7,
    relatedBookSlugs: ['maus', 'gender-queer', 'all-boys-arent-blue', 'the-bluest-eye', 'looking-for-alaska', 'the-diary-of-a-young-girl'],
  },
  {
    slug: 'who-hates-beetles',
    href: '/essays/who-hates-beetles',
    title: 'Who hates beetles?',
    dek: 'Banning a novel polices a feeling. Banning a book of facts polices reality itself. What a children’s book about insects — pulled from Florida school libraries — reveals about a censorship movement that no longer needs anyone to object.',
    publishedAt: '2026-06-28',
    updatedAt: '2026-12-26',
    readingTimeMin: 7,
    relatedBookSlugs: ['insect', 'gender-queer', 'the-bluest-eye', 'to-kill-a-mockingbird', 'maus', 'and-tango-makes-three'],
  },
  {
    slug: 'the-line-we-pretend-not-to-draw',
    href: '/essays/the-line-we-pretend-not-to-draw',
    title: 'The line we pretend not to draw',
    dek: 'Every school library is already censored — someone always chooses. So the honest fight was never “ban or freedom.” It is who decides, by what standard, and what happens when they get it wrong. Why the line that matters is drawn by process, not by content.',
    publishedAt: '2026-06-16',
    readingTimeMin: 13,
    relatedBookSlugs: ['night', 'the-handmaids-tale', '1984', 'the-bluest-eye', 'the-rape-of-nanking'],
  },
  {
    slug: 'in-whose-name',
    href: '/essays/in-whose-name',
    title: 'In whose name: the reasons people give for banning books',
    dek: 'People who ban a book rarely say they want to hide it — they give a reason, and the reason usually names someone who must be protected. What the catalogue’s reason data reveals about the vocabulary of censorship.',
    publishedAt: '2026-06-03',
    updatedAt: '2026-12-27',   // figures recomputed, plainer prose
    readingTimeMin: 11,
    relatedBookSlugs: ['1984', 'the-satanic-verses', 'the-decameron', 'and-tango-makes-three', 'gender-queer', 'brave-new-world'],
  },
  {
    slug: 'history',
    href: '/history',
    title: 'The long shadow of censorship: a history of banned books',
    dek: 'Censorship is less a tool of control than a confession of fear. A 2,000-year arc, from Qin Shi Huang to school-board challenges.',
    publishedAt: '2025-08-01',
    readingTimeMin: 14,
    relatedBookSlugs: ['1984', 'mein-kampf', 'rights-of-man'],
  },
  {
    slug: 'why-not-amazon',
    href: '/why-not-amazon',
    title: 'Why we don’t link to Amazon',
    dek: 'A platform that quietly removes, restricts, or hides books is shaping access in practice. Here’s why we link elsewhere.',
    publishedAt: '2025-09-12',
    readingTimeMin: 5,
    relatedBookSlugs: ['1984', 'animal-farm'],
  },
  {
    slug: 'what-we-document',
    href: '/essays/what-we-document',
    title: 'What we document — and why that is a choice',
    dek: 'Every catalogue draws a line. What counts as a ban, what doesn’t, and the editorial choices baked into this project.',
    publishedAt: '2026-05-07',
    readingTimeMin: 8,
    relatedBookSlugs: ['the-satanic-verses', 'mein-kampf', 'lolita', 'the-turner-diaries', 'the-anarchist-cookbook'],
  },
  {
    slug: 'forbidden-knowledge-iceberg',
    href: '/essays/forbidden-knowledge-iceberg',
    title: 'Why “forbidden knowledge” iceberg lists collapse important distinctions',
    dek: 'Banned, suppressed, esoteric, and dangerous get bundled into one viral pyramid. The categories matter — here’s why.',
    publishedAt: '2026-05-07',
    readingTimeMin: 8,
    relatedBookSlugs: ['the-gulag-archipelago', 'the-satanic-verses', 'the-diary-of-a-young-girl', 'mein-kampf', 'the-turner-diaries', 'the-anarchist-cookbook'],
  },
  {
    slug: 'the-grey-zone',
    href: '/essays/the-grey-zone',
    title: 'The grey zone where censorship debates actually live',
    dek: 'A Belgian school removed a Dutch graphic novel after one parent complained — and the author of the book agrees with the decision. The case is not censorship. It is the messier conversation about institutional responsibility that sits underneath every reading list.',
    publishedAt: '2026-05-10',
    readingTimeMin: 5,
    relatedBookSlugs: ['gender-queer', 'maus', 'fun-home', 'this-one-summer', 'looking-for-alaska', 'the-perks-of-being-a-wallflower'],
  },
  {
    slug: 'first-amendment-paradox',
    href: '/essays/first-amendment-paradox',
    title: 'The First Amendment paradox: when “free speech” is invoked to remove books from schools',
    dek: 'Some of the loudest invocations of “free speech” come from a movement that has sought to remove thousands of books from US school libraries. The contradiction is not incidental — it is the argument. A look at how the rhetoric collides with the First Amendment doctrine it claims to uphold.',
    publishedAt: '2026-05-24',
    updatedAt: '2026-12-27',   // Pico: no majority; no precedential weight in the Fifth Circuit
    readingTimeMin: 12,
    relatedBookSlugs: ['slaughterhouse-five', 'gender-queer', 'all-boys-arent-blue', 'beloved', 'the-bluest-eye', 'looking-for-alaska'],
  },
  {
    slug: 'one-in-ten',
    href: '/essays/one-in-ten',
    title: 'One in ten: the disabled kids disappearing from the shelf',
    dek: 'One in ten books pulled from US schools last year featured a character who is disabled or neurodivergent. Most were not banned for it — the disabled child was collateral in a ban aimed elsewhere. A few had nothing anyone could name. During Disability Pride Month, what goes missing either way.',
    publishedAt: '2026-07-09',
    readingTimeMin: 5,
    relatedBookSlugs: ['a-boy-called-bat', 'out-of-my-mind', 'wonder', 'handle-with-care', 'everything-everything', 'to-kill-a-mockingbird', 'push', 'laughing-at-my-nightmare', 'one-for-all', 'the-invisible-life-of-ivan-isaenko'],
  },
]

export function publishedEssays(): Essay[] {
  return ESSAYS.filter(e => !e.draft).sort((a, b) =>
    a.publishedAt < b.publishedAt ? 1 : a.publishedAt > b.publishedAt ? -1 : 0
  )
}

export function essayBySlug(slug: string): Essay | undefined {
  return ESSAYS.find(e => e.slug === slug)
}

export function otherEssays(currentSlug: string, limit = 3): Essay[] {
  return publishedEssays().filter(e => e.slug !== currentSlug).slice(0, limit)
}

// <meta description> for an essay. The dek is editorial (up to ~300 chars)
// and gets truncated mid-sentence in SERPs (~155 chars visible); this takes
// whole sentences from the dek up to 155 chars, falling back to a hard cut.
export function essayMetaDescription(e: Essay): string {
  const MAX = 155
  if (e.dek.length <= MAX) return e.dek
  const sentences = e.dek.match(/[^.!?]+[.!?]+(\s|$)/g) ?? []
  let out = ''
  for (const sent of sentences) {
    if ((out + sent).trim().length > MAX) break
    out += sent
  }
  out = out.trim()
  return out.length >= 60 ? out : e.dek.slice(0, MAX - 1).trimEnd() + '…'
}
