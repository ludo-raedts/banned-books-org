import type { Client } from 'pg'
import { describe, expect, it } from 'vitest'
import { exceedsPubYearCeiling, loadPubYearCeilings, PUB_YEAR_LOCKED } from '../enrich/pub-year-guard'

const pg = { query: async () => ({ rows: [] }) } as unknown as Client

describe('publication-year lock', () => {
  it('blocks every automatic year for a deliberately cleared book', async () => {
    const ceilings = await loadPubYearCeilings(pg)
    expect(PUB_YEAR_LOCKED.size).toBeGreaterThan(0)
    for (const id of PUB_YEAR_LOCKED) expect(exceedsPubYearCeiling(ceilings, id, 1900)).toBe(true)
    expect(exceedsPubYearCeiling(ceilings, -1, 1900)).toBe(false)
  })
})
