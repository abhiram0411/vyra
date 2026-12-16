import { expect } from '@playwright/test'
import { button, fits, test } from './helpers'

test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' })

test('touch wakes the dots, pause freezes the frame and resume restores motion', async ({ page }) => {
  await page.goto('/')
  const art = page.locator('.orb-art')
  const canvas = art.locator('canvas')
  await expect(art).toBeVisible()
  await expect(canvas).toHaveCount(0)
  await expect
    .poll(() =>
      art.evaluate((el) => el.getAnimations({ subtree: true }).some((a) => a.playState === 'running')),
    )
    .toBe(true)
  await art.tap({ position: { x: 122, y: 160 } })
  await expect(page.locator('.orb-art[data-ready=true] canvas')).toBeVisible({ timeout: 15000 })
  await button(page, 'Pause motion').tap()
  await expect(button(page, 'Resume motion')).toBeVisible()
  const frame = await canvas.screenshot()
  await art.tap()
  expect((await canvas.screenshot()).equals(frame)).toBe(true)
  await button(page, 'Resume motion').tap()
  await expect.poll(async () => !(await canvas.screenshot()).equals(frame)).toBe(true)
  await fits(page)
})

test('scroll separates the lettering and zooms the points until reduced motion takes over', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('vyra-motion', 'balanced'))
  await page.goto('/')
  const art = page.locator('.orb-art')
  await expect(art).toBeVisible()
  const zoom = () => art.evaluate((el) => el.getBoundingClientRect().width / el.clientWidth)
  await page.evaluate(() => scrollTo(0, 170))
  await expect.poll(zoom).toBeGreaterThan(1.04)
  await expect(page.locator('.orb-stage h1 span').first()).not.toHaveCSS('transform', 'none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(button(page, 'Pause motion')).toHaveCount(0)
  await expect.poll(zoom).toBeLessThan(1.01)
  await expect(art.locator('img')).toHaveCSS('animation-name', 'none')
  await art.tap()
  await expect(art.locator('canvas')).toHaveCount(0)
})
