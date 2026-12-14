import { it, expect } from 'vitest'
import {
  blank,
  shift,
  complete,
  spending,
  nutrition,
  suggest,
  matches,
  parseMoney,
  cleanUrl,
  localTime,
  due,
} from '../src/model'
it('respects leap dates, month ends and timezone changes', () => {
  expect(shift('2024-01-31', 0, 1)).toBe('2024-02-29')
  expect(shift('2025-12-31', 1)).toBe('2026-01-01')
  expect(localTime('Asia/Kolkata', new Date('2026-01-31T19:05Z'))).toEqual({
    today: '2026-02-01',
    time: '00:35',
  })
  expect(localTime('America/New_York', new Date('2026-03-08T07:05Z')).time).toBe('03:05')
})
it('generates a single successor and due reminder from a task', () => {
  const task = blank('tasks', { day: '2026-01-01', repeat: 'Weekly', clock: '10:00' })
  const [done, next] = complete(task, [task], '2026-01-02')
  expect(next.day).toBe('2026-01-08')
  expect(complete(task, [done, next], '2026-01-02')).toHaveLength(1)
  expect(due(task, '2026-01-01', '09:59')).toBe(false)
  expect(due(task, '2026-01-01', '10:00')).toBe(true)
  expect(due(done, '2026-01-01', '11:00')).toBe(false)
})
it('computes exact net spend by month and currency without transfers, wishes or income', () => {
  const base = { currency: 'INR', day: '2026-02-01', amount: parseMoney('15.13') }
  const tx = blank('transactions', { ...base, status: 'Expense' })
  expect(
    spending(
      [
        tx,
        { ...tx, status: 'Transfer' },
        { ...tx, status: 'Income' },
        { ...tx, currency: 'GBP' },
        { ...tx, day: '2026-03-01' },
        { ...tx, status: 'Refund', amount: 30 },
        blank('wishes', { price: 85000 }),
        blank('budgets', base),
      ],
      '2026-02',
      'INR',
    ),
  ).toEqual({ net: 1483, budget: 1513, income: 1513 })
  expect(() => parseMoney('12.345')).toThrow()
})
it('keeps missing nutrients unknown and excludes plans', () => {
  const food = blank('foods', {
    day: '2026-01-01',
    status: 'Consumed',
    protein: 10,
    basis: '100 g',
    quantity: 150,
  })
  const total = nutrition([food, { ...food, status: 'Planned' }], food.day!)
  expect(total.protein).toBe(15)
  expect(total.unknown.has('fibre')).toBe(true)
})
it('ranks only available owned outfits', () => {
  const item = blank('inventory', { garment: 'Top', quantity: 1, status: 'Available' })
  const bottom = blank('inventory', { garment: 'Bottom', quantity: 1, status: 'Available' })
  expect(
    matches([item, bottom, { ...item, status: 'Laundry' }, { ...item, quantity: 0 }], '', ''),
  ).toMatchObject([{ pieces: [item, bottom] }])
  expect(matches([item], '', '')).toEqual([])
})
it('normalizes tracking links, preserves variants and proposes destinations', () => {
  expect(cleanUrl('https://SHOP.EXAMPLE/?utm_test=1&size=M')).toBe('https://shop.example/?size=M')
  for (const url of [
    'javascript:alert(1)',
    'http://example.org',
    'https://x:y@example.org',
    'https://example.org:234',
  ])
    expect(() => cleanUrl(url)).toThrow()
  expect(suggest('Movie trailer')).toBe('shows')
  expect(suggest('Buy a coat')).toBe('wishes')
})
import { product } from '../src/features/product'
it('extracts authorized Product data without fetching remote images or accepting unsafe links', () => {
  const p = {
    '@type': 'Product',
    name: 'Bag',
    offers: { price: '12.30', priceCurrency: 'INR' },
    image: 'https://example.invalid/image.png',
  }
  expect(product(JSON.stringify({ '@graph': [p] }))).toMatchObject({
    title: 'Bag',
    offer: { price: 1230, currency: 'INR' },
    image: undefined,
  })
  expect(product(JSON.stringify({ ...p, image: 'data:image/png;base64,AQ==' })).image).toBe(
    'data:image/png;base64,AQ==',
  )
  expect(() => product(JSON.stringify({ ...p, url: 'javascript:alert(1)' }))).toThrow()
})
import { search } from '../src/features/search'
it('grounds personal answers in matching actual entries only', () => {
  const p = blank('profiles', { currency: 'INR' })
  const day = '2026-04-22'
  const expense = blank('transactions', { status: 'Expense', day, amount: 8299, currency: 'INR' })
  const rows = [
    expense,
    blank('inventory', { title: 'Charger', location: 'Laptop sleeve' }),
    blank('workouts', { day, status: 'Planned', title: 'Squats' }),
    blank('workouts', { day: '2026-04-20', status: 'Completed', title: 'Pull ups' }),
  ]
  expect(search(rows, 'Where is my charger?', day, p).answer).toContain('Laptop sleeve')
  expect(search(rows, 'How much did I spend?', day, p).answer).toContain('82.99')
  expect(search(rows, 'Latest workout', day, p).answer).toContain('Pull ups')
})
