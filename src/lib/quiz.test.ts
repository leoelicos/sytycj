import { describe, expect, it } from 'vitest'
import { QUESTIONS, type Question } from './questions.ts'
import {
  POINTS_PER_CORRECT,
  ROUND_QUESTIONS,
  ROUND_SECONDS,
  WRONG_PENALTY_SECONDS,
  affirmation,
  computePoints,
  countCorrect,
  formatClock,
  initialState,
  isCategoryChoice,
  pickQuestions,
  quizReducer,
  seededRandom,
  shuffle,
  type QuizState,
} from './quiz.ts'

const qs: Question[] = [
  { id: 'a', category: 'Operators', prompt: 'A', choices: ['x', 'y'], answer: 0, explanation: 'Because of reasons A' },
  { id: 'b', category: 'Arrays', prompt: 'B', choices: ['x', 'y'], answer: 1, explanation: 'Because of reasons B' },
  { id: 'c', category: 'Types', prompt: 'C', choices: ['x', 'y'], answer: 1, explanation: 'Because of reasons C' },
]

function started(): QuizState {
  return quizReducer(initialState, { type: 'start', category: 'all', questions: qs })
}

describe('quizReducer', () => {
  it('starts a round with a full clock and empty answers', () => {
    const s = started()
    expect(s.phase).toBe('playing')
    expect(s.secondsLeft).toBe(ROUND_SECONDS)
    expect(s.answers).toEqual([null, null, null])
    expect(s.index).toBe(0)
  })

  it('a correct answer keeps the clock and moves to review', () => {
    const s = quizReducer(started(), { type: 'answer', choice: 0 })
    expect(s.phase).toBe('reviewing')
    expect(s.secondsLeft).toBe(ROUND_SECONDS)
    expect(s.answers[0]).toBe(0)
  })

  it('a wrong answer costs ten seconds', () => {
    const s = quizReducer(started(), { type: 'answer', choice: 1 })
    expect(s.secondsLeft).toBe(ROUND_SECONDS - WRONG_PENALTY_SECONDS)
  })

  it('never lets the clock go below zero', () => {
    const low: QuizState = { ...started(), secondsLeft: 4 }
    const s = quizReducer(low, { type: 'answer', choice: 1 })
    expect(s.secondsLeft).toBe(0)
  })

  it('ignores answers outside of the playing phase and out-of-range choices', () => {
    const s = started()
    expect(quizReducer(s, { type: 'answer', choice: 5 })).toBe(s)
    expect(quizReducer(s, { type: 'answer', choice: -1 })).toBe(s)
    const reviewing = quizReducer(s, { type: 'answer', choice: 0 })
    expect(quizReducer(reviewing, { type: 'answer', choice: 1 })).toBe(reviewing)
    expect(quizReducer(initialState, { type: 'answer', choice: 0 })).toBe(initialState)
  })

  it('advances to the next question and finishes after the last one', () => {
    let s = started()
    s = quizReducer(s, { type: 'answer', choice: 0 })
    s = quizReducer(s, { type: 'next' })
    expect(s.phase).toBe('playing')
    expect(s.index).toBe(1)
    s = quizReducer(s, { type: 'answer', choice: 1 })
    s = quizReducer(s, { type: 'next' })
    s = quizReducer(s, { type: 'answer', choice: 1 })
    s = quizReducer(s, { type: 'next' })
    expect(s.phase).toBe('finished')
    expect(s.endReason).toBe('complete')
  })

  it('finishes with reason "time" when a penalty empties the clock', () => {
    const low: QuizState = { ...started(), secondsLeft: 5 }
    let s = quizReducer(low, { type: 'answer', choice: 1 })
    s = quizReducer(s, { type: 'next' })
    expect(s.phase).toBe('finished')
    expect(s.endReason).toBe('time')
  })

  it('ticks down only while playing', () => {
    const s = started()
    expect(quizReducer(s, { type: 'tick' }).secondsLeft).toBe(ROUND_SECONDS - 1)
    const reviewing = quizReducer(s, { type: 'answer', choice: 0 })
    expect(quizReducer(reviewing, { type: 'tick' })).toBe(reviewing)
    expect(quizReducer(initialState, { type: 'tick' })).toBe(initialState)
  })

  it('finishes when the clock hits zero', () => {
    const s = quizReducer({ ...started(), secondsLeft: 1 }, { type: 'tick' })
    expect(s.phase).toBe('finished')
    expect(s.endReason).toBe('time')
    expect(s.secondsLeft).toBe(0)
  })

  it('ignores "next" when nothing has been answered', () => {
    const s = started()
    expect(quizReducer(s, { type: 'next' })).toBe(s)
  })

  it('navigates to scores and back to the splash', () => {
    expect(quizReducer(started(), { type: 'showScores' }).phase).toBe('scores')
    expect(quizReducer(started(), { type: 'goSplash' })).toEqual(initialState)
  })
})

describe('scoring', () => {
  it('counts only correct answers and treats null as unanswered', () => {
    expect(countCorrect(qs, [0, 1, null])).toBe(2)
    expect(countCorrect(qs, [1, 0, 0])).toBe(0)
    expect(countCorrect(qs, [])).toBe(0)
  })

  it('weights correct answers above leftover seconds', () => {
    expect(computePoints(3, 20)).toBe(3 * POINTS_PER_CORRECT + 20)
    expect(computePoints(0, -5)).toBe(0)
    expect(computePoints(6, 0)).toBeGreaterThan(computePoints(5, 59))
  })

  it('gives an affirmation for every outcome', () => {
    expect(affirmation(6, 6)).toContain('Flawless')
    expect(affirmation(5, 6)).toContain('Beautiful')
    expect(affirmation(4, 6)).toContain('Not bad')
    expect(affirmation(3, 6)).toContain('Getting there')
    expect(affirmation(1, 6)).toContain('One for the road')
    expect(affirmation(0, 6)).toContain('everyone starts at zero')
    expect(affirmation(0, 0)).toBe('Nothing to score yet.')
  })
})

describe('helpers', () => {
  it('formats the clock', () => {
    expect(formatClock(60)).toBe('1:00')
    expect(formatClock(9)).toBe('0:09')
    expect(formatClock(-3)).toBe('0:00')
  })

  it('validates category choices', () => {
    expect(isCategoryChoice('all')).toBe(true)
    expect(isCategoryChoice('Async')).toBe(true)
    expect(isCategoryChoice('Cooking')).toBe(false)
    expect(isCategoryChoice(3)).toBe(false)
  })

  it('shuffles deterministically with a seed and keeps every item', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8]
    const a = shuffle(items, seededRandom(42))
    const b = shuffle(items, seededRandom(42))
    expect(a).toEqual(b)
    expect(a.toSorted((x, y) => x - y)).toEqual(items)
    expect(items).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })

  it('picks a full round from all topics without duplicates', () => {
    const picked = pickQuestions('all', seededRandom(7))
    expect(picked).toHaveLength(ROUND_QUESTIONS)
    expect(new Set(picked.map((q) => q.id)).size).toBe(ROUND_QUESTIONS)
  })

  it('picks only questions from the chosen topic', () => {
    const picked = pickQuestions('Async', seededRandom(1))
    expect(picked.length).toBeGreaterThan(0)
    expect(picked.every((q) => q.category === 'Async')).toBe(true)
    expect(picked.length).toBe(Math.min(ROUND_QUESTIONS, QUESTIONS.filter((q) => q.category === 'Async').length))
  })
})
