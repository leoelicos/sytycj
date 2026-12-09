import { describe, expect, it } from 'vitest'
import { highlightJs } from './highlight.ts'

describe('highlightJs', () => {
  it('wraps tokens in Prism spans', () => {
    const html = highlightJs("const n = 1 + '2'")
    expect(html).toContain('token keyword')
    expect(html).toContain('token number')
    expect(html).toContain('token string')
  })

  it('escapes markup so snippets can never inject HTML', () => {
    const html = highlightJs('const x = "<img src=x onerror=alert(1)>"')
    expect(html).not.toContain('<img')
    expect(html).toContain('&lt;img')
  })
})
