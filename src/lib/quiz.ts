import { CATEGORIES, QUESTIONS, type Category, type Question } from './questions.ts'

export const ROUND_SECONDS = 60
export const ROUND_QUESTIONS = 6
export const WRONG_PENALTY_SECONDS = 10
export const POINTS_PER_CORRECT = 100

export type CategoryChoice = Category | 'all'

export type Phase = 'splash' | 'playing' | 'reviewing' | 'finished' | 'scores'

export type EndReason = 'complete' | 'time'

export interface QuizState {
  phase: Phase
  category: CategoryChoice
  questions: readonly Question[]
  index: number
  /** One entry per question: chosen index, or null when unanswered. */
  answers: readonly (number | null)[]
  secondsLeft: number
  endReason: EndReason | null
}

export type QuizAction =
  | { type: 'start'; category: CategoryChoice; questions: readonly Question[] }
  | { type: 'answer'; choice: number }
  | { type: 'next' }
  | { type: 'tick' }
  | { type: 'showScores' }
  | { type: 'goSplash' }

export const initialState: QuizState = {
  phase: 'splash',
  category: 'all',
  questions: [],
  index: 0,
  answers: [],
  secondsLeft: ROUND_SECONDS,
  endReason: null,
}

export function isCategoryChoice(value: unknown): value is CategoryChoice {
  return value === 'all' || (CATEGORIES as readonly unknown[]).includes(value)
}

/** Deterministic PRNG (mulberry32) so shuffles can be tested. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const a = copy[i] as T
    copy[i] = copy[j] as T
    copy[j] = a
  }
  return copy
}

export function pickQuestions(
  category: CategoryChoice,
  random: () => number = Math.random,
  count: number = ROUND_QUESTIONS,
  pool: readonly Question[] = QUESTIONS,
): Question[] {
  const eligible = category === 'all' ? pool : pool.filter((q) => q.category === category)
  return shuffle(eligible, random).slice(0, count)
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'start':
      return {
        phase: 'playing',
        category: action.category,
        questions: action.questions,
        index: 0,
        answers: action.questions.map(() => null),
        secondsLeft: ROUND_SECONDS,
        endReason: null,
      }

    case 'answer': {
      if (state.phase !== 'playing') return state
      const question = state.questions[state.index]
      if (!question) return state
      if (action.choice < 0 || action.choice >= question.choices.length) return state
      const correct = action.choice === question.answer
      return {
        ...state,
        phase: 'reviewing',
        answers: state.answers.map((a, i) => (i === state.index ? action.choice : a)),
        secondsLeft: correct
          ? state.secondsLeft
          : Math.max(0, state.secondsLeft - WRONG_PENALTY_SECONDS),
      }
    }

    case 'next': {
      if (state.phase !== 'reviewing') return state
      const last = state.index >= state.questions.length - 1
      if (last || state.secondsLeft <= 0) {
        return {
          ...state,
          phase: 'finished',
          endReason: last ? 'complete' : 'time',
        }
      }
      return { ...state, phase: 'playing', index: state.index + 1 }
    }

    case 'tick': {
      if (state.phase !== 'playing') return state
      const secondsLeft = Math.max(0, state.secondsLeft - 1)
      if (secondsLeft === 0) {
        return { ...state, secondsLeft, phase: 'finished', endReason: 'time' }
      }
      return { ...state, secondsLeft }
    }

    case 'showScores':
      return { ...state, phase: 'scores' }

    case 'goSplash':
      return { ...initialState }
  }
}

export function countCorrect(
  questions: readonly Question[],
  answers: readonly (number | null)[],
): number {
  return questions.reduce((sum, q, i) => (answers[i] === q.answer ? sum + 1 : sum), 0)
}

export function computePoints(correct: number, secondsLeft: number): number {
  return correct * POINTS_PER_CORRECT + Math.max(0, secondsLeft)
}

export function affirmation(correct: number, total: number): string {
  if (total <= 0) return 'Nothing to score yet.'
  const ratio = correct / total
  if (ratio === 1) return 'Flawless. Hats off to you! 🎩'
  if (ratio >= 0.8) return 'Beautiful. Nearly perfect! ✨'
  if (ratio >= 0.6) return 'Not bad at all! 🌻'
  if (ratio >= 0.4) return 'Getting there. Read the explanations! 🌤️'
  if (correct > 0) return 'One for the road, more for the study table! 🐥'
  return "Don't worry, everyone starts at zero! 🌱"
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
