import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import CountryDescription from '../country-description'

describe('CountryDescription', () => {
  it('renders paragraphs, labels, titles and the dated footnote', () => {
    const html = renderToStaticMarkup(<CountryDescription text={'**Today.** See *1984*.\n\nSecond.'} />)
    expect(html).toContain('>Today.</strong> See <em>1984</em>.</p>')
    expect(html).toContain('<p>Second.</p>')
    expect(html).toContain('Written in December 2026')
    expect(html).not.toContain('*')
  })
})
