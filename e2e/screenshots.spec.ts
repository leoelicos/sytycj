import { test } from '@playwright/test'
import { answer, playRound } from './helpers.ts'

test.skip(!process.env['SCREENSHOTS'], 'Only runs via npm run screenshots')

for (const scheme of ['light', 'dark'] as const) {
  for (const [name, size] of [
    ['desktop', { width: 1280, height: 800 }],
    ['mobile', { width: 390, height: 844 }],
  ] as const) {
    test(`screenshots ${name} ${scheme}`, async ({ page }) => {
      await page.setViewportSize(size)
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto('/')
      const shot = (label: string) =>
        page.screenshot({ path: `docs/screenshots/${name}-${scheme}-${label}.png`, fullPage: true })
      await shot('1-splash')
      await page.getByRole('radio', { name: 'Async' }).check()
      await page.getByRole('button', { name: 'Ready?' }).click()
      await shot('2-question')
      await answer(page, false)
      await shot('3-explanation')
      await page.getByRole('button', { name: 'Next question' }).click()
      await playRound(page, [true, true, true])
      await shot('4-result')
      await page.getByLabel(/initials/i).fill('LW')
      await page.getByRole('button', { name: 'Save score' }).click()
      await shot('5-hall-of-fame')
    })
  }
}
