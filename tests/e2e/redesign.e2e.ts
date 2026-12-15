import { expect } from '@playwright/test'
import { button, fits, openModule, signup, test } from './helpers'

test('motion style survives reload and respects system changes without losing the choice', async ({
  workspace: page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openModule(page, 'Settings')
  const style = page.getByLabel('Motion style', { exact: true })
  const root = page.locator('html')
  await style.selectOption('subtle')
  await expect(root).toHaveAttribute('data-motion', 'subtle')
  await page.reload()
  await expect(style).toHaveValue('subtle')
  await expect(root).toHaveAttribute('data-motion', 'subtle')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(root).toHaveAttribute('data-motion', 'reduced')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(root).toHaveAttribute('data-motion', 'subtle')
})

test('keyboard dashboard order survives reload and stays private to this account', async ({
  workspace: page,
}) => {
  const first = page.locator('.bento > .summary').first()
  await expect(first).toHaveClass(/\bsummary-Planner\b/)
  await button(page, 'Arrange dashboard').press('Enter')
  await button(page, 'Move Calendar up').press('Space')
  await button(page, 'Done arranging').press('Enter')
  await expect(button(page, 'Arrange dashboard')).toBeVisible()
  await expect(first).toHaveClass(/\bsummary-Calendar\b/)
  await page.reload()
  await expect(first).toHaveClass(/\bsummary-Calendar\b/)
  await button(page, 'Sign out').click()
  await expect(button(page, 'Get started').first()).toBeVisible()
  await signup(page)
  await expect(first).toHaveClass(/\bsummary-Planner\b/)
})

test('Next up and dashboard controls fit at 320 px and the drawer returns focus', async ({
  workspace: page,
}) => {
  await page.setViewportSize({ width: 320, height: 670 })
  await expect(page.getByText('Next up', { exact: true })).toBeVisible()
  await fits(page)
  await button(page, 'Arrange dashboard').press('Enter')
  await expect(button(page, 'Move Calendar up')).toBeVisible()
  await fits(page)
  await button(page, 'Done arranging').press('Enter')
  const trigger = button(page, 'Modules')
  await trigger.press('Enter')
  const drawer = page.getByRole('dialog')
  await expect(drawer).toBeVisible()
  await fits(page)
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(trigger).toBeFocused()
})
