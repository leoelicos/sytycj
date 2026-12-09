import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { answer, playRound } from './helpers.ts'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('splash explains the rules and has no accessibility violations', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('So You Think You Can JavaScript?')
  await expect(page).toHaveTitle(/SYTYCJ/)
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])
})

test('plays a perfect round and lands in the Hall of Fame', async ({ page }) => {
  await page.getByRole('button', { name: 'Ready?' }).click()
  await playRound(page, [true, true, true, true, true, true])
  await expect(page.getByRole('heading', { level: 1 })).toContainText('6/6')
  await page.getByLabel(/initials/i).fill('leo')
  await page.getByRole('button', { name: 'Save score' }).click()
  await expect(page.getByRole('heading', { name: 'Hall of Fame' })).toBeVisible()
  await expect(page.getByRole('row', { name: /LEO/ })).toBeVisible()

  // Scores persist across a reload.
  await page.reload()
  await page.getByRole('button', { name: 'Hall of fame' }).click()
  await expect(page.getByRole('row', { name: /LEO/ })).toBeVisible()
})

test('a wrong answer shows the explanation and costs ten seconds', async ({ page }) => {
  await page.getByRole('button', { name: 'Ready?' }).click()
  await expect(page.getByRole('timer')).toContainText('1:00')
  await answer(page, false)
  await expect(page.getByText(/Penalty: -10 seconds/)).toBeVisible()
  await expect(page.getByRole('timer')).toContainText('0:50')
  await expect(page.getByRole('button', { name: 'Next question' })).toBeFocused()
})

test('topic selection limits the round to that topic', async ({ page }) => {
  await page.getByRole('radio', { name: 'Scope' }).check()
  await page.getByRole('button', { name: 'Ready?' }).click()
  for (let i = 0; i < 4; i++) {
    await expect(page.locator('.pill', { hasText: 'Scope' })).toBeVisible()
    await answer(page, true)
    await page.getByRole('button', { name: i === 3 ? 'See result' : 'Next question' }).click()
  }
  await expect(page.getByRole('heading', { level: 1 })).toContainText('4/4')
})

test('the whole round works from the keyboard', async ({ page }) => {
  await page.keyboard.press('Tab') // skip link
  await page.getByRole('button', { name: 'Ready?' }).focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('1')
  await expect(page.getByRole('button', { name: 'Next question' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Question 2/6')).toBeVisible()
})

test('the clock counts down and time-up ends the round', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: 'Ready?' }).click()
  await page.clock.runFor(5_000)
  await expect(page.getByRole('timer')).toContainText('0:55')
  await page.clock.runFor(55_000)
  await expect(page.getByText(/Time's up!/)).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('0/6')
})

test('theme choice is applied and remembered', async ({ page }) => {
  await page.getByRole('button', { name: /System theme/ }).click()
  await page.getByRole('button', { name: /Light theme/ }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('sharing falls back to copying the result', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Ready?' }).click()
  await playRound(page, [true, false, true, true, false, true])
  await expect(page.getByRole('heading', { level: 1 })).toContainText('4/6')
  await page.getByRole('button', { name: 'Share result' }).click()
  await expect(page.getByText('Copied to clipboard.')).toBeVisible()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain('SYTYCJ: So You Think You Can JavaScript? 4/6')
  expect(copied).toContain('🟩🟥🟩🟩🟥🟩')
})

for (const scheme of ['light', 'dark'] as const) {
  test(`every screen passes axe in ${scheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    const check = async (label: string) => {
      const results = await new AxeBuilder({ page }).analyze()
      expect(results.violations, label).toEqual([])
    }
    await check('splash')
    await page.getByRole('button', { name: 'Ready?' }).click()
    await check('question')
    await answer(page, false)
    await check('explanation (wrong)')
    await page.getByRole('button', { name: 'Next question' }).click()
    await answer(page, true)
    await check('explanation (right)')
    await page.getByRole('button', { name: 'Next question' }).click()
    await playRound(page, [true, true, true, true])
    await check('result')
    await page.getByLabel(/initials/i).fill('ax')
    await page.getByRole('button', { name: 'Save score' }).click()
    await check('hall of fame')
  })
}

test('no horizontal scrolling at any screen', async ({ page }) => {
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(await overflow()).toBeLessThanOrEqual(0)
  await page.getByRole('button', { name: 'Ready?' }).click()
  expect(await overflow()).toBeLessThanOrEqual(0)
  await answer(page, false)
  expect(await overflow()).toBeLessThanOrEqual(0)
  await page.getByRole('button', { name: 'Next question' }).click()
  await playRound(page, [true, true, true, true, true])
  expect(await overflow()).toBeLessThanOrEqual(0)
})
