import { describe, expect, it } from 'vitest'
import {
  MEDIA_REFERENCES,
  featuredMediaReference,
  formatReferenceDate,
  publicMediaReferences,
  toPublic,
  type MediaReference,
} from '../media-references'

const base = MEDIA_REFERENCES[0]
const make = (over: Partial<MediaReference>): MediaReference => ({ ...base, id: 'x', ...over })

describe('media-references registry', () => {
  it('has unique ids and canonical source URLs without tracking parameters', () => {
    const ids = MEDIA_REFERENCES.map((r) => r.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const r of MEDIA_REFERENCES) {
      expect(r.source_url).not.toMatch(/[?#]/)
      expect(r.source_url).toMatch(/^https:\/\//)
    }
  })

  it('lists only verified, explicitly public entries', () => {
    const list = [
      make({ id: 'a' }),
      make({ id: 'b', verification_status: 'pending' }),
      make({ id: 'c', verification_status: 'disputed' }),
      make({ id: 'd', public: false }),
    ]
    expect(publicMediaReferences(list).map((r) => r.id)).toEqual(['a'])
  })

  it('never exposes internal fields in the public shape', () => {
    const pub = toPublic(base) as Record<string, unknown>
    for (const k of [
      'evidence_reference',
      'attribution_notes',
      'verification_method',
      'discovery_method',
      'verified_at',
      'anchor_text',
    ]) {
      expect(pub).not.toHaveProperty(k)
    }
    expect(JSON.stringify(pub)).not.toContain('docs/media-references')
  })

  it('only features independent references, never syndicated press releases', () => {
    const list = [
      make({ id: 'pr', reference_type: 'press_release_syndication', featured: true, published_at: '2026-12-20' }),
      make({ id: 'ok', featured: true, published_at: '2026-12-01' }),
    ]
    expect(featuredMediaReference(list)?.id).toBe('ok')
    expect(featuredMediaReference([make({ featured: false })])).toBeNull()
    expect(featuredMediaReference([make({ verification_status: 'unverified' })])).toBeNull()
  })

  it('the Washington Post entry points at the school catalogue and the canonical article', () => {
    const wp = MEDIA_REFERENCES.find((r) => r.id === '2026-12-09-washington-post')!
    expect(wp.target_url).toBe('https://www.banned-books.org/scope/school')
    expect(wp.source_url).toContain('washingtonpost.com/opinions/2026/12/09/')
    expect(wp.reference_type).toBe('independent_editorial_backlink')
    expect(wp.public_summary).not.toMatch(/endorse|partner|trusted/i)
  })

  it('formats dates without timezone drift', () => {
    expect(formatReferenceDate('2026-12-09')).toBe('December 9, 2026')
  })
})
