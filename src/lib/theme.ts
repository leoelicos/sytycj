export const THEME_KEY = 'sytycj:theme'

export type Theme = 'light' | 'dark' | 'system'

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark' || value === 'system'
}

export function readTheme(storage: Pick<Storage, 'getItem'> = localStorage): Theme {
  try {
    const raw = storage.getItem(THEME_KEY)
    if (!raw) return 'system'
    const parsed: unknown = JSON.parse(raw)
    return isTheme(parsed) ? parsed : 'system'
  } catch {
    return 'system'
  }
}

export function writeTheme(theme: Theme, storage: Pick<Storage, 'setItem'> = localStorage): void {
  storage.setItem(THEME_KEY, JSON.stringify(theme))
}

export function resolvedTheme(theme: Theme, prefersDark: boolean): 'light' | 'dark' {
  if (theme === 'system') return prefersDark ? 'dark' : 'light'
  return theme
}

export function applyTheme(theme: Theme, root: HTMLElement = document.documentElement): void {
  if (theme === 'system') {
    delete root.dataset.theme
  } else {
    root.dataset.theme = theme
  }
}

export function nextTheme(theme: Theme): Theme {
  if (theme === 'system') return 'light'
  if (theme === 'light') return 'dark'
  return 'system'
}

export function themeLabel(theme: Theme): string {
  if (theme === 'light') return 'Light theme'
  if (theme === 'dark') return 'Dark theme'
  return 'System theme'
}
