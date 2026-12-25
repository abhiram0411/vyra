import { expect } from '@playwright/test'
import { accessible, account, authenticate, button, openModule, fits, test } from './helpers'

test('landing and registration reflow across desktop, tablet and narrow phone', async ({ page }) => {
  await page.goto('/')
  const open = button(page, 'Get started').first()
  await expect(open).toBeVisible()
  await expect(page).toHaveTitle(/YourVerse/)
  await expect(page.getByRole('link', { name: 'YourVerse home' })).toBeVisible()
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'YourVerse')
  const manifest = await page.request.get('/manifest.webmanifest')
  expect(await manifest.json()).toMatchObject({ short_name: 'YourVerse', start_url: '/' })
  for (const path of ['/privacy.html', '/terms.html', '/offline.html']) {
    const html = await (await page.request.get(path)).text()
    expect(html).toContain('YourVerse')
    expect(html).not.toContain('Daylo')
    expect(html).not.toContain('VYRA')
  }
  await accessible(page)
  for (const width of [1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 740 })
    await fits(page)
  }
  await button(page, 'Switch to dark mode').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('html[data-ink]')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await accessible(page)
  await open.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await accessible(page)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(open).toBeFocused()
})

test('the logo and both palettes carry through sign-in into the workspace', async ({ page }) => {
  const user = account()
  const logo = '.brand img[src="/icon.svg"]'
  const palette = (selector: string) =>
    page.locator(selector).first().evaluate((node) => {
      const style = getComputedStyle(node)
      return ['--bg', '--surface', '--text', '--accent', '--tint', '--border', '--focus'].map(
        (key) => style.getPropertyValue(key).trim(),
      )
    })
  await page.goto('/')
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await button(page, 'Switch to dark mode').click()
    const expected = await palette('.landing')
    expect(expected[0]).toBe(theme === 'light' ? '#f5f9ff' : '#070f20')
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', expected[0])
    await expect(page.locator('.landing-nav ' + logo)).toBeVisible()
    await button(page, 'Sign in').first().click()
    await expect(page.locator('.auth-panel ' + logo)).toBeVisible()
    expect(await palette('.auth-panel')).toEqual(expected)
    await page.keyboard.press('Escape')
    await authenticate(page, user, theme === 'light')
    await expect(page.locator('.sidebar ' + logo)).toBeVisible()
    expect(await palette('.workspace')).toEqual(expected)
    await openModule(page, 'Calendar')
    expect(await palette('.workspace')).toEqual(expected)
    await button(page, 'Sign out').click()
    await expect(page.locator('.landing')).toBeVisible()
  }
})

test.describe('motion on', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('loss of WebGL leaves a visual fallback and working sign in', async ({ page }) => {
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
        value(this: HTMLCanvasElement, type: string, options?: object) {
          return type.includes('webgl') ? null : Reflect.apply(getContext, this, [type, options])
        },
      })
    })
    await page.goto('/')
    const fallback = page.locator('.orb-art img').first()
    await expect(fallback).toBeVisible()
    await page.locator('.orb-art').hover()
    await button(page, 'Sign in').first().click()
    await expect(page.getByRole('dialog').getByLabel('Email')).toBeEditable()
    await expect(page.locator('.orb-art canvas')).toHaveCount(0)
    await expect(fallback).toHaveJSProperty('complete', true)
    expect(await fallback.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  })

  test('one mesh canvas, reversible theme, no stranded overlay after interrupt', async ({ page }) => {
    // Simulate a capable CPU on the small CI runner. Chromium still renders real WebGL.
    await page.addInitScript(() => {
      Object.defineProperties(navigator, {
        hardwareConcurrency: { value: 8 },
        deviceMemory: { value: 8 },
      })
    })
    await page.goto('/')
    const mesh = page.locator('.orb-art[data-ready=true] canvas')
    await expect(page.locator('.orb-art img')).toBeVisible()
    await page.locator('.orb-art').hover()
    await expect(mesh).toBeVisible({ timeout: 15_000 })
    const toggle = page.getByRole('button', { name: /Switch to (light|dark) mode/ })
    await toggle.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('html')).toHaveAttribute('data-ink', 'in')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(toggle).toBeFocused()
    await expect(page.locator('canvas')).toHaveCount(1)
    await expect(page.locator('html[data-ink]')).toHaveCount(0)
    await toggle.click({ clickCount: 3 })
    await page.setViewportSize({ width: 1000, height: 800 })
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.locator('canvas')).toHaveCount(1)
    await expect(page.locator('html[data-ink]')).toHaveCount(0)
    await expect(mesh).toBeVisible()
    await mesh.evaluate((canvas) => {
      const gl = (canvas as HTMLCanvasElement).getContext('webgl2')
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    })
    await expect(page.locator('canvas')).toHaveCount(0)
    await expect(page.locator('.orb-art img')).toBeVisible()
    await button(page, 'Get started').first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
  })
})

