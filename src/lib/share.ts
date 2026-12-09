import type { Question } from './questions.ts'

export const SITE_URL = 'https://sytycj.vercel.app'

export function resultGrid(
  questions: readonly Question[],
  answers: readonly (number | null)[],
): string {
  return questions
    .map((q, i) => {
      const a = answers[i]
      if (a === null || a === undefined) return '⬜'
      return a === q.answer ? '🟩' : '🟥'
    })
    .join('')
}

export interface ShareInput {
  questions: readonly Question[]
  answers: readonly (number | null)[]
  correct: number
  secondsLeft: number
  points: number
  category: string
}

export function shareText(input: ShareInput, url: string = SITE_URL): string {
  const { questions, answers, correct, secondsLeft, points, category } = input
  const scope = category === 'all' ? 'All topics' : category
  return [
    `SYTYCJ: So You Think You Can JavaScript? ${correct}/${questions.length}`,
    resultGrid(questions, answers),
    `${scope} · ${Math.max(0, secondsLeft)}s left · ${points} points`,
    url,
  ].join('\n')
}

export type ShareOutcome = 'shared' | 'copied' | 'failed'

export async function shareResult(
  text: string,
  nav: Pick<Navigator, 'share' | 'clipboard'> & { canShare?: Navigator['canShare'] } = navigator,
): Promise<ShareOutcome> {
  try {
    if (typeof nav.share === 'function') {
      await nav.share({ text })
      return 'shared'
    }
  } catch (error) {
    // The user dismissing the share sheet is not an error; fall back to copying otherwise.
    if (error instanceof DOMException && error.name === 'AbortError') return 'failed'
  }
  try {
    await nav.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}
