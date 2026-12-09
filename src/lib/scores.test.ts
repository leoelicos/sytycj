import { describe, expect, it } from 'vitest'
import {
  MAX_SCORES,
  SCORES_KEY,
  addScore,
  readScores,
  sanitizeInitials,
  sortScores,
  writeScores,
  type ScoreEntry,
} from './scores.ts'

const entry = (over: Partial<ScoreEntry> = {}): ScoreEntry => ({
  initials: 'LW',
  points: 500,
  correct: 5,
  total: 6,
  secondsLeft: 20,
  category: 'all',
  at: 1,
  ...over,
})

describe('scores', () => {
  it('cleans initials to at most three upper-case letters or digits', () => {
    expect(sanitizeInitials('lw')).toBe('LW')
    expect(sanitizeInitials(' a-b!c d')).toBe('ABC')
    expect(sanitizeInitials('')).toBe('')
  })

  it('sorts by points, earliest first on ties, and caps the list', () => {
    const sorted = sortScores([
      entry({ at: 3, points: 100 }),
      entry({ at: 2, points: 300 }),
      entry({ at: 1, points: 300 }),
    ])
    expect(sorted.map((s) => s.at)).toEqual([1, 2, 3])
    const many = Array.from({ length: MAX_SCORES + 5 }, (_, i) => entry({ at: i, points: i }))
    expect(sortScores(many)).toHaveLength(MAX_SCORES)
    expect(sortScores(many)[0]?.points).toBe(MAX_SCORES + 4)
  })

  it('does not mutate the input when sorting or adding', () => {
    const original = [entry({ at: 1, points: 1 }), entry({ at: 2, points: 2 })]
    const copy = [...original]
    addScore(original, entry({ at: 3, points: 3 }))
    expect(original).toEqual(copy)
  })

  it('round-trips through storage', () => {
    writeScores([entry()])
    expect(readScores()).toEqual([entry()])
  })

  it('returns an empty list for missing, corrupt or wrongly shaped data', () => {
    expect(readScores()).toEqual([])
    localStorage.setItem(SCORES_KEY, '{nope')
    expect(readScores()).toEqual([])
    localStorage.setItem(SCORES_KEY, JSON.stringify({ not: 'an array' }))
    expect(readScores()).toEqual([])
    localStorage.setItem(SCORES_KEY, JSON.stringify([entry(), { initials: 5 }, null]))
    expect(readScores()).toEqual([entry()])
  })

  it('survives storage that throws', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('full')
      },
    }
    expect(readScores(broken)).toEqual([])
    expect(() => writeScores([entry()], broken)).not.toThrow()
  })
})
