// Rows whose text starts with "Source needed" have no source that records the ban. They stay
// visible in the table, but must not feed a headline, a country count or a page title.
export function confirmedBans<T extends { description?: string | null }>(bans: T[]): T[] {
  const confirmed = bans.filter((b) => !b.description?.startsWith('Source needed'))
  return confirmed.length > 0 ? confirmed : bans
}
