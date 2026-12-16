import { expect } from '@playwright/test'
import { add, button, fits, openModule, records, save, test } from './helpers'

test('locking a plan preserves the planned exercise when the actual workout changes', async ({
  workspace: page,
}) => {
  await openModule(page, 'Fitness')
  await button(page, 'Plan workout').click()
  const editor = page.getByRole('dialog')
  await editor.getByLabel('Title', { exact: true }).fill('Pull day')
  await editor.getByLabel('Exercise 1').fill('Lat pulldown')
  await save(editor)
  await button(page, 'Lock plan').click()
  await expect(button(page, 'Unlock plan')).toBeVisible()
  await page.reload()
  await expect(button(page, 'Unlock plan')).toBeVisible()
  await button(page, 'Log actual').click()
  const exercise = editor.getByLabel('Exercise 1')
  const reps = editor.getByLabel('Reps 1')
  const weight = editor.getByLabel('Weight 1')
  await expect(exercise).toHaveValue('')
  await expect(reps).toHaveValue('')
  await expect(weight).toHaveValue('')
  await exercise.fill('Cable row')
  await reps.fill('11')
  await weight.fill('22.5')
  await save(editor)
  await page.reload()
  await expect(button(page, 'Unlock plan')).toBeVisible()
  const sessions = await records(page, 'workouts')
  expect(sessions.filter((entry) => entry.status === 'Completed')).toMatchObject([
    { sets: [{ exercise: 'Cable row', reps: 11, weight: 22.5, actual: true }] },
  ])
  await button(page, 'Unlock plan').click()
  await expect(button(page, 'Lock plan')).toBeVisible()
  await button(page, 'Edit plan').click()
  await expect(exercise).toHaveValue('Lat pulldown')
})

test('a rest day persists without creating a performed workout', async ({ workspace: page }) => {
  await openModule(page, 'Fitness')
  await button(page, 'Rest day').click()
  await expect(button(page, 'Undo rest day')).toBeVisible()
  await page.reload()
  await expect(button(page, 'Undo rest day')).toBeVisible()
  expect(await records(page, 'workouts')).toMatchObject([{ status: 'Planned', sets: [] }])
})

test('notes autosave updates a single note and preserves the folder on reload', async ({
  workspace: page,
}) => {
  await openModule(page, 'Notes')
  const title = 'Weekend ideas'
  const editor = await add(page, 'note', title)
  await editor.getByLabel('Folder').fill('Travel')
  const body = editor.locator('textarea')
  await body.fill('See the old fort')
  await expect(editor.getByText('Saved', { exact: true })).toBeVisible()
  const stored = await records(page, 'notes')
  expect(stored).toMatchObject([{ title, notes: 'See the old fort' }])
  await body.fill('See the old fort before sunset')
  await expect
    .poll(() => records(page, 'notes'))
    .toMatchObject([{ id: stored[0].id, title, notes: 'See the old fort before sunset' }])
  await page.reload()
  await button(page, 'Edit ' + title).click()
  await expect(editor.getByLabel('Folder')).toHaveValue('Travel')
  await expect(body).toHaveValue('See the old fort before sunset')
})

test('manual wardrobe combines saved pieces without copying items or accepting a suggestion', async ({
  workspace: page,
}) => {
  await openModule(page, 'Wardrobe')
  for (const [title, kind] of [
    ['Striped tee', 'Top'],
    ['Chinos', 'Bottom'],
    ['Blue scarf', 'Accessory'],
  ]) {
    const editor = await add(page, 'garment', title)
    await editor.getByLabel('Garment type').selectOption({ label: kind })
    await save(editor)
  }
  const owned = await records(page, 'inventory')
  expect(owned).toHaveLength(3)
  expect(await records(page, 'outfits')).toHaveLength(0)
  await button(page, 'Build outfit').click()
  const editor = page.getByRole('dialog')
  await editor.getByRole('checkbox', { name: 'Striped tee' }).check()
  await editor.getByRole('checkbox', { name: 'Blue scarf' }).check()
  await save(editor)
  await page.reload()
  const outfits = await records(page, 'outfits')
  expect(outfits).toHaveLength(1)
  const expected = owned.filter((row) => row.title !== 'Chinos').map((row) => row.id)
  expect(outfits[0].pieces).toHaveLength(2)
  expect(outfits[0].pieces).toEqual(expect.arrayContaining(expected))
  expect(await records(page, 'inventory')).toEqual(owned)
})
