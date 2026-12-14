import { expect } from '@playwright/test'
import { add, authenticate, button, openModule, records, save, signup, test } from './helpers'

test('notes stay literal, persist after logout and stay private on a shared browser', async ({
  page,
}) => {
  const user = await signup(page)
  await openModule(page, 'Notes')
  const title = 'Owner only <b>letter</b>'
  await save(await add(page, 'note', title))
  const note = page.getByText(title, { exact: true })
  await expect(note).toBeVisible()
  await page.reload()
  await expect(note).toBeVisible()

  await button(page, 'Sign out').click()
  await expect(button(page, 'Get started').first()).toBeVisible()
  await page.goto('/app/notes')
  await expect(button(page, 'Get started').first()).toBeVisible()
  await expect(note).toHaveCount(0)
  await signup(page)
  await openModule(page, 'Notes')
  await expect(button(page, 'Add note').first()).toBeVisible()
  await expect(note).toHaveCount(0)
  const data = await page.request.get('/api/local')
  expect(data.ok()).toBeTruthy()
  expect(await data.text()).not.toContain(title)

  await button(page, 'Sign out').click()
  await expect(button(page, 'Get started').first()).toBeVisible()
  await authenticate(page, user, false)
  await openModule(page, 'Notes')
  await expect(note).toBeVisible()
})

test('a due task projects to Home and Calendar from the same planner record', async ({
  workspace: page,
}) => {
  const title = 'Return library books'
  await openModule(page, 'Planner')
  const dialog = await add(page, 'task', title)
  const date = await page.evaluate(() => new Date().toLocaleDateString('sv-SE'))
  await dialog.locator('input[type=date]').fill(date)
  await save(dialog)
  const task = page.getByText(title, { exact: true })
  await expect(task).toBeVisible()
  const nav = page.getByRole('navigation', { name: 'Workspace' })
  await button(nav, 'Home').click()
  await expect(task.first()).toBeVisible()
  await button(nav, 'Calendar').click()
  await expect(task.first()).toBeVisible()
  await page.reload()
  await expect(task.first()).toBeVisible()
  await button(nav, 'Planner').click()
  await expect(task).toHaveCount(1)
})

test('a screenshot and its reason move from Inbox to Entertainment and stay searchable', async ({
  workspace: page,
}) => {
  const title = 'Movie night'
  const reason = 'Recommended by my book club'
  await button(page, 'Capture').click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Title', { exact: true }).fill(title)
  await dialog.getByLabel('Why I saved this').fill(reason)
  const shot = await page.screenshot({ type: 'png' })
  await dialog
    .locator('input[type=file]')
    .setInputFiles({ name: 'film.png', mimeType: 'image/png', buffer: shot })
  await expect(button(dialog, 'Read text on device')).toBeVisible()
  await save(dialog)
  await openModule(page, 'Inbox')
  await button(page, 'Organize').click()
  await dialog.getByLabel('Destination').selectOption({ label: 'Entertainment' })
  await button(dialog, 'Continue').click()
  await save(dialog)
  await openModule(page, 'Entertainment')
  await expect(page.getByText(title, { exact: true })).toBeVisible()
  await page.keyboard.press('Control+k')
  await dialog.getByLabel('Search your workspace').fill(reason)
  await expect(dialog.getByText(title, { exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  expect(await records(page, 'shows')).toMatchObject([
    { title, reason, photo: expect.stringMatching(/^[a-f0-9]{64}$/) },
  ])
  expect(await records(page, 'captures')).toHaveLength(0)
})

test('a disabled module can be restored and its data exported', async ({ workspace: page }) => {
  const title = 'Botanical garden'
  await openModule(page, 'Collections')
  const discovery = await add(page, 'discovery', title)
  await discovery.getByLabel('Why I saved this').fill('Spring walk')
  await save(discovery)
  await openModule(page, 'Settings')
  const nav = page.getByRole('navigation', { name: 'Workspace' })
  const edit = button(page, 'Edit profile')
  const dialog = page.getByRole('dialog')
  await edit.click()
  const moduleToggle = dialog.getByRole('checkbox', { name: 'Collections', exact: true })
  await moduleToggle.uncheck()
  await save(dialog)
  await expect(button(nav, 'Collections')).toHaveCount(0)
  await page.reload()
  await expect(edit).toBeVisible()
  await expect(button(nav, 'Collections')).toHaveCount(0)
  const download = page.waitForEvent('download')
  await button(page, 'Export data').click()
  const file = await download
  const stream = await file.createReadStream()
  let data = ''
  for await (const chunk of stream) data += chunk.toString('utf8')
  await file.delete()
  expect(data).toContain(title)
  expect(data).toContain('Spring walk')
  expect(data).not.toMatch(/password|access_token|refresh_token|vyra_session/i)
  await edit.click()
  await moduleToggle.check()
  await save(dialog)
  await button(nav, 'Collections').click()
  await expect(page.getByText(title, { exact: true })).toBeVisible()
})

test('successful sign-out clears the old workspace when the next read goes offline', async ({
  workspace: page,
}) => {
  await openModule(page, 'Notes')
  const title = 'Private draft'
  await save(await add(page, 'note', title))
  const note = page.getByText(title, { exact: true })
  await expect(note).toBeVisible()
  await page.route('**/api/local', (route) =>
    route.request().method() === 'GET' ? route.abort() : route.fallback(),
  )
  const end = page.waitForResponse(
    (response) => response.url().endsWith('/api/local') && response.request().method() === 'POST',
  )
  await button(page, 'Sign out').click()
  expect((await end).ok()).toBe(true)
  await expect(button(page, 'Sign out')).toHaveCount(0)
  await expect(note).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Workspace' })).toHaveCount(0)
})
