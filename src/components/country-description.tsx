import { Fragment } from 'react'

/** Month in which the current country texts were written; update when they are rewritten. */
const WRITTEN = 'December 2026'

/** Country texts use only paragraphs, **labels** and *titles*, so no Markdown library is needed. */
function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>
    if (part.length > 1 && part.startsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>
    return <Fragment key={i}>{part}</Fragment>
  })
}

export default function CountryDescription({ text }: { text: string }) {
  return (
    <div className="mt-5 space-y-3 text-sm md:text-base leading-relaxed text-gray-700">
      {text.split(/\n{2,}/).map((paragraph, i) => (
        <p key={i}>{inline(paragraph)}</p>
      ))}
      <p className="text-xs text-neutral-500">
        Written in {WRITTEN}. The database keeps growing, so the numbers in this text may differ from the current figures.
      </p>
    </div>
  )
}
