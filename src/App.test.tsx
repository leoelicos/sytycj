import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.tsx'
import { QUESTIONS } from './lib/questions.ts'
import { ROUND_QUESTIONS, ROUND_SECONDS } from './lib/quiz.ts'
import { readScores } from './lib/scores.ts'

function currentQuestion() {
  const prompt = screen.getByRole('heading', { level: 1, name: /\S/ }).textContent ?? ''
  const matches = QUESTIONS.filter((q) => q.prompt === prompt)
  return matches
}

function answerCurrent(correct: boolean) {
  const heading = screen.getByRole('heading', { level: 1, name: /\S/ })
  const prompt = heading.textContent
  const candidates = QUESTIONS.filter((q) => q.prompt === prompt)
  const codeEl = document.querySelector('pre.code')
  const q = candidates.find((c) => (c.code ? codeEl?.textContent === c.code : !codeEl)) ?? candidates[0]
  if (!q) throw new Error('unknown question')
  const index = correct ? q.answer : (q.answer + 1) % q.choices.length
  return { q, index }
}

describe('App', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the splash with the rules and all topics', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: /So You Think You Can JavaScript/ })).toBeInTheDocument()
    expect(screen.getByText(/A wrong answer costs 10 seconds/)).toBeInTheDocument()
    for (const topic of ['Operators', 'Functions', 'Arrays', 'Scope', 'Async', 'Types']) {
      expect(screen.getByRole('radio', { name: topic })).toBeInTheDocument()
    }
    expect(screen.getByRole('radio', { name: /^All/ })).toBeChecked()
  })

  it('plays a round, explains answers, and saves a score', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Ready?' }))

    for (let n = 0; n < ROUND_QUESTIONS; n++) {
      expect(screen.getByText(`Question ${n + 1}/${ROUND_QUESTIONS}`)).toBeInTheDocument()
      const { q, index } = answerCurrent(true)
      const buttons = within(screen.getByRole('list')).getAllByRole('button')
      await user.click(buttons[index] as HTMLElement)
      expect(screen.getByText('Correct!')).toBeInTheDocument()
      expect(screen.getByRole('status')).toHaveTextContent(q.explanation.replace(/`/g, ''))
      await user.click(screen.getByRole('button', { name: n === ROUND_QUESTIONS - 1 ? 'See result' : 'Next question' }))
    }

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(`${ROUND_QUESTIONS}/${ROUND_QUESTIONS}`)
    expect(screen.getByText(/Flawless/)).toBeInTheDocument()
    expect(screen.getByLabelText('Shareable result')).toHaveTextContent('🟩🟩🟩🟩🟩🟩')

    await user.type(screen.getByLabelText(/initials/i), 'leo!')
    expect(screen.getByLabelText(/initials/i)).toHaveValue('LEO')
    await user.click(screen.getByRole('button', { name: 'Save score' }))

    expect(screen.getByRole('heading', { name: 'Hall of Fame' })).toBeInTheDocument()
    const rows = screen.getAllByRole('row')
    expect(rows).toHaveLength(2)
    expect(within(rows[1] as HTMLElement).getByText('LEO')).toBeInTheDocument()
    expect(readScores()).toHaveLength(1)
    expect(readScores()[0]?.correct).toBe(ROUND_QUESTIONS)
  })

  it('charges ten seconds for a wrong answer and shows the explanation', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Ready?' }))
    expect(screen.getByRole('timer')).toHaveTextContent('1:00')
    const { index } = answerCurrent(false)
    await user.click(within(screen.getByRole('list')).getAllByRole('button')[index] as HTMLElement)
    expect(screen.getByText(/Not quite. Penalty: -10 seconds/)).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('0:50')
  })

  it('counts down once a second and ends the round when time runs out', () => {
    render(<App />)
    act(() => {
      screen.getByRole('button', { name: 'Ready?' }).click()
    })
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(screen.getByRole('timer')).toHaveTextContent('0:57')
    act(() => {
      vi.advanceTimersByTime((ROUND_SECONDS - 3) * 1000)
    })
    expect(screen.getByText(/Time's up!/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(`0/${ROUND_QUESTIONS}`)
  })

  it('stops the clock while an explanation is on screen', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Ready?' }))
    const { index } = answerCurrent(true)
    await user.click(within(screen.getByRole('list')).getAllByRole('button')[index] as HTMLElement)
    act(() => {
      vi.advanceTimersByTime(20_000)
    })
    expect(screen.getByRole('timer')).toHaveTextContent('1:00')
  })

  it('answers with the number keys', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Ready?' }))
    await user.keyboard('1')
    expect(screen.getByRole('status')).not.toBeEmptyDOMElement()
    expect(screen.getByRole('button', { name: /Next question/ })).toHaveFocus()
  })

  it('only offers questions from the selected topic', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<App />)
    await user.click(screen.getByRole('radio', { name: 'Async' }))
    await user.click(screen.getByRole('button', { name: 'Ready?' }))
    expect(screen.getByText('Async', { selector: '.pill' })).toBeInTheDocument()
    expect(currentQuestion()[0]?.category).toBe('Async')
  })

  it('requires initials before saving', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<App />)
    act(() => {
      screen.getByRole('button', { name: 'Ready?' }).click()
    })
    act(() => {
      vi.advanceTimersByTime(ROUND_SECONDS * 1000)
    })
    await user.click(screen.getByRole('button', { name: 'Save score' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/1 to 3 letters/)
    expect(screen.getByLabelText(/initials/i)).toBeInvalid()
    expect(readScores()).toHaveLength(0)
  })

  it('shows an empty Hall of Fame, and clears saved scores', async () => {
    localStorage.setItem(
      'sytycj:scores',
      JSON.stringify([{ initials: 'AB', points: 650, correct: 6, total: 6, secondsLeft: 50, category: 'all', at: 5 }]),
    )
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Hall of fame' }))
    expect(screen.getByText('AB')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear high scores' }))
    expect(screen.getByText(/No scores yet/)).toBeInTheDocument()
    expect(readScores()).toEqual([])
  })

  it('cycles the theme and remembers it', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<App />)
    await user.click(screen.getByRole('button', { name: /System theme/ }))
    expect(document.documentElement.dataset['theme']).toBe('light')
    await user.click(screen.getByRole('button', { name: /Light theme/ }))
    expect(document.documentElement.dataset['theme']).toBe('dark')
    expect(JSON.parse(localStorage.getItem('sytycj:theme') ?? 'null')).toBe('dark')
  })

  it('copies the result when the share sheet is unavailable', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    render(<App />)
    act(() => {
      screen.getByRole('button', { name: 'Ready?' }).click()
    })
    act(() => {
      vi.advanceTimersByTime(ROUND_SECONDS * 1000)
    })
    await user.click(screen.getByRole('button', { name: 'Share result' }))
    expect(writeText).toHaveBeenCalledOnce()
    expect(await screen.findByText('Copied to clipboard.')).toBeInTheDocument()
  })

  it('lists every question in the review, marking unanswered ones', () => {
    render(<App />)
    act(() => {
      screen.getByRole('button', { name: 'Ready?' }).click()
    })
    act(() => {
      vi.advanceTimersByTime(ROUND_SECONDS * 1000)
    })
    const items = screen.getAllByRole('listitem').filter((li) => li.classList.contains('review-item'))
    expect(items).toHaveLength(ROUND_QUESTIONS)
    expect(items.every((li) => li.classList.contains('skipped'))).toBe(true)
  })

  it('returns home from the brand button mid-round', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Ready?' }))
    await user.click(screen.getByRole('button', { name: 'SYTYCJ home' }))
    expect(screen.getByRole('button', { name: 'Ready?' })).toBeInTheDocument()
  })
})
