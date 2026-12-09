import { themeLabel, type Theme } from '../lib/theme.ts'

export function ThemeToggle({ theme, onCycle }: { theme: Theme; onCycle: () => void }) {
  return (
    <button
      type="button"
      className="icon-button"
      onClick={onCycle}
      aria-label={`${themeLabel(theme)}. Switch theme`}
    >
      {theme === 'dark' ? <MoonIcon /> : theme === 'light' ? <SunIcon /> : <SystemIcon />}
      <span className="sr-only">{themeLabel(theme)}</span>
    </button>
  )
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 4.5a1 1 0 0 1 1-1h0a1 1 0 0 1 1 1V6a1 1 0 0 1-1 1h0a1 1 0 0 1-1-1V4.5Zm0 12.5a1 1 0 0 1 1 1V19.5a1 1 0 0 1-1 1h0a1 1 0 0 1-1-1V18a1 1 0 0 1 1-1Zm7.5-5.5a1 1 0 0 1 1-1H22a1 1 0 0 1 1 1 1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1ZM2 11.5A1 1 0 0 1 3 10.5H4.5a1 1 0 0 1 1 1 1 1 0 0 1-1 1H3a1 1 0 0 1-1-1Zm16.3-5.8 1.06-1.06a1 1 0 0 1 1.42 1.42L19.72 7.1A1 1 0 1 1 18.3 5.7ZM4.22 18.36 5.28 17.3A1 1 0 1 1 6.7 18.72l-1.06 1.06a1 1 0 0 1-1.42-1.42Zm14.14 1.42 1.06-1.06A1 1 0 0 1 20.84 17.3l-1.06 1.06a1 1 0 0 1-1.42 1.42ZM4.22 5.64A1 1 0 0 1 5.64 4.22L6.7 5.28A1 1 0 1 1 5.28 6.7L4.22 5.64ZM12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M16.4 13.4A6.5 6.5 0 0 1 10 5.1a7 7 0 1 0 8.9 8.8 6.4 6.4 0 0 1-2.5-.5Z" />
    </svg>
  )
}

function SystemIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8A2.5 2.5 0 0 1 17.5 16H6.5A2.5 2.5 0 0 1 4 13.5v-8ZM8 19a1 1 0 0 1 1-1h6a1 1 0 1 1 0 2H9a1 1 0 0 1-1-1Z" />
    </svg>
  )
}
