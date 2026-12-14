import { describe, expect, it } from 'vitest'
import { diffCounts, type DatasetCounts } from '../dataset-updates'

const base: DatasetCounts = {
  books: 1000, bans: 2000, authors: 500, countries: 50, sources: 80, citations: 3000,
  descBook: 400, descBan: 600, context: 50, isbn: 450, cover: 500, bio: 100,
}

describe('diffCounts', () => {
  it('reports nothing for identical snapshots', () => {
    expect(diffCounts(base, base)).toEqual({ changes: [], material: false })
  })

  it('treats any growth in books/bans as material', () => {
    const r = diffCounts(base, { ...base, books: 1001 })
    expect(r.material).toBe(true)
    expect(r.changes).toEqual([{ label: 'Books', from: 1000, to: 1001 }])
  })

  it('ignores small enrichment drips but lists them once something else is material', () => {
    const drip = diffCounts(base, { ...base, isbn: 460, bio: 120 })
    expect(drip.material).toBe(false)
    const both = diffCounts(base, { ...base, isbn: 460, bans: 2010 })
    expect(both.material).toBe(true)
    expect(both.changes.map((c) => c.label)).toEqual(['Ban records', 'ISBN-13s'])
  })

  it('counts a large enrichment wave as material on its own', () => {
    expect(diffCounts(base, { ...base, descBook: 550 }).material).toBe(true)
  })
})
