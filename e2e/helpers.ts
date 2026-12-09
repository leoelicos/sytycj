import { expect, type Page } from '@playwright/test'
import { QUESTIONS } from '../src/lib/questions.ts'

/** Finds the question on screen by its prompt (and code, when two share a prompt). */
export async function currentQuestion(page: Page) {
  const prompt = (await page.getByRole('heading', { level: 1 }).textContent()) ?? ''
  const code = (await page.locator('pre.code').count()) ? await page.locator('pre.code').textContent() : null
  const match = QUESTIONS.find((q) => q.prompt === prompt && (q.code ?? null) === code)
  expect(match, `question not found for prompt "${prompt}"`).toBeTruthy()
  return match!
}

export async function answer(page: Page, correct: boolean) {
  const q = await currentQuestion(page)
  const index = correct ? q.answer : (q.answer + 1) % q.choices.length
  await page.locator('ul.choices button').nth(index).click()
  return q
}

export async function playRound(page: Page, pattern: boolean[]) {
  for (const [i, correct] of pattern.entries()) {
    await answer(page, correct)
    await page.getByRole('button', { name: i === pattern.length - 1 ? 'See result' : 'Next question' }).click()
  }
}
