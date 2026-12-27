import type { Metadata } from 'next'
import Link from '@/components/link'
import EssayLayout from '@/components/essay-layout'
import { essayBySlug, essayMetaDescription } from '@/lib/essays-data'
import { buildCitationMeta } from '@/lib/citation-meta'

const essay = essayBySlug('in-whose-name')!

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

export default function InWhoseNamePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EssayLayout essay={essay}>
          <h2>The reason is the tell</h2>

          <p>
            Few people who remove a book describe themselves as censors. Records of banned books make this plain quickly. A school board says it is shielding fourteen-year-olds from pornography. A government says a memoir threatens public order. A church authority says the faithful must be protected from error.
          </p>

          <p>
            In each case the speaker is protecting someone: a child, a soldier, a believer, the state. Because that justification is offered so reliably, it often tells more about the censor than the book does.
          </p>

          <p>
            This essay is about those justifications: what they are made of, how they cluster, and how their vocabulary differs between the past and the present. Whether they are sincere is a separate question. I can write it because the reasons are recorded here as data.
          </p>

          <h2>What the archive makes of it</h2>

          <p>
            Every restriction recorded on banned-books.org carries one or more <em>reasons</em> from a small fixed list of eleven labels: political, moral, sexual, lgbtq, violence, religious, racial, obscenity, language, drugs and a residual <em>other</em>. Each restriction also has a <em>scope</em>, the place where it happened: a school, a public library, a prison, a national government, a customs desk, a retailer or a church.
          </p>

          <p>
            In late December 2026 the catalogue holds more than 56,000 recorded restrictions, linked to reasons about 97,000 times, covering some 36,000 distinct books that have been banned, challenged or restricted at least once.
          </p>

          <p>
            One note on method, because it changes the numbers that follow. I mostly count <em>distinct books</em>. A title removed by three hundred school districts is three hundred events and one book. Counting events would make the American school wave after 2000 look more than two and a half times as large, and it would drown out much else. When I say a reason covers so many books, I mean distinct titles, each counted once per reason.
          </p>

          <h2>The taxonomy is itself an argument</h2>

          <p>
            Eleven categories is a choice, and one can argue with it. Why is &ldquo;obscenity&rdquo; separate from &ldquo;sexual&rdquo;? Why does &ldquo;moral&rdquo; exist as a catch-all for <em>inappropriate for this age</em>? And why, after a revision I made in 2026, is there no longer a &ldquo;blasphemy&rdquo; label, with its records folded into &ldquo;religious&rdquo;?
          </p>

          <p>
            None of these lines are natural. Another archivist would draw them differently, and some of the disagreements are real. Every count below is a count through my own grid. I cannot claim the grid is neutral. I can show it to you, so that you can disagree with it.
          </p>

          <h2>When reasons stack</h2>

          <p>
            Across the whole catalogue, a little more than half of all restrictions (54 percent) cite a single reason. That average hides two very different records.
          </p>

          <p>
            Before 2000, 95 percent of restrictions carry one reason. From 2000 on, only 28 percent do: the other 72 percent cite two or more, and a few cite as many as eight. Part of this difference is in the sources. A historical list such as the Index of Prohibited Books usually gives us one ground per entry, while modern challenge reports often list several objections side by side.
          </p>

          <p>
            Where reasons do stack, the most common pairs, counted in distinct books, are <em>moral + sexual</em> (3,845 books), <em>moral + violence</em> (2,520), <em>sexual + violence</em> (1,548), <em>lgbtq + moral</em> (1,459) and <em>lgbtq + sexual</em> (1,424).
          </p>

          <p>
            The position of &ldquo;lgbtq&rdquo; is worth a closer look. About two in three restrictions tagged lgbtq are also tagged sexual or moral. Fewer than one in four carry lgbtq alone. One reading is that an objection to a gay character is harder to defend in public than an objection to <em>sexually explicit material unsuitable for minors</em>, so the second is put first. The records show the pairing. They cannot show why it happens.
          </p>

          <p>
            The twentieth century had its own broad label: <em>obscenity</em>. The cases of <Link href="/books/lady-chatterleys-lover">Lady Chatterley&apos;s Lover</Link>, <Link href="/books/lolita">Lolita</Link>, <Link href="/books/tropic-of-cancer">Tropic of Cancer</Link> and <Link href="/books/fanny-hill">Fanny Hill</Link> turned on it. It let a state act against a book without saying which idea in it was the trouble.
          </p>

          <h2>Two shifts across the year-2000 line</h2>

          <p>
            Splitting the catalogue at the year 2000, roughly the line between older state censorship and the present school challenges, shows two changes.
          </p>

          <p>
            <strong>The venue moved from state and church to the school.</strong> Before 2000, the largest scope is national government, with 14,475 distinct books restricted. The church follows with 4,253, nearly all from the Vatican&apos;s Index. Schools account for 89. From 2000 on, government restrictions cover 2,660 distinct books and school restrictions 12,087. In these records, the typical act of censorship today is a district taking a book off a library shelf.
          </p>

          <p>
            <strong>The protected party moved from the state to the child.</strong> Political is the largest reason: 15,491 books, 43 percent of the catalogue. It is mostly a historical one, with 10,589 books before 2000 and 4,150 after. &ldquo;Moral&rdquo; goes the other way, from 660 books to 7,241. &ldquo;Sexual&rdquo; rises from 1,016 to 4,790, violence from 102 to 4,129, and &ldquo;lgbtq&rdquo; from 44 to 2,906.
          </p>

          <p>
            Religious grounds fall from 4,684 books to 1,588, much of that because the records from the Index stop well before 2000. &ldquo;Obscenity&rdquo; slips from 545 to 455. It is a small category in both periods, too small to carry a theory about how legal language changed.
          </p>

          <p>
            These figures also reflect what the catalogue has collected. Its largest holdings are historical state and church lists on one side and recent American school records on the other. Another mix of sources would give other proportions.
          </p>

          <p>
            (The era figures overlap. A book restricted in both periods is counted in each, and some restrictions have no recorded year, so the two numbers do not add up to a reason&apos;s total. Counting events would also read differently: &ldquo;moral&rdquo; is attached to 18,607 restrictions but 7,941 books, &ldquo;lgbtq&rdquo; to 8,825 restrictions but 2,955 books. Most of that gap is the same titles being removed again in district after district.)
          </p>

          <h2>The same reason changes at the border</h2>

          <p>
            A reason belongs to the place that bans a book more than to the book itself. Following one title across countries shows this.
          </p>

          <p>
            The catalogue has 558 books that are restricted in two or more countries with <em>different</em> sets of reasons. <Link href="/books/the-decameron">The Decameron</Link>, Boccaccio&apos;s fourteenth-century story collection, is recorded as <em>obscenity + sexual</em> in the United States, <em>religious + sexual</em> in the Vatican and <em>lgbtq + sexual</em> in Russia. The last of these categories did not exist when the book was written. <Link href="/books/and-tango-makes-three">And Tango Makes Three</Link>, the picture book about two male penguins, is <em>lgbtq + moral</em> in the United States, <em>lgbtq</em> in Singapore and Hong Kong, and <em>moral</em> in Italy, where the stated label leaves out the queer content that prompted the objection. <Link href="/books/brave-new-world">Brave New World</Link> collects seven different reasons across its American cases and usually a single one elsewhere.
          </p>

          <p>
            <Link href="/books/1984">Nineteen Eighty-Four</Link> is recorded as <em>political + violence</em> in the United States and as plain <em>political</em> in China, the USSR, Cuba, Romania, Hungary and Bulgaria. Where the state resembled the one in the novel, one word was enough.
          </p>

          <p>
            <Link href="/books/the-satanic-verses">The Satanic Verses</Link> is a counter-example. It is recorded as religious in 22 countries, and in 20 of them that is the only reason. Some objections do travel unchanged. Among the books banned in several countries, many others do not.
          </p>

          <h2>What the reasons share</h2>

          <p>
            Underneath the eleven labels is one sentence: <em>someone vulnerable must be protected, and I know from what.</em> The political ban protects the state from the citizen. The moral ban protects the child from the adult world. The religious ban protects the believer from doubt.
          </p>

          <p>
            So a censorship record raises a question beyond whether a book is offensive, since almost anything offends someone. It asks who has been judged unable to choose for themselves, and who has taken on the job of choosing for them. The reason is where that claim is put into words, which is why it is worth recording.
          </p>

          <h2>Stated, legal, imputed</h2>

          <p>
            The reason attached to a record is not always one the censor said aloud. Sometimes it is the <em>stated</em> reason, such as a parent&apos;s complaint form. Sometimes it is the <em>legal</em> reason, the statute a customs officer cited. Sometimes it is <em>imputed</em>: inferred from a description of the event, in some cases by an automated classifier that I run over restrictions that arrived without a clear reason. The leftover category &ldquo;other&rdquo; is still large, 5,633 books or about 16 percent of the catalogue. It shows how much resists clean labelling.
          </p>

          <p>
            This limits the analysis. The numbers describe the <em>recorded</em> vocabulary of censorship, what was said, written down or inferred. They do not reveal motives. Keeping the gap between a stated reason and a real one visible is part of the purpose of this project.
          </p>

          <h2>Why cataloguing reasons is worth the trouble</h2>

          <p>
            &ldquo;I am protecting children&rdquo; is hard to argue with. It cannot be disproved, it is often sincere, and it tends to end the conversation.
          </p>

          <p>
            What a catalogue can do is set the sentence beside its other uses. The same kind of protection has been claimed for the state against its citizens, for the church against doubt and for a school library against a picture book about penguins. None of that refutes any single ban. It does let you read the justification across centuries and 120 countries, and judge for yourself whether it is as self-evident as it sounds.
          </p>

          <hr />

          <h2>Sources &amp; method</h2>

          <p>
            All counts come from a single snapshot of the banned-books.org catalogue taken on 27 December 2026. The catalogue keeps growing, so the live counters on the about and methodology pages are authoritative. At snapshot time it held more than 56,000 restriction events across some 36,000 distinct books, linked to reasons about 97,000 times. There are eleven reason labels (political, moral, sexual, lgbtq, violence, religious, racial, obscenity, language, drugs, other), after blasphemy was merged into religious in the 2026 vocabulary revision, and seven scopes. Aggregates use distinct books unless the text says events. Entries that stand for all of an author&apos;s works are left out. The historical and contemporary split is the year 2000.
          </p>

          <p>
            <strong>Reason distribution (distinct books):</strong> political 15,491 (43.0%); moral 7,941 (22.0%); religious 6,281 (17.4%); sexual 5,784 (16.0%); other 5,633 (15.6%); violence 4,208 (11.7%); lgbtq 2,955 (8.2%); racial 2,356 (6.5%); obscenity 1,026 (2.8%); language 970 (2.7%); drugs 391 (1.1%).
          </p>

          <p>
            <strong>Era split (before 2000 / from 2000, distinct books):</strong> political 10,589 / 4,150 · moral 660 / 7,241 · sexual 1,016 / 4,790 · religious 4,684 / 1,588 · lgbtq 44 / 2,906 · violence 102 / 4,129 · obscenity 545 / 455. <strong>Scope by era:</strong> government 14,475 / 2,660 · church 4,253 / 0 · school 89 / 12,087.
          </p>

          <p>
            <strong>Cross-border differences:</strong> 558 books are restricted in two or more countries with differing sets of reasons. The titles named above were checked against their restriction records.
          </p>

          <p>
            Reason classification and source provenance are separate: a restriction can be well sourced and still carry an inferred or coarse reason. Provenance is recorded mainly at the level of the source, including PEN America, the American Library Association, the 1877 and 1938 editions of the Vatican&apos;s Index, Wikipedia&apos;s lists of banned books, Index on Censorship and Freedom to Read Canada, with per-event citations for a subset. Each named title links to its book page, where the context and provenance are shown.
          </p>

          <p>
            This piece is the data-based companion to <Link href="/essays/what-we-document">What we document, and why that is a choice</Link> and <Link href="/essays/first-amendment-paradox">The First Amendment paradox</Link>, and it annotates the <Link href="/reasons">reasons index</Link>.
          </p>
      </EssayLayout>
    </>
  )
}
