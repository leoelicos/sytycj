import { describe, expect, it } from 'vitest'
import {
  THEME_KEY,
  applyTheme,
  isTheme,
  nextTheme,
  readTheme,
  resolvedTheme,
  themeLabel,
  writeTheme,
} from './theme.ts'

describe('theme', () => {
  it('recognises valid themes only', () => {
    expect(isTheme('light')).toBe(true)
    expect(isTheme('dark')).toBe(true)
    expect(isTheme('system')).toBe(true)
    expect(isTheme('sepia')).toBe(false)
    expect(isTheme(null)).toBe(false)
  })

  it('defaults to system when nothing or garbage is stored', () => {
    expect(readTheme()).toBe('system')
    localStorage.setItem(THEME_KEY, 'not json')
    expect(readTheme()).toBe('system')
    localStorage.setItem(THEME_KEY, JSON.stringify('sepia'))
    expect(readTheme()).toBe('system')
  })

  it('round-trips a stored theme', () => {
    writeTheme('dark')
    expect(readTheme()).toBe('dark')
  })

  it('cycles system → light → dark → system', () => {
    expect(nextTheme('system')).toBe('light')
    expect(nextTheme('light')).toBe('dark')
    expect(nextTheme('dark')).toBe('system')
  })

  it('resolves the system theme from the OS preference', () => {
    expect(resolvedTheme('system', true)).toBe('dark')
    expect(resolvedTheme('system', false)).toBe('light')
    expect(resolvedTheme('light', true)).toBe('light')
  })

  it('applies and clears data-theme on the root', () => {
    applyTheme('dark')
    expect(document.documentElement.dataset['theme']).toBe('dark')
    applyTheme('system')
    expect(document.documentElement.dataset['theme']).toBeUndefined()
  })

  it('labels each theme', () => {
    expect(themeLabel('light')).toBe('Light theme')
    expect(themeLabel('dark')).toBe('Dark theme')
    expect(themeLabel('system')).toBe('System theme')
  })
})
