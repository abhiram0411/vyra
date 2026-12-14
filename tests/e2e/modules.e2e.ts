import { expect } from '@playwright/test'
import { add, button, openModule, fits, records, save, test } from './helpers'

test('manual wish survives unavailable metadata and creates one linked expense and item', async ({
  workspace: page,
}) => {
  const title = 'Green tote'
  const url = 'https://shop.example.invalid/tote'
  await openModule(page, 'Shopping')
  const dialog = await add(page, 'wish', title)
  await dialog.getByLabel('URL', { exact: true }).fill(url)
  await save(dialog)
  await expect(page.getByText(title, { exact: true })).toBeVisible()
  expect(await records(page, 'transactions')).toHaveLength(0)
  await button(page, 'Purchase').click()
  await dialog.getByLabel('Actual cost').fill('245.05')
  await expect(dialog.getByLabel('Create expense')).toBeChecked()
  await expect(dialog.getByLabel('Add to inventory')).toBeChecked()
  await button(dialog, 'Confirm purchase').click()
  await expect(dialog).toBeHidden()
  await page.reload()
  await expect(page.getByText('Purchased', { exact: true })).toBeVisible()
  const wishes = await records(page, 'wishes')
  expect(wishes).toMatchObject([{ title, url, status: 'Purchased' }])
  expect(await records(page, 'transactions')).toMatchObject([
    { wish: wishes[0].id, amount: 24505, status: 'Expense' },
  ])
  expect(await records(page, 'inventory')).toMatchObject([{ wish: wishes[0].id, quantity: 1 }])
  await openModule(page, 'Finance')
  await expect(page.getByText(title, { exact: true })).toBeVisible()
  await openModule(page, 'Inventory')
  await expect(page.getByText(title, { exact: true })).toBeVisible()
})

test('three independent sets persist and reload in the workout editor', async ({ workspace: page }) => {
  await openModule(page, 'Fitness')
  const dialog = await add(page, 'workout', 'Morning routine')
  const sets = [10, 9, 8].map((reps, i) => ({ exercise: 'Bench press', reps, weight: 10 + i }))
  for (const [i, set] of sets.entries()) {
    if (i > 0) await button(dialog, 'Add set').click()
    await dialog.getByLabel('Exercise').nth(i).fill(set.exercise)
    await dialog.getByLabel('Reps').nth(i).fill(String(set.reps))
    await dialog.getByLabel('Weight (kg)').nth(i).fill(String(set.weight))
  }
  await save(dialog)
  await page.reload()
  await expect(page.getByText('Morning routine', { exact: true })).toBeVisible()
  expect(await records(page, 'workouts')).toMatchObject([{ sets }])
  await button(page, 'Finish workout').click()
  await save(dialog)
  await expect(page.locator('article').getByText('Completed', { exact: true })).toBeVisible()
  const followup = await add(page, 'workout', 'Next session')
  await followup.getByLabel('Exercise').fill(sets[0].exercise)
  await expect(followup.getByText(/Previous · 10 × 10 kg/)).toBeVisible()
  await button(followup, 'Cancel').click()
  expect(await records(page, 'workouts')).toMatchObject([{ status: 'Completed', sets }])
})

test('per-100 g serving scales protein and preserves unknown fibre', async ({ workspace: page }) => {
  await openModule(page, 'Nutrition')
  const dialog = await add(page, 'food', 'Cooked pulses')
  await dialog.getByLabel('Basis').selectOption({ label: '100 g' })
  await dialog.getByLabel('Protein (g)').fill('10')
  await save(dialog)
  await button(page, 'Log meal').click()
  await dialog.getByLabel('Quantity').fill('150')
  await save(dialog)
  await page.reload()
  await expect(page.getByText(/15\s*g\b/).first()).toBeVisible()
  const meals = await records(page, 'foods')
  expect(meals.filter((row) => row.status === 'Reusable')).toHaveLength(1)
  const consumed = meals.filter((row) => row.status === 'Consumed')
  expect(consumed).toMatchObject([{ basis: '100 g', protein: 10, quantity: 150 }])
  expect(consumed[0].fibre).toBeUndefined()
  await expect(page.getByText('fibre', { exact: true }).locator('..')).toContainText('unknown')
  await button(page, 'Reusable').click()
  await button(page, 'Edit Cooked pulses').click()
  await dialog.getByLabel('Protein (g)').fill('5')
  await save(dialog)
  await expect(page.getByText(/15\s*g\b/).first()).toBeVisible()
})

test('a reusable departure checklist starts with unchecked items', async ({ workspace: page }) => {
  await openModule(page, 'Planner')
  const dialog = await add(page, 'checklist', 'Before work')
  await dialog.getByLabel('Checklist items').fill('Keys\nWater bottle')
  await save(dialog)
  await expect(page.getByText('Before work', { exact: true })).toBeVisible()
  expect(await records(page, 'checklists')).toMatchObject([
    {
      items: [
        { text: 'Keys', done: false },
        { text: 'Water bottle', done: false },
      ],
    },
  ])
  await button(page, 'Start checklist').click()
  const key = page.getByRole('checkbox', { name: 'Keys' })
  await key.check()
  await expect(key).toBeChecked()
  const rows = await records(page, 'checklists')
  const template = rows.find((r) => !r.template)
  expect(template).toMatchObject({ items: [{ done: false }, { done: false }] })
  expect(rows.find((r) => r.template)).toMatchObject({
    template: template?.id,
    items: [{ done: true }, { done: false }],
  })
})

test('wardrobe photos and garment details share one owned item', async ({ workspace: page }) => {
  await openModule(page, 'Wardrobe')
  const title = 'Patterned cotton tee'
  const dialog = await add(page, 'garment', title)
  await dialog.getByLabel('Garment type').selectOption({ label: 'Top' })
  await dialog.locator('input[type=file]').setInputFiles('public/design/living-orb.webp')
  await button(dialog, 'Remove background').click()
  await expect(dialog.getByText(/Review edges/)).toBeVisible()
  await button(dialog, 'Erase').click()
  const canvas = dialog.locator('canvas:visible')
  await canvas.click()
  await button(dialog, 'Restore').click()
  await canvas.click()
  await fits(page)
  await save(dialog)
  await page.reload()
  await expect(page.getByText(title, { exact: true }).first()).toBeVisible()
  expect(await records(page, 'inventory')).toMatchObject([
    { title, garment: 'Top', photo: expect.stringMatching(/^[a-f0-9]{64}$/) },
  ])
  const bottom = await add(page, 'garment', 'Blue jeans')
  await bottom.getByLabel('Garment type').selectOption({ label: 'Bottom' })
  await save(bottom)
  await button(page, 'Save outfit').click()
  await save(dialog)
  const owned = await records(page, 'inventory')
  const outfits = await records(page, 'outfits')
  expect(outfits).toHaveLength(1)
  expect(outfits[0].pieces).toEqual(expect.arrayContaining(owned.map((r) => r.id)))
  await button(page, 'Edit Blue jeans').click()
  await dialog.getByLabel('Availability').selectOption({ label: 'Laundry' })
  await save(dialog)
  await expect(button(page, 'Save outfit')).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('heading', { name: title + ' + Blue jeans' })).toBeVisible()
  await openModule(page, 'Inventory')
  await expect(page.getByText(title, { exact: true })).toHaveCount(1)
})
