import SectionShell from '@/components/section/SectionShell'
import SectionHeader from '@/components/section/SectionHeader'
import RisingCard, { type RisingBook } from './RisingCard'

// Fewer than this and the row looks like an accident rather than a trend:
// hide the whole section instead.
const MIN_CARDS = 3

export default function RisingSection({ books }: { books: RisingBook[] }) {
  if (books.length < MIN_CARDS) return null
  return (
    <SectionShell tone="cream" eyebrow="Surfacing now">
      <SectionHeader
        title="Rising this week"
        subtitle="Books readers opened noticeably more often than the week before."
        viewAllHref="/rising-banned-books"
        viewAllLabel="View top 50"
        accent="oxblood"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        {books.slice(0, 6).map((book, i) => (
          <RisingCard key={book.id} book={book} position={i + 1} />
        ))}
      </div>
    </SectionShell>
  )
}
