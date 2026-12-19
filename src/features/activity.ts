import { changeTag, mark } from '../organize'
import { nutrition, shift, type Entry } from '../model'

export const muscles = [
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
  'Push',
  'Pull',
  'Upper body',
  'Lower body',
  'Full body',
  'Cardio',
]
export function elapsed(row: Entry, now: number) {
  const start = Number(mark(row, 'started'))
  const previous = Number(mark(row, 'elapsed'))
  const delta = start > 0 && Number.isFinite(start) ? Math.max(0, now - start) : 0
  return (Number.isSafeInteger(previous) && previous > 0 ? previous : 0) + delta
}
export function stopTimer(row: Entry, now: number) {
  return changeTag(changeTag(row, 'elapsed', String(elapsed(row, now))), 'started', '')
}
export function duration(ms: number) {
  const n = Math.floor(ms / 1000)
  return [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
}

export const healthMetrics = ['calories', 'protein', 'carbs', 'fat', 'fibre', 'water'] as const
export const workoutMetrics = ['sets', 'reps', 'volume', 'minutes'] as const
export type Metric =
  (typeof healthMetrics)[number] | (typeof workoutMetrics)[number] | 'spending' | 'income'
export function dailyValues(
  rows: Entry[],
  date: string,
  monthly: boolean,
  metric: Metric,
  profile: Entry,
) {
  const start = monthly
    ? date.slice(0, 7) + '-01'
    : shift(date, -((new Date(date + 'T12:00Z').getUTCDay() + 6) % 7))
  const count = monthly ? Number(shift(shift(start, 0, 1), -1).slice(-2)) : 7
  const days = new Map<string, Entry[]>()
  for (const r of rows) {
    if (!r.day) continue
    if (!days.has(r.day)) days.set(r.day, [])
    days.get(r.day)!.push(r)
  }
  return Array.from({ length: count }, (_, i) => {
    const day = shift(start, i)
    const entries = days.get(day) || []
    if (metric === 'spending' || metric === 'income') {
      const items = entries.filter(
        (r) =>
          r.kind === 'transactions' &&
          r.currency === profile.currency &&
          (metric === 'income'
            ? r.status === 'Income'
            : r.status === 'Expense' || r.status === 'Refund'),
      )
      return {
        day,
        value: items.length
          ? items.reduce((n, r) => n + (r.status === 'Refund' ? -1 : 1) * (r.amount || 0), 0)
          : null,
      }
    }
    if (metric === 'sets' || metric === 'reps' || metric === 'volume' || metric === 'minutes') {
      const logs = entries.filter((r) => r.kind === 'workouts' && r.status === 'Completed')
      let value = 0,
        tracked = false
      for (const log of logs) {
        if (metric === 'minutes') {
          if (mark(log, 'elapsed')) {
            tracked = true
            value += elapsed(log, 0) / 60000
          }
          continue
        }
        const factor = log.units === profile.units ? 1 : log.units === 'lb' ? 0.45359237 : 1 / 0.45359237
        for (const s of log.sets || [])
          if (s.actual) {
            tracked = true
            value += metric === 'sets' ? 1 : metric === 'reps' ? s.reps : s.weight * s.reps * factor
          }
      }
      return { day, value: tracked ? value : null }
    }
    const hasEntry = entries.some((r) =>
      metric === 'water'
        ? r.kind === 'drinks' && r.category === 'Water'
        : r.kind === 'foods' && r.status === 'Consumed',
    )
    const food = nutrition(entries, day)
    return {
      day,
      value: hasEntry && (metric === 'water' || !food.unknown.has(metric)) ? food[metric] : null,
    }
  })
}
