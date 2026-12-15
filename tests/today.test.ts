import { expect, it } from 'vitest'
import { normalizeLayout } from '../src/design/layout'
import { blank } from '../src/model'
import { dayPlan } from '../src/today'

it('restores new slots, drops invalid and duplicate names, and keeps hidden positions', () => {
  const clean = normalizeLayout({
    order: ['Calendar', 'Calendar', null, 'Bad'],
    pins: ['Finance', 'Calendar', 'Bad'],
    hidden: ['Finance'],
    rediscover: 'yes',
  })
  expect(clean).toEqual({
    order: ['Calendar', 'Planner', 'Fitness', 'Nutrition', 'Finance', 'Inbox'],
    pins: ['Calendar'],
    hidden: ['Finance'],
    rediscover: false,
  })
  expect(normalizeLayout(clean)).toEqual(clean)
  expect(normalizeLayout(null)).toEqual(normalizeLayout({ order: 'old' }))
})

it('picks an active session first and never projects hidden, completed or snoozed items', () => {
  const today = '2026-01-02'
  const now = Date.parse(today)
  const active = blank('workouts', { status: 'Active', day: '2026-01-01' })
  const early = blank('events', { day: today, clock: '06:00' })
  const task = blank('tasks', { day: '2026-01-01' })
  const rows = [
    early,
    task,
    active,
    blank('tasks', { day: '2025-12-25', done: true }),
    blank('tasks', { day: '2025-12-28', snooze: '2026-01-03' }),
  ]
  expect(dayPlan(rows, ['Fitness', 'Planner', 'Calendar'], today, now).next).toBe(active)
  expect(dayPlan(rows, ['Planner', 'Calendar'], today, now).next).toBe(task)
  expect(dayPlan(rows, ['Calendar'], today, now).next).toBe(early)
  expect(dayPlan(rows, ['Home'], today, now).next).toBeUndefined()
})

it('counts only actual activity in the local seven-day window, including across years', () => {
  const today = '2026-01-02'
  const rows = [
    blank('workouts', { day: today, status: 'Completed' }),
    blank('foods', { day: today, status: 'Planned' }),
    blank('tasks', { day: '2025-12-27', done: true }),
    blank('tasks', { day: '2025-12-26', done: true }),
  ]
  const { week } = dayPlan(rows, ['Planner', 'Fitness', 'Nutrition'], today, Date.parse(today))
  expect(week[0]).toMatchObject({ day: '2025-12-27', tasks: 1 })
  expect(week[6]).toMatchObject({ workouts: 1, meals: 0 })
  expect(dayPlan(rows, ['Home'], today, 0).week[6].workouts).toBe(0)
})
