import { describe, expect, it } from 'vitest'
import { buildBanRowSummary, type SummaryBan } from '../ban-summary'

const ban = (over: Partial<SummaryBan>): SummaryBan => ({
  year_started: 2023,
  action_type: 'banned',
  country_code: 'US',
  region: null,
  institution: 'Central High School',
  actor: null,
  countries: { name_en: 'United States' },
  scopes: null,
  ban_reason_links: [],
  ban_source_links: [],
  ...over,
})

const sentences = (...bans: SummaryBan[]) => buildBanRowSummary('Example', bans)!.sentences

describe('buildBanRowSummary', () => {
  it('does not give a removal the origin or year of an earlier challenge', () => {
    const [s] = sentences(
      ban({ year_started: 2021, action_type: 'challenged', actor: 'Formal Challenge' }),
      ban({ year_started: 2023 }),
    )
    expect(s).toContain('in 2023.')
    expect(s).not.toContain('challenge')
    expect(s).not.toContain('2021')
  })

  it('names the actor when all rows of the action agree', () => {
    const [s] = sentences(ban({ actor: 'Administration' }), ban({ actor: 'Administration' }))
    expect(s).toContain('by administrative decision')
  })

  it('leaves the actor out when rows of the action differ', () => {
    const [s] = sentences(ban({ year_started: 2022, actor: 'Formal Challenge' }), ban({ actor: 'Administration' }))
    expect(s).toContain('in 2022 and 2023.')
    expect(s).not.toMatch(/challenge|administrative/)
  })

  it('keeps same-named institutions in two countries apart', () => {
    expect(sentences(ban({}), ban({ country_code: 'CA', countries: { name_en: 'Canada' } }))).toHaveLength(2)
  })

  it('names the title once and does not repeat the same year', () => {
    const s = sentences(ban({ institution: 'A High' }), ban({ institution: 'B High' }), ban({ institution: 'C High' }))
    expect(s).toEqual([
      'The A High removed Example in 2023.',
      'The B High removed the book that year.',
      'The C High removed it that year.',
    ])
  })
})
