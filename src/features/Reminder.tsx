import { useEffect, useState } from 'react'
import { preferences, schedules } from '../preferences'
import type { Context } from '../workspace'
import type { Entry } from '../model'

export function Reminder({ ctx, due }: { ctx: Context; due: Entry[] }) {
  const { profile, today, time } = ctx
  const options = preferences(profile)
  const meals = profile.hidden?.includes('Nutrition')
    ? []
    : schedules.slice(0, 4).filter((k) => options[k] === time)
  const scheduled = due.filter(
    (r) =>
      r.day === today &&
      ({
        workouts: options.Workout,
        tasks: options.Task,
        events: options.Event,
      }[r.kind as 'workouts' | 'tasks' | 'events'] || r.clock?.slice(0, 5)) === time,
  )
  const enabled = profile.reminders && options.alerts === 'yes'
  const active = !!profile.reminders && (meals.length > 0 || scheduled.length > 0)
  const minute = today + ' ' + time
  const [dismissed, dismiss] = useState('')
  const shown = active && minute !== dismissed
  useEffect(() => {
    if (!shown || !enabled || !('Notification' in window) || Notification.permission !== 'granted')
      return
    try {
      const notice = new Notification('Daylo', {
        body: 'You have a reminder in your workspace.',
        tag: 'vyra-due',
      })
      return () => notice.close()
    } catch {
      /* In-app reminders still work on browsers without desktop notifications. */
    }
  }, [shown, enabled, minute])
  if (!shown) return null
  const meal = meals[0]
  return (
    <div className="between reminder-banner" role="status">
      <span>
        {meals.join(', ')}
        {meals.length > 0 && scheduled.length > 0 ? ' / ' : ''}
        {scheduled.length > 0 && scheduled.length + ' scheduled now'}
      </span>
      <div className="row">
        {meal && (
          <button
            onClick={() =>
              meal === 'Water'
                ? ctx.add('drinks', { day: today })
                : ctx.add('foods', {
                    day: today,
                    basis: 'Serving',
                    quantity: 1,
                    status: 'Consumed',
                    category: meal,
                  })
            }
          >
            Log {meal.toLowerCase()}
          </button>
        )}
        {!!scheduled.length && <button onClick={() => ctx.edit(scheduled[0])}>Open reminder</button>}
        <button onClick={() => dismiss(minute)}>Dismiss reminder</button>
      </div>
    </div>
  )
}
