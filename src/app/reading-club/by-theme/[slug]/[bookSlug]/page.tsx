import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { getThemeEntry } from '@/lib/reading-club-detail'
import { THEME_REASON_MAP } from '@/lib/reading-club-data'
import { adminClient } from '@/lib/supabase'
import ReadingClubDetailView, { buildReadingClubJsonLd } from '@/components/reading-club-detail-view'

export const revalidate = 86400

type Params = Promise<{ slug: string; bookSlug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, bookSlug } = await params
  const detail = await getThemeEntry(slug, bookSlug)
  if (!detail) return {}

  const author = detail.book.authors.join(', ')
  const baseTitle = author ? `${detail.book.title} by ${author}` : detail.book.title
  const title = `${baseTitle} — Book club guide`
  const description = detail.banSummary
    ? `${detail.banSummary} Discussion questions + ban context for book clubs.`
    : `Book club guide for ${baseTitle}: context, ban history, and discussion questions.`

  const trimmedDesc = description.length > 160 ? description.slice(0, 157) + '…' : description
  const trimmedTitle = title.length > 70 ? title.slice(0, 67) + '…' : title

  return {
    title: trimmedTitle,
    description: trimmedDesc,
    alternates: { canonical: `/reading-club/by-theme/${slug}/${bookSlug}` },
    openGraph: { title: trimmedTitle, description: trimmedDesc },
  }
}

export default async function ThemeReadingClubBookPage({ params }: { params: Params }) {
  const { slug, bookSlug } = await params
  const detail = await getThemeEntry(slug, bookSlug)
  if (!detail?.book.slug) {
    // A book that was taken off a curated theme still has inbound links and
    // an indexed URL. Send those to its ban record instead of a 404.
    // Only for books that were once on this theme's list: an arbitrary slug
    // stays a plain 404.
    if (slug in THEME_REASON_MAP) {
      const db = adminClient()
      const { data: book } = await db.from('books').select('id, slug').eq('slug', bookSlug).maybeSingle()
      if (book) {
        const { data: delisted } = await db
          .from('reading_club_theme_books')
          .select('book_id')
          .eq('theme_slug', slug)
          .eq('book_id', book.id)
          .maybeSingle()
        if (delisted) redirect(`/books/${book.slug}`)
      }
    }
    notFound()
  }

  const pageHref = `/reading-club/by-theme/${slug}/${bookSlug}`
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildReadingClubJsonLd(detail)) }}
      />
      <ReadingClubDetailView detail={detail} pageHref={pageHref} />
    </>
  )
}
