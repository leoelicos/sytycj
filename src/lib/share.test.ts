import { describe, expect, it, vi } from 'vitest'
import type { Question } from './questions.ts'
import { SITE_URL, resultGrid, shareResult, shareText } from './share.ts'

const qs: Question[] = [0, 1, 2].map((n) => ({
  id: `q${n}`,
  category: 'Operators',
  prompt: `Q${n}`,
  choices: ['a', 'b'],
  answer: 0,
  explanation: 'Because of a reason.',
}))

describe('share', () => {
  it('draws a square per question', () => {
    expect(resultGrid(qs, [0, 1, null])).toBe('🟩🟥⬜')
  })

  it('builds the share text with score, topic, time and link', () => {
    const text = shareText({ questions: qs, answers: [0, 0, 1], correct: 2, secondsLeft: 31, points: 231, category: 'Async' })
    expect(text).toBe(
      ['SYTYCJ: So You Think You Can JavaScript? 2/3', '🟩🟩🟥', 'Async · 31s left · 231 points', SITE_URL].join('\n'),
    )
  })

  it('names the "all" scope and never shows negative seconds', () => {
    const text = shareText({ questions: qs, answers: [0, 0, 0], correct: 3, secondsLeft: -4, points: 300, category: 'all' }, 'https://example.test')
    expect(text).toContain('All topics · 0s left')
    expect(text.endsWith('https://example.test')).toBe(true)
  })

  it('prefers the native share sheet', async () => {
    const share = vi.fn<(data: ShareData) => Promise<void>>().mockResolvedValue(undefined)
    const writeText = vi.fn<(text: string) => Promise<void>>()
    const outcome = await shareResult('hi', { share, clipboard: { writeText } as unknown as Clipboard })
    expect(outcome).toBe('shared')
    expect(share).toHaveBeenCalledWith({ text: 'hi' })
    expect(writeText).not.toHaveBeenCalled()
  })

  it('copies when native sharing is unavailable', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
    const nav = { clipboard: { writeText } as unknown as Clipboard } as unknown as Navigator
    expect(await shareResult('hi', nav)).toBe('copied')
    expect(writeText).toHaveBeenCalledWith('hi')
  })

  it('copies when native sharing fails for a reason other than cancelling', async () => {
    const share = vi.fn<(data: ShareData) => Promise<void>>().mockRejectedValue(new Error('nope'))
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
    expect(await shareResult('hi', { share, clipboard: { writeText } as unknown as Clipboard })).toBe('copied')
  })

  it('treats cancelling the share sheet as a quiet no-op', async () => {
    const share = vi.fn<(data: ShareData) => Promise<void>>().mockRejectedValue(new DOMException('cancelled', 'AbortError'))
    const writeText = vi.fn<(text: string) => Promise<void>>()
    expect(await shareResult('hi', { share, clipboard: { writeText } as unknown as Clipboard })).toBe('failed')
    expect(writeText).not.toHaveBeenCalled()
  })

  it('reports failure when the clipboard is blocked', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockRejectedValue(new Error('denied'))
    const nav = { clipboard: { writeText } as unknown as Clipboard } as unknown as Navigator
    expect(await shareResult('hi', nav)).toBe('failed')
  })
})
