import Image from 'next/image'
import Link from '@/components/link'
import BookCoverPlaceholder from '@/components/book-cover-placeholder'
import { coverAlt } from '@/lib/cover-alt'
import TrackClick from '@/components/track-click'

export type RisingBook = {
  id: number
  title: string
  slug: string
  author: string
  cover_url: string | null
  /** Ban reach line (e.g. "12 countries · 40 bans"). Visit counts are
   *  deliberately not shown: at our volumes they are single digits to low
   *  tens, and "from 0 to 10" reads as a trend that the data cannot carry. */
  context: string
}

export default function RisingCard({ book, position }: { book: RisingBook; position: number }) {
  const alt = coverAlt(book.title, book.author)
  return (
    <TrackClick event="Rising Click" props={{ slug: book.slug, position }} className="h-full">
    <Link
      href={`/books/${book.slug}`}
      className="hover-lift-card group flex gap-3 bg-white border border-neutral-200 rounded-sm p-3 h-full"
    >
      <div className="shrink-0 relative w-14 h-[84px] overflow-hidden rounded-sm">
        {book.cover_url ? (
          <Image
            src={book.cover_url}
            alt={alt}
            fill
            className="object-cover"
            sizes="56px"
          />
        ) : (
          <BookCoverPlaceholder
            title={book.title}
            author={book.author}
            slug={book.slug}
            className="absolute inset-0 w-full h-full"
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="book-title font-serif text-base md:text-lg font-semibold leading-snug text-gray-900 line-clamp-2">
          {book.title}
        </h3>
        {book.author && (
          <p className="mt-0.5 text-xs text-gray-600 line-clamp-1">
            {book.author}
          </p>
        )}
        {book.context && (
          <p className="mt-1.5 text-[11px] font-medium text-oxblood line-clamp-1">
            {book.context}
          </p>
        )}
      </div>
    </Link>
    </TrackClick>
  )
}
