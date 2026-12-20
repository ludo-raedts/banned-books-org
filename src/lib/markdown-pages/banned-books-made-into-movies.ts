import type { MarkdownFrontmatter } from '@/lib/markdown-response'
import { essayBySlug } from '@/lib/essays-data'
import {
  SCREEN_ENTRIES,
  SCREEN_GROUPS,
  SCREEN_INTRO,
  SCREEN_OUTRO,
  SCREEN_OUTRO_HEADING,
  screenEntriesByVerdict,
  type ScreenEntry,
} from '@/lib/screen-adaptations'

// Markdown twin of /essays/banned-books-made-into-movies. Unlike the other
// essays (hand-mirrored prose), this one is generated from the same registry
// the HTML page renders, so the two cannot drift.

const BASE = 'https://www.banned-books.org'
const essay = essayBySlug('banned-books-made-into-movies')!

export const frontmatter: MarkdownFrontmatter = {
  title: essay.title,
  url: `${BASE}${essay.href}`,
  description: essay.dek,
  published_at: essay.publishedAt,
  ...(essay.updatedAt ? { updated_at: essay.updatedAt } : {}),
}

// The registry writes internal links as /path and #anchor; a standalone
// markdown file needs absolute URLs.
function abs(text: string): string {
  return text
    .replace(/\]\(\//g, `](${BASE}/`)
    .replace(/\]\(#/g, `](${BASE}${essay.href}#`)
}

const KIND_LABEL = { film: 'film', 'tv-film': 'TV film', 'tv-play': 'TV play', series: 'series' } as const

function entryMarkdown(entry: ScreenEntry): string {
  const lines: string[] = []
  lines.push(`### ${entry.rank}. [${entry.title}](${BASE}/books/${entry.slug})`)
  lines.push('')
  const works = entry.works
    .map(w => `*${w.title}* (${w.year}, ${KIND_LABEL[w.kind]}, ${w.by})`)
    .join('; ')
  lines.push(
    `${entry.author}. Book banned in ${entry.countries} countries.${works ? ` On screen: ${works}.` : ' No screen adaptation.'}`,
  )
  lines.push('')
  lines.push(`**${entry.verdictLine}.**`)
  lines.push('')
  for (const p of entry.paragraphs) {
    lines.push(abs(p), '')
  }
  if (entry.video) {
    lines.push(
      `Video: [${entry.video.title}](https://www.youtube.com/watch?v=${entry.video.videoId}) (${entry.video.credit}).`,
      '',
    )
  }
  for (const q of entry.quotes) {
    const source = q.url ? `[${q.source}](${q.url})` : q.source
    const translated = q.translatedFrom ? ` (our translation from the ${q.translatedFrom})` : ''
    lines.push(`> “${q.text}”`, '>', `> ${q.speaker}, ${q.role}. ${source}${translated}.`, '')
  }
  lines.push('Sources:', '')
  for (const s of entry.sources) lines.push(`- [${s.label}](${s.url})`)
  lines.push('')
  return lines.join('\n')
}

function buildBody(): string {
  const out: string[] = [`# ${essay.title}`, '']
  for (const block of SCREEN_INTRO) {
    out.push('heading' in block ? `## ${block.heading}` : abs(block.text), '')
  }

  out.push('| # | Book | On screen | The film |', '|---|---|---|---|')
  for (const e of [...SCREEN_ENTRIES].sort((a, b) => a.rank - b.rank)) {
    const label = SCREEN_GROUPS.find(g => g.verdict === e.verdict)!.label
    const years = e.works.length ? e.works.map(w => w.year).join(', ') : 'No screen version'
    out.push(`| ${e.rank} | ${e.title} (${e.author}) | ${years} | ${label} |`)
  }
  out.push('')

  for (const group of SCREEN_GROUPS) {
    out.push(`## ${group.heading}`, '')
    for (const p of group.intro) out.push(abs(p), '')
    for (const entry of screenEntriesByVerdict(group.verdict)) out.push(entryMarkdown(entry))
  }

  out.push(`## ${SCREEN_OUTRO_HEADING}`, '')
  for (const p of SCREEN_OUTRO) out.push(abs(p), '')
  return out.join('\n')
}

export const body = buildBody()
