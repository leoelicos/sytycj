import { useCallback, useEffect, useState } from 'react'
import {
  applyTheme,
  nextTheme,
  readTheme,
  writeTheme,
  type Theme,
} from '../lib/theme.ts'

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => readTheme())

  useEffect(() => {
    applyTheme(theme)
    writeTheme(theme)
  }, [theme])

  const cycleTheme = useCallback(() => {
    setThemeState((current) => nextTheme(current))
  }, [])

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next)
  }, [])

  return { theme, setTheme, cycleTheme }
}
