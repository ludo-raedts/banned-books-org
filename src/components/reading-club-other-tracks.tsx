// "Other tracks" strip shown at the foot of every Reading Club track page.
// Each page used to carry its own hand-copied block of three links, written
// before the young-readers track existed, so four of the five pages never
// linked to it. One list, minus the track you are on.

import Link from '@/components/link'
import SectionShell from '@/components/section/SectionShell'

export type ReadingClubTrackKey =
  | 'currently-challenged'
  | 'international'
  | 'classics'
  | 'young-readers'
  | 'by-theme'

const TRACKS: { key: ReadingClubTrackKey; href: string; kicker: string; label: string }[] = [
  { key: 'currently-challenged', href: '/reading-club/currently-challenged', kicker: 'United States', label: 'Currently challenged' },
  { key: 'international', href: '/reading-club/international', kicker: 'Worldwide', label: 'International cases' },
  { key: 'classics', href: '/reading-club/classics', kicker: 'Historical', label: 'Banned classics' },
  { key: 'young-readers', href: '/reading-club/young-readers', kicker: 'Children & teens', label: 'For young readers' },
  { key: 'by-theme', href: '/reading-club/by-theme', kicker: 'Curated', label: 'By theme' },
]

export default function ReadingClubOtherTracks({ current }: { current: ReadingClubTrackKey }) {
  const others = TRACKS.filter(t => t.key !== current)
  return (
    <SectionShell tone="white" eyebrow="Other tracks">
      <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
        {others.map(t => (
          <Link
            key={t.key}
            href={t.href}
            className="group block px-5 py-4 border border-neutral-200 hover:border-oxblood transition-colors rounded-sm"
          >
            <p className="text-[10px] uppercase tracking-wider text-neutral-500 mb-1">{t.kicker}</p>
            <p className="font-serif text-base font-semibold text-gray-900 group-hover:text-oxblood transition-colors">
              {t.label} →
            </p>
          </Link>
        ))}
      </div>
    </SectionShell>
  )
}
