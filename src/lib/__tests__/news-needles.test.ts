import { describe, expect, it } from 'vitest'
import { filterNews, newsNeedles, newsOrFilter } from '../news-needles'

describe('newsNeedles', () => {
  it('lower-cases, dedupes and drops short variants', () => {
    expect(newsNeedles([' Maus ', 'maus', 'It', ''])).toEqual(['maus'])
  })
})

describe('newsOrFilter', () => {
  it('keeps commas and parentheses inside a quoted value', () => {
    expect(newsOrFilter(['eat, pray (love)'])).toBe(
      'title.ilike."%eat, pray (love)%",summary.ilike."%eat, pray (love)%"',
    )
  })

  it('widens characters that would break the quoting or act as wildcards', () => {
    expect(newsOrFilter(['the "f*ck\\ 100%'])).toBe(
      'title.ilike."%the _f_ck_ 100_%",summary.ilike."%the _f_ck_ 100_%"',
    )
  })
})

describe('filterNews', () => {
  const items = [
    { id: 1, title: 'Maus pulled', summary: null },
    { id: 2, title: 'Board vote', summary: 'MAUS returns' },
    { id: 3, title: 'Unrelated', summary: 'nothing here' },
  ]

  it('matches title or summary, case-insensitively, up to the limit', () => {
    expect(filterNews(items, ['maus'], 3).map(i => i.id)).toEqual([1, 2])
    expect(filterNews(items, ['maus'], 1).map(i => i.id)).toEqual([1])
  })

  it('rejects rows that only the widened pre-filter would accept', () => {
    expect(filterNews([{ title: '1000 books', summary: null }], ['100%'], 3)).toEqual([])
  })
})