test('authenticated dashboard and empty editor have accessible controls', async ({
  workspace: page,
}) => {
  await accessible(page)
  await openModule(page, 'Notes')
  await button(page, 'Add note').first().click()
  await accessible(page)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await button(page, 'Switch to dark mode').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await accessible(page)
})

test('Planner and Fitness have separate targets on a laptop', async ({ workspace: page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.evaluate(() => document.fonts.ready)
  const nav = page.getByRole('navigation', { name: 'Workspace' })
  await expect(button(nav, 'Inventory')).toHaveCount(0)
  const planner = button(nav, 'Planner')
  const fitness = button(nav, 'Fitness')
  await expect(planner).toBeInViewport()
  await expect(fitness).toBeInViewport()
  const a = (await planner.boundingBox())!
  const b = (await fitness.boundingBox())!
  expect(a.y + a.height).toBeLessThanOrEqual(b.y)
  await openModule(page, 'Planner')
  await expect(planner).toHaveAttribute('aria-current', 'page')
  await openModule(page, 'Fitness')
  await expect(fitness).toHaveAttribute('aria-current', 'page')
  await expect(planner).not.toHaveAttribute('aria-current', 'page')
  await fits(page)
})

test.describe('small touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 670 } })
  test('Inbox always opens captures even with Calendar enabled', async ({ workspace: page }) => {
    const bar = page.getByRole('navigation', { name: 'Shortcuts' })
    const drawer = page.getByRole('dialog')
    await button(bar, 'Modules').tap()
    await expect(button(drawer, 'Inventory')).toHaveCount(0)
    await button(drawer, 'Calendar').tap()
    await expect(page.getByRole('region', { name: 'Calendar and agenda' })).toBeVisible()
    await button(bar, 'Inbox').tap()
    await expect(page).toHaveURL('/app/inbox')
    await expect(button(bar, 'Inbox')).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('heading', { name: 'Inbox', exact: true })).toBeVisible()
    await button(bar, 'Modules').tap()
    await button(drawer, 'Inbox').tap()
    await expect(drawer).toBeHidden()
    await expect(page).toHaveURL('/app/inbox')
    await fits(page)
  })

  test('module drawer and task entry can be used at 320 px', async ({ workspace: page }) => {
    await accessible(page)
    await button(page, 'Modules').tap()
    const drawer = page.getByRole('dialog')
    await accessible(page)
    await button(drawer, 'Planner').tap()
    await expect(page).toHaveURL(/\/app\/planner/)
    await fits(page)
    await button(page, 'Add task').first().tap()
    const editor = page.getByRole('dialog')
    await editor.getByLabel('Title', { exact: true }).fill('Pack lunch')
    await fits(page)
    await button(editor, 'Save').tap()
    await expect(page.getByText('Pack lunch', { exact: true })).toBeVisible()
    await fits(page)
  })
})
