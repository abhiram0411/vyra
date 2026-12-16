import { ChevronLeft, ChevronRight, LockKeyhole, LockKeyholeOpen } from 'lucide-react'
import { blank, shift, type Entry } from '../model'
import { changeTag, locked, mark, performance, resting } from '../organize'
import type { Context } from '../workspace'

export function Week({ ctx, day, select }: { ctx: Context; day: string; select: (s: string) => void }) {
  const fitness = ctx.page === 'Fitness'
  const monday = shift(day, -((new Date(day + 'T12:00Z').getUTCDay() + 6) % 7))
  const dates = Array.from({ length: 7 }, (_, i) => shift(monday, i))
  const rows = ctx.rows.filter((r) =>
    fitness
      ? r.kind === 'workouts'
      : r.kind === 'tasks' || (r.kind === 'events' && !ctx.profile.hidden?.includes('Calendar')),
  )
  const daily = rows.filter((r) => r.day === day)
  const tasks = daily.filter((r) => r.kind === 'tasks' && !r.done).length
  const events = daily
    .filter((r) => r.kind === 'events')
    .sort((a, b) => (a.clock || '').localeCompare(b.clock || ''))
  const rest = daily.find(resting)
  const completed = rows.filter((r) => r.status === 'Completed' && dates.includes(r.day!))
  const sets = completed.flatMap((r) => r.sets || []).filter((s) => s.actual).length
  const display = (date: string) =>
    new Date(date + 'T12:00Z').toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    })
  return (
    <section className="week-plan stack" aria-label="Weekly plan">
      <div className="between">
        <h2>
          {display(monday)} – {display(dates[6])}
        </h2>
        <div className="row">
          <button className="icon-btn" aria-label="Previous week" onClick={() => select(shift(day, -7))}>
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => select(ctx.today)}>This week</button>
          <button className="icon-btn" aria-label="Next week" onClick={() => select(shift(day, 7))}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className="week-days">
        {dates.map((date, i) => {
          const entries = rows.filter((r) => r.day === date)
          const subtitle = entries.some(resting) ? 'Rest' : entries.length ? String(entries.length) : '–'
          return (
            <button
              key={date}
              aria-pressed={day === date}
              aria-current={ctx.today === date ? 'date' : undefined}
              onClick={() => select(date)}
            >
              <span>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}</span>
              <b>{Number(date.slice(-2))}</b>
              <small>{subtitle}</small>
            </button>
          )
        })}
      </div>
      <div className="between">
        <div>
          <h3>
            {display(day)}
            {day === ctx.today ? ' (today)' : ''}
          </h3>
          {fitness ? (
            <small>
              {completed.length} finished this week, {sets} {sets === 1 ? 'set' : 'sets'} logged
            </small>
          ) : (
            <small>
              {tasks} open {tasks === 1 ? 'task' : 'tasks'}, {events.length}{' '}
              {events.length === 1 ? 'event' : 'events'}
            </small>
          )}
        </div>
        <div className="row">
          {fitness ? (
            rest ? (
              <>
                <strong>Rest day</strong>
                <button disabled={ctx.busy} onClick={() => ctx.write([{ ...rest, remove: true }])}>
                  Undo rest day
                </button>
              </>
            ) : (
              <>
                <button onClick={() => ctx.add('workouts', { day, status: 'Planned' })}>
                  Plan workout
                </button>
                {daily.every((r) => r.status === 'Planned') && (
                  <button
                    disabled={ctx.busy}
                    onClick={() =>
                      ctx.write([
                        changeTag(
                          blank('workouts', {
                            title: 'Rest day',
                            day,
                            sets: [],
                            status: 'Planned',
                            units: ctx.profile.units,
                          }),
                          'rest',
                          'yes',
                        ),
                      ])
                    }
                  >
                    Rest day
                  </button>
                )}
              </>
            )
          ) : (
            <button onClick={() => ctx.add('tasks', { day })}>Plan task</button>
          )}
        </div>
      </div>
      {events.length > 0 && (
        <div className="week-events">
          {events.map((r) => (
            <button className="ghost" key={r.id} onClick={() => ctx.edit(r)}>
              <span>{r.clock?.slice(0, 5) || 'All day'}</span> {r.title}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
export function PlanActions({ ctx, plan }: { ctx: Context; plan: Entry }) {
  const state = performance(plan, ctx.rows)
  const fixed = locked(plan)
  const log = ctx.rows.find(
    (r) => r.kind === 'workouts' && r.day === plan.day && mark(r, 'plan') === plan.id,
  )
  return (
    <>
      <button
        disabled={ctx.busy}
        onClick={() => ctx.write([changeTag(plan, 'locked', fixed ? '' : 'yes')])}
      >
        {fixed ? <LockKeyholeOpen size={16} /> : <LockKeyhole size={16} />}
        {fixed ? 'Unlock plan' : 'Lock plan'}
      </button>
      {!fixed && <button onClick={() => ctx.edit(plan)}>Edit plan</button>}
      {log ? (
        <button onClick={() => ctx.edit(log)}>Review actual</button>
      ) : state === 'Skipped' ? (
        <button onClick={() => ctx.write([changeTag(plan, 'skipped', '')])}>Restore plan</button>
      ) : (
        <>
          <button
            className="primary"
            onClick={() =>
              ctx.edit(
                changeTag(
                  blank('workouts', {
                    title: plan.title,
                    day: plan.day,
                    status: 'Completed',
                    units: plan.units,
                  }),
                  'plan',
                  plan.id,
                ),
              )
            }
          >
            Log actual
          </button>
          <button onClick={() => ctx.write([changeTag(plan, 'skipped', 'yes')])}>Skip workout</button>
        </>
      )}
    </>
  )
}
