// Rows whose text starts with "Unconfirmed:" (formerly "Source needed") are mentions we could not
// confirm. They stay visible in the table,
// but must not feed a headline, a country count or a page title.
export const isUnconfirmed = (text: string | null | undefined) => /^\s*(unconfirmed:|source needed)/i.test(text ?? '')

export function confirmedBans<T extends { description?: string | null }>(bans: T[]): T[] {
  const confirmed = bans.filter((b) => !isUnconfirmed(b.description))
  return confirmed.length > 0 ? confirmed : bans
}
