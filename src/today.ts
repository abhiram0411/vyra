import { agendaRows } from './organize'
import { modules, scheduled, shift, type Entry } from './model'
import type { Page } from './contract'

export function dayPlan(rows: Entry[], enabled: Page[], today: string, now: number, time = '00:00') {
  const shown = agendaRows(rows).filter((r) => enabled.includes(modules[r.kind]))
  const active = shown.find((r) => r.kind === 'workouts' && r.status === 'Active')
  const upcoming = shown
    .filter(
      (r) =>
        scheduled(r) &&
        !r.done &&
        !r.dismissed &&
        ['tasks', 'events', 'workouts'].includes(r.kind) &&
        r.status !== 'Completed' &&
        (r.kind !== 'events' ||
          r.day! > today ||
          (r.day === today && (!r.ends || r.ends.slice(0, 5) > time))) &&
        (!r.snooze || Date.parse(r.snooze) <= now),
    )
    .sort((a, b) => (a.day! + (a.clock || '')).localeCompare(b.day! + (b.clock || '')))
  const next = active ?? upcoming[0]
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = shift(today, i - 6)
    const daily = shown.filter((r) => r.day === day)
    return {
      day,
      tasks: daily.filter((r) => r.kind === 'tasks' && r.done).length,
      workouts: daily.filter((r) => r.kind === 'workouts' && r.status === 'Completed').length,
      meals: daily.filter((r) => r.kind === 'foods' && r.status === 'Consumed').length,
    }
  })
  const agenda = shown
    .filter((r) => scheduled(r) && r.kind !== 'tasks' && r.day === today)
    .sort((a, b) => (a.clock || '').localeCompare(b.clock || ''))
  return { next, week, agenda }
}
