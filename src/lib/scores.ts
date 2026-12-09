export const SCORES_KEY = 'sytycj:scores'
export const MAX_SCORES = 10

export interface ScoreEntry {
  initials: string
  points: number
  correct: number
  total: number
  secondsLeft: number
  category: string
  /** Epoch milliseconds; also used as the entry id. */
  at: number
}

export function sanitizeInitials(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3)
}

function isEntry(value: unknown): value is ScoreEntry {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v['initials'] === 'string' &&
    typeof v['points'] === 'number' &&
    typeof v['correct'] === 'number' &&
    typeof v['total'] === 'number' &&
    typeof v['secondsLeft'] === 'number' &&
    typeof v['category'] === 'string' &&
    typeof v['at'] === 'number'
  )
}

export function sortScores(scores: readonly ScoreEntry[]): ScoreEntry[] {
  return scores.toSorted((a, b) => b.points - a.points || a.at - b.at).slice(0, MAX_SCORES)
}

export function readScores(storage: Pick<Storage, 'getItem'> = localStorage): ScoreEntry[] {
  try {
    const raw = storage.getItem(SCORES_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return sortScores(parsed.filter(isEntry))
  } catch {
    return []
  }
}

export function writeScores(
  scores: readonly ScoreEntry[],
  storage: Pick<Storage, 'setItem'> = localStorage,
): void {
  try {
    storage.setItem(SCORES_KEY, JSON.stringify(scores))
  } catch {
    // Storage may be full or blocked (private mode). Scores then last for the session only.
  }
}

export function addScore(scores: readonly ScoreEntry[], entry: ScoreEntry): ScoreEntry[] {
  return sortScores([...scores, entry])
}
