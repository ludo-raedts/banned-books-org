import type { Metadata } from 'next'
import EssayLayout from '@/components/essay-layout'
import { essayBySlug, essayMetaDescription } from '@/lib/essays-data'
import { buildCitationMeta } from '@/lib/citation-meta'

const essay = essayBySlug('the-grey-zone')!

const NOS_SOURCE_URL =
  'https://nos.nl/artikel/2613565-nederlandse-strip-met-gewelddadige-seksuele-fantasieen-van-leeslijst-belgische-school'

export const metadata: Metadata = {
  title: essay.title,
  description: essayMetaDescription(essay),
  openGraph: {
    title: essay.title,
    description: essayMetaDescription(essay),
    type: 'article',
    // Essays have no per-page card; fall back to the site card so
    // summary_large_image previews are not imageless.
    images: ['https://www.banned-books.org/opengraph-image'],
  },
  alternates: {
    canonical: essay.href,
    types: { 'text/markdown': `${essay.href}.md` },
  },
  robots: essay.draft ? { index: false, follow: true } : undefined,
  other: buildCitationMeta({
    entityType: 'essay',
    title: essay.title,
    url: `https://www.banned-books.org${essay.href}`,
    publicationYear: Number(essay.publishedAt.slice(0, 4)),
    onlineDate: essay.publishedAt,
  }),
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: essay.title,
  description: essay.dek,
  datePublished: essay.publishedAt,
  dateModified: essay.updatedAt ?? essay.publishedAt,
  image: 'https://www.banned-books.org/opengraph-image',
  // Person author (publicly bylined on /about) — a real-authorship signal,
  // deliberately not an anonymous Organization byline.
  author: { '@type': 'Person', name: 'Ludo Raedts', url: 'https://www.banned-books.org/about' },
  publisher: {
    '@type': 'Organization',
    '@id': 'https://www.banned-books.org/#organization',
    name: 'Banned Books',
    logo: { '@type': 'ImageObject', url: 'https://www.banned-books.org/brand/compact-bb.png' },
  },
  mainEntityOfPage: `https://www.banned-books.org${essay.href}`,
}

export default function TheGreyZonePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EssayLayout essay={essay}>
          <p>
            A secondary school in Antwerp{' '}
            <a href={NOS_SOURCE_URL} target="_blank" rel="noopener noreferrer">
              recently removed a graphic novel from its reading list
            </a>{' '}
            after a parent complained about drawings depicting violent sexual
            fantasies. The book is <em>Iedereen op Claudia</em> by Dutch artist
            Sam Peeters, and it had been on the list — a curated selection of
            sixty graphic novels — for three years without a single complaint.
            The list itself was assembled in 2018 by Margreet de Heer, the
            Dutch <em>Stripmaker des Vaderlands</em> (roughly: the national
            comics laureate), alongside other contributors, specifically to
            give schools an alternative to <em>Donald Duck</em> and{' '}
            <em>Suske en Wiske</em> — the long-running Belgian–Dutch
            children&apos;s comic.
          </p>

          <p>
            When I started banned-books.org, I assumed cases like this would
            form the core of the database. They will not, and the reason
            says something about what this database is for.
          </p>

          <p>
            The Antwerp case looks like a banned-book story: a school removed
            a book after a parent asked whether it was suitable for a
            fourteen-year-old. The details are less simple.
          </p>

          <h2>What the author said</h2>

          <p>
            Sam Peeters supports the school&apos;s decision. He calls it a
            great honour that the book is on the list, but he would not put
            it in front of readers under seventeen or eighteen without
            careful guidance from someone who can explain the work. He
            teaches comic design at ArtEZ in Zwolle, and even with his own
            students he insists on context first. The protagonist, he
            explains, becomes obsessed with a girl in his class, and his
            fantasies turn, in his words, &ldquo;horribly toxic&rdquo; and
            violent. Peeters rejects the idea that the drawings are
            pornographic. They are deliberately extreme: a portrait of a sick
            mind, not an invitation to arousal.
          </p>

          <p>
            So the person whose work was removed agrees that it needs
            gatekeeping at this age. What he disputes is that the book itself
            is the problem.
          </p>

          <h2>What the curator said</h2>

          <p>
            De Heer, who put the list together, takes a different view. She
            argues that the school cannot reasonably claim ignorance: the
            accompanying guide states explicitly that obsession and sexuality
            are central themes, and one of the discussion questions asks
            students how they recognise the moment when reality slides into
            fantasy. She does not insist that fourteen-year-olds must read
            this book. Her complaint is that the school failed to do its
            homework before adopting the list, and is now correcting that by
            removing the book instead of teaching it properly.
          </p>

          <p>
            Both of them are arguing about institutional responsibility: how
            well a school prepares, how a reading list is curated, and who
            supervises what happens after a book is chosen.
          </p>

          <h2>Why this case will not enter the database</h2>

          <p>
            The database documents books that were formally banned, challenged,
            or restricted in ways that are publicly verifiable and structurally
            significant — government bans, criminal prohibitions, system-wide
            removals, organised pressure campaigns, library policies that
            affect entire jurisdictions. A single school correcting a
            curatorial oversight, with the author&apos;s own backing, does not
            meet that threshold. If it did, the threshold would mean nothing.
            Every ordinary curriculum decision would count as a ban, and the
            archive would lose the ability to show readers what serious
            censorship actually looks like.
          </p>

          <p>
            Leaving the case out of the database does not mean ignoring it.
            Questions about cultural visibility rarely arrive as dramatic
            confrontations. They arrive as quiet institutional choices by
            people who believe they are acting responsibly, and who often
            are. Schools, publishers, libraries and prize juries make such
            choices all the time. Most are defensible and some are not, and a
            pattern shows only when you compare many of them.
          </p>

          <p>
            Historically, books that were later formally banned often
            disappeared first through smaller decisions of exactly this kind.
            That is worth taking seriously. But treating every removal as a
            step toward censorship turns each editorial judgement into a
            moral panic, and that is a mistake too.
          </p>

          <h2>The grey zone</h2>

          <p>
            What makes the Antwerp case worth writing about is that the
            parent, the school, the curator and the author each took a
            coherent position, partly at odds with the others, on what a
            fourteen-year-old should read at school and under what
            conditions. None of them argued purely in terms of free speech or
            protection from harm. They argued about preparation, context, age
            and supervision.
          </p>

          <p>
            Those questions are worth working through long before anything is
            officially forbidden.
          </p>
      </EssayLayout>
    </>
  )
}
