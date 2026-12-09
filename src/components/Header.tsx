import type { Theme } from '../lib/theme.ts'
import { ThemeToggle } from './ThemeToggle.tsx'

interface HeaderProps {
  theme: Theme
  onCycleTheme: () => void
  onHome: () => void
  onScores: () => void
  scoresActive: boolean
}

export function Header({ theme, onCycleTheme, onHome, onScores, scoresActive }: HeaderProps) {
  return (
    <header className="site-header">
      <button type="button" className="brand" onClick={onHome} aria-label="SYTYCJ home">
        <img src="./logo.svg" alt="" width={36} height={36} />
        <span>SYTYCJ</span>
      </button>
      <nav aria-label="Primary" className="site-nav">
        <button
          type="button"
          className="icon-button"
          onClick={onScores}
          aria-label="Hall of fame"
          aria-pressed={scoresActive}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M5 20V10h3.5v10H5Zm5.25 0V4h3.5v16h-3.5Zm5.25 0v-6H19v6h-3.5Z" />
          </svg>
        </button>
        <ThemeToggle theme={theme} onCycle={onCycleTheme} />
      </nav>
    </header>
  )
}
