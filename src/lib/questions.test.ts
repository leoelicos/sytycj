import { describe, expect, it } from 'vitest'
import { CATEGORIES, QUESTIONS } from './questions.ts'
import { ROUND_QUESTIONS } from './quiz.ts'

describe('question bank', () => {
  it('has unique ids', () => {
    const ids = QUESTIONS.map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(QUESTIONS.map((q) => [q.id, q] as const))('%s is well formed', (_id, q) => {
    expect(q.prompt.trim()).not.toBe('')
    expect(q.choices.length).toBeGreaterThanOrEqual(2)
    expect(new Set(q.choices).size).toBe(q.choices.length)
    expect(Number.isInteger(q.answer)).toBe(true)
    expect(q.answer).toBeGreaterThanOrEqual(0)
    expect(q.answer).toBeLessThan(q.choices.length)
    expect(q.explanation.trim().length).toBeGreaterThan(20)
    expect(CATEGORIES).toContain(q.category)
  })

  it('has enough questions in every category to fill a round', () => {
    for (const category of CATEGORIES) {
      const count = QUESTIONS.filter((q) => q.category === category).length
      expect(count >= 4, `${category} has ${count} questions`).toBe(true)
    }
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(ROUND_QUESTIONS)
  })

  it('does not always put the right answer in the same position', () => {
    const positions = new Set(QUESTIONS.map((q) => q.answer))
    expect(positions.size).toBeGreaterThan(2)
  })
})
