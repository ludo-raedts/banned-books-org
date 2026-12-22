// Pure helpers behind the "in the news" block on book pages: a PostgREST
// pre-filter that selects candidate rows, and the exact match rule applied to
// them. No imports, so scripts and tests can use them without Next or Supabase.

export type NewsHaystack = { title: string; summary: string | null }

/** Title variants → the needles that are searched for (trimmed, lower-cased, ≥ 4 chars). */
export function newsNeedles(titleVariants: string[]): string[] {
  return [...new Set(
    titleVariants.map(t => t.trim().toLowerCase()).filter(t => t.length >= 4),
  )].sort()
}

/**
 * `or()` argument selecting every row that can match. The value is double-quoted
 * so commas and parentheses in titles are literal; quote, backslash and the two
 * wildcard aliases become `_` (any one character), which only widens the result.
 * filterNews() then applies the exact rule.
 */
export function newsOrFilter(needles: string[]): string {
  return needles
    .flatMap(needle => {
      const pattern = `"%${needle.replace(/["\\%*]/g, '_')}%"`
      return [`title.ilike.${pattern}`, `summary.ilike.${pattern}`]
    })
    .join(',')
}

/** Case-insensitive substring match on title + summary; keeps the given order. */
export function filterNews<T extends NewsHaystack>(items: T[], needles: string[], limit: number): T[] {
  return items
    .filter(item => {
      const haystack = `${item.title}\n${item.summary ?? ''}`.toLowerCase()
      return needles.some(n => haystack.includes(n))
    })
    .slice(0, limit)
}
