import { describe, expect, it } from 'vitest'
import { confirmedBans } from '../unconfirmed-bans'

describe('confirmedBans', () => {
  const solid = { description: 'Banned by decree.' }

  it('drops rows marked unconfirmed, in either wording', () => {
    const rows = [solid, { description: 'Unconfirmed: this entry cites Wikipedia.' }, { description: 'Source needed: none.' }]
    expect(confirmedBans(rows)).toEqual([solid])
  })

  it('keeps everything when no row is confirmed', () => {
    const rows = [{ description: 'Unconfirmed: this entry cites Wikipedia.' }]
    expect(confirmedBans(rows)).toEqual(rows)
  })
})
