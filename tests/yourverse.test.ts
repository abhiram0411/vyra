import { expect, it } from 'vitest'
import { blank, defaultProfile, nutrition, scheduled } from '../src/model'
import { changeTag, mark, plainTags } from '../src/organize'
import { dailyValues, duration, elapsed, stopTimer } from '../src/features/activity'
import { linkDetails } from '../src/features/product'
import { foods } from '../src/features/foods'
import { pages, pageLabel } from '../src/contract'

it('keeps legacy stock out of the active workspace and preserves the Collections key', () => {
  expect(pages.map(pageLabel)).not.toContain('Inventory')
  expect(pageLabel('Collections')).toBe('Supermemory')
  expect(scheduled(blank('inventory', { day: '2026-12-20' }))).toBe(false)
})
it('pauses, resumes and totals time without counting downtime or losing ordinary tags', () => {
  const row = changeTag(blank('workouts', { tags: 'morning' }), 'muscle', 'Upper body')
  const running = changeTag(row, 'started', '5000')
  expect(elapsed(running, 3000)).toBe(0)
  const stopped = stopTimer(running, 65000)
  expect(mark(stopped, 'started')).toBe('')
  expect(elapsed(stopped, 100000)).toBe(60000)
  const again = changeTag(stopped, 'started', '100000')
  expect(duration(elapsed(again, 3705000))).toBe('01:01:05')
  expect(mark(again, 'muscle')).toBe('Upper body')
  expect(plainTags(again)).toBe('morning')
})
it('aggregates only recorded sets and normalizes volume to the profile unit', () => {
  const day = '2026-12-19'
  const log = blank('workouts', {
    day,
    status: 'Completed',
    units: 'lb',
    sets: [
      { exercise: 'Row', weight: 100, reps: 6, actual: true },
      { exercise: 'Row', weight: 90, reps: 2, actual: false },
    ],
  })
  const rows = [log, { ...log, status: 'Planned' }]
  const week = dailyValues(rows, day, false, 'volume', defaultProfile())
  expect(week).toHaveLength(7)
  expect(week[0]).toEqual({ day: '2026-12-14', value: null })
  expect(week[5].value).toBeCloseTo(272.16, 2)
  expect(dailyValues(rows, day, false, 'sets', defaultProfile())[5].value).toBe(1)
  expect(dailyValues(rows, day, false, 'minutes', defaultProfile())[5].value).toBeNull()
})
it('keeps missing nutrients separate from measured zero and scales gram portions', () => {
  const day = '2024-02-29'
  const banana = foods.find(([name]) => name === 'Bananas, raw')!
  const item = blank('foods', {
    day,
    status: 'Consumed',
    basis: '100 g',
    quantity: 150,
    calories: banana[1],
    fat: 0,
  })
  expect(nutrition([item], day).calories).toBe(133.5)
  const days = dailyValues([item], day, true, 'protein', defaultProfile())
  expect(days).toHaveLength(29)
  expect(days.at(-1)?.value).toBeNull()
  expect(dailyValues([item], day, true, 'fat', defaultProfile()).at(-1)?.value).toBe(0)
  expect(
    foods.every(([title, ...values]) => title && values.every((n) => Number.isFinite(n) && n >= 0)),
  ).toBe(true)
})
it('subtracts refunds without combining currencies or transfers', () => {
  const day = '2026-12-01'
  const row = blank('transactions', { day, status: 'Expense', currency: 'INR', amount: 4000 })
  const rows = [
    row,
    { ...row, status: 'Refund', amount: 4500 },
    { ...row, currency: 'USD' },
    { ...row, status: 'Transfer' },
  ]
  expect(dailyValues(rows, day, true, 'spending', defaultProfile())[0].value).toBe(-500)
})
it('derives product names from readable slugs without guessing missing prices or using opaque ids', () => {
  expect(linkDetails('https://shop.example/soft-cotton-t-shirt/dp/A12345678')).toMatchObject({
    title: 'soft cotton t shirt',
    offer: undefined,
  })
  expect(linkDetails('https://shop.example/red-leather-bag/p/itm012345')?.title).toBe('red leather bag')
  expect(linkDetails('https://shop.example/dp/A12345678')?.title).toBe('')
  expect(linkDetails('https://name:pwd@shop.example/red-bag')).toBeUndefined()
})
