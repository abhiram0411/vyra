import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { modules, scheduled, shift, type Entry } from '../model'
import './diary.css'

const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })
const shortDay = new Intl.DateTimeFormat('en-GB', { weekday: 'short' })
const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
const inRange = (date: string) => date >= '0001-01-01' && date <= '9999-12-31'
const dateOf = (day: string) => new Date(day + 'T12:00')
const weekday = (day: string) => (new Date(day).getUTCDay() + 6) % 7
const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00')
const views = ['Month', 'Week', 'Day'] as const
type View = (typeof views)[number]
type Actions = {
  edit: (row: Entry) => void
  create: (date: string, clock?: string) => void
}

function minutes(value: string) {
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5))
}

// Give each overlapping group its own lanes. A short event still has a
// tappable target, even at the last minute of the day. Never change its time.
function layoutHours(entries: Entry[]) {
  const blocks = entries
    .filter((r) => r.clock)
    .map((row) => {
      const start = minutes(row.clock!)
      const end = row.ends ? minutes(row.ends) : start + 30
      return {
        row,
        start: Math.min(start, 1410),
        end: Math.min(1440, Math.max(start + 30, end)),
        lane: 0,
        width: 1,
      }
    })
    .sort((a, b) => a.start - b.start || b.end - a.end)
  const ends: number[] = []
  let until = 0,
    group = 0
  function finish(i: number) {
    for (let n = group; n < i; n++) blocks[n].width = ends.length
    group = i
    ends.length = 0
  }
  blocks.forEach((block, i) => {
    if (block.start >= until) finish(i)
    const gap = ends.findIndex((end) => end <= block.start)
    block.lane = gap < 0 ? ends.length : gap
    ends[block.lane] = block.end
    until = Math.max(until, block.end)
  })
  finish(blocks.length)
  return blocks
}

function CalendarEntry({
  row,
  edit,
  style,
}: {
  row: Entry
  edit: Actions['edit']
  style?: CSSProperties
}) {
  const when = row.clock
    ? row.clock.slice(0, 5) + (row.ends ? '–' + row.ends.slice(0, 5) : '')
    : 'All day'
  const label = modules[row.kind] + ' · ' + row.title + (style ? ' ' : ', ') + when
  return (
    <button
      className="diary-entry"
      style={style}
      data-kind={row.kind}
      data-complete={row.done || row.status === 'Completed'}
      aria-label={'Open ' + label}
      title={label}
      onClick={() => edit(row)}
    >
      <span>{row.clock && !style ? row.title + ', ' + when : row.title}</span>
      {style && Number(style.height) >= 46 && <small>{' ' + when}</small>}
    </button>
  )
}

function Hours({
  dates,
  byDay,
  day,
  today,
  time,
  edit,
  create,
  openDay,
}: Actions & {
  dates: string[]
  byDay: Map<string, Entry[]>
  day: string
  today: string
  time: string
  openDay: (date: string) => void
}) {
  const grid = useRef<HTMLDivElement>(null)
  const columns = dates.map((date) => {
    const entries = byDay.get(date) || []
    const timed = layoutHours(entries)
    return { date, timed, untimed: entries.filter((row) => !row.clock) }
  })
  const widths = columns.map((c) => Math.max(106, ...c.timed.map((t) => t.width * 106)))
  const tracks = widths.map((width) => 'minmax(' + width + 'px, 1fr)')
  // Recenter on a date or viewport change, never on a clock tick or edit.
  useLayoutEffect(() => {
    const table = grid.current
    const column = table?.querySelector<HTMLElement>('[data-hour-day="' + day + '"]')
    if (!table || !column) return
    const first = column.querySelector<HTMLElement>('.diary-entry')
    table.scrollTop = first ? Math.max(0, first.offsetTop - 92) : 7 * 60
    let previousWidth = 0
    const center = () => {
      if (previousWidth === table.clientWidth) return
      previousWidth = table.clientWidth
      const free = table.clientWidth - 54 - column.offsetWidth
      table.scrollLeft = column.offsetLeft - 54 - Math.max(0, free / 2)
    }
    center()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(center)
    observer.observe(table)
    return () => observer.disconnect()
  }, [day])
  return (
    <div className="diary-hours" ref={grid} role="region" aria-label="Hourly schedule" tabIndex={0}>
      <div
        className="diary-times"
        style={{
          gridTemplateColumns: '54px ' + tracks.join(' '),
          minWidth: widths.reduce((sum, w) => sum + w, 54),
        }}
      >
        <span className="diary-caption-cell diary-corner">24 h</span>
        {columns.map(({ date }) =>
          dates.length === 1 ? (
            <div className="diary-head" key={date} aria-current={today === date ? 'date' : undefined}>
              {shortDay.format(dateOf(date))} <span>{Number(date.slice(-2))}</span>
            </div>
          ) : (
            <button
              key={date}
              className="diary-head"
              aria-label={'View ' + shortDay.format(dateOf(date)) + ' ' + longDate.format(dateOf(date))}
              aria-current={today === date ? 'date' : undefined}
              data-selected={date === day}
              onClick={() => openDay(date)}
            >
              {shortDay.format(dateOf(date))} <span>{Number(date.slice(-2))}</span>
            </button>
          ),
        )}
        <span className="diary-gutter diary-whole">All day</span>
        {columns.map(({ date, untimed }) => (
          <div key={date} className="diary-all">
            {untimed.map((row) => (
              <CalendarEntry key={row.kind + row.id} row={row} edit={edit} />
            ))}
            <button
              className="diary-add"
              aria-label={'Add all-day event on ' + date}
              onClick={() => create(date)}
            >
              <Plus size={15} />
            </button>
          </div>
        ))}
        <div className="diary-gutter diary-scale" aria-hidden="true">
          {hours.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>
        {columns.map(({ date, timed }, x) => (
          <div key={date} data-hour-day={date} className="diary-track">
            {hours.map((h, i) => (
              <button
                className="diary-slot"
                key={h}
                tabIndex={day === date && i === 9 ? 0 : -1}
                aria-label={'Add event on ' + date + ' at ' + h}
                data-slot={x * 24 + i}
                onClick={() => create(date, h)}
                onKeyDown={(event) => {
                  if (event.ctrlKey || event.metaKey || event.altKey) return
                  const target: Record<string, number> = {
                    ArrowDown: Math.min(23, i + 1),
                    ArrowUp: Math.max(0, i - 1),
                    ArrowLeft: i - 24,
                    ArrowRight: i + 24,
                    Home: 0,
                    End: 23,
                  }
                  const offset = target[event.key]
                  if (offset === undefined) return
                  event.preventDefault()
                  grid.current
                    ?.querySelector<HTMLButtonElement>('[data-slot="' + (x * 24 + offset) + '"]')
                    ?.focus()
                }}
              />
            ))}
            {timed.map(({ row, lane, width, start, end }) => (
              <CalendarEntry
                key={row.kind + row.id}
                row={row}
                edit={edit}
                style={{
                  top: start,
                  height: end - start - 2,
                  left: (100 * lane) / width + '%',
                  width: 'calc(' + 100 / width + '% - 3px)',
                }}
              />
            ))}
            {today === date && (
              <span
                aria-label={'Current time ' + time}
                role="img"
                className="diary-now"
                style={{ top: minutes(time) }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export function MonthAgenda({
  day,
  select,
  today,
  rows,
  time,
  edit,
  create,
}: Actions & {
  day: string
  select: (day: string) => void
  today: string
  rows: Entry[]
  time: string
}) {
  const [view, setView] = useState<View>('Month')
  const compact = view === 'Day'
  const first = day.slice(0, 7) + '-01'
  const start = shift(first, -weekday(first))
  const from = shift(day, -weekday(day))
  const dates = compact ? [day] : Array.from({ length: 7 }, (_, i) => shift(from, i)).filter(inRange)
  const monthDays = new Date(first + 'T12:00Z')
  monthDays.setUTCMonth(monthDays.getUTCMonth() + 1, 0)
  const size = Math.ceil((weekday(first) + monthDays.getUTCDate()) / 7) * 7
  const label =
    view === 'Month'
      ? monthYear.format(dateOf(day))
      : compact
        ? longDate.format(dateOf(day))
        : longDate.formatRange(dateOf(dates[0]), dateOf(dates.at(-1)!))
  const move = (n: number) => (view === 'Month' ? shift(day, 0, n) : shift(day, n * (compact ? 1 : 7)))
  const byDay = new Map<string, Entry[]>()
  for (const row of rows) {
    if (!row.day || !scheduled(row)) continue
    const bucket = byDay.get(row.day)
    if (bucket) bucket.push(row)
    else byDay.set(row.day, [row])
  }
  for (const list of byDay.values()) list.sort((a, b) => (a.clock || '').localeCompare(b.clock || ''))
  function openDay(date: string) {
    select(date)
    setView('Day')
  }
  const selected = useRef<HTMLButtonElement>(null)
  const badge = useRef<HTMLSpanElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const origin = useRef<DOMRect | null>(null)
  const keyboard = useRef(false)

  useLayoutEffect(() => {
    if (keyboard.current) {
      keyboard.current = false
      selected.current?.focus()
    }
    const source = origin.current
    origin.current = null
    if (!source) return
    const target = compact ? badge.current : selected.current
    const focus = compact ? back.current : selected.current
    focus?.focus({ preventScroll: true })
    focus?.scrollIntoView({ block: 'nearest' })
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    if (!target?.animate || media.matches) return
    const motion = document.documentElement.dataset.motion
    if (motion === 'subtle' || motion === 'reduced') return
    const dest = target.getBoundingClientRect()
    const x = source.left + source.width / 2 - dest.left - dest.width / 2
    const y = source.top + source.height / 2 - dest.top - dest.height / 2
    const anim = target.animate(
      [
        { transform: 'translate(' + x + 'px, ' + y + 'px) scale(' + (compact ? 0.8 : 1.15) + ')' },
        { transform: 'none' },
      ],
      { duration: compact ? 340 : 250, easing: 'cubic-bezier(.2,0,0,1)' },
    )
    const stop = () => anim.cancel()
    media.addEventListener('change', stop)
    return () => {
      media.removeEventListener('change', stop)
      stop()
    }
  }, [day, compact])

  return (
    <section className="card stack calendar diary" aria-label="Calendar and agenda">
      <div className="diary-toolbar">
        <div className="diary-nav">
          <button onClick={() => select(today)}>Today</button>
          {[-1, 1].map((step) => {
            const to = move(step)
            return (
              <button
                key={step}
                className="icon-btn"
                aria-label={(step < 0 ? 'Previous ' : 'Next ') + view.toLowerCase()}
                disabled={!inRange(to)}
                onClick={() => select(to)}
              >
                {step < 0 ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
              </button>
            )
          })}
        </div>
        <h2 aria-live="polite">{label}</h2>
        <div className="diary-switch" role="group" aria-label="Calendar view">
          {views.map((v) => (
            <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>
              {v}
            </button>
          ))}
        </div>
      </div>
      {compact && (
        <div className="diary-return">
          <button
            className="ghost"
            ref={back}
            onClick={() => {
              origin.current = badge.current?.getBoundingClientRect() ?? null
              setView('Month')
            }}
          >
            <ArrowLeft size={17} />
            Back to month
          </button>
          <span className="diary-number" ref={badge} aria-hidden="true">
            {Number(day.slice(-2))}
          </span>
        </div>
      )}
      {view === 'Month' ? (
        <div className="month">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((name) => (
            <small key={name}>{name}</small>
          ))}
          {Array.from({ length: size }, (_, i) => {
            const date = shift(start, i)
            if (!inRange(date)) return <div className="diary-cell" key={i} />
            const entries = byDay.get(date) || []
            const name = longDate.format(dateOf(date))
            const open = (el: HTMLElement) => {
              origin.current = el.getBoundingClientRect()
              openDay(date)
            }
            return (
              <div key={date} className="diary-cell" data-outside={date.slice(0, 7) !== day.slice(0, 7)}>
                <button
                  className="diary-day"
                  ref={day === date ? selected : null}
                  tabIndex={day === date ? 0 : -1}
                  aria-label={name + ', ' + entries.length + ' scheduled'}
                  aria-pressed={day === date}
                  aria-current={today === date ? 'date' : undefined}
                  onKeyDown={(event) => {
                    const offset: Record<string, number> = {
                      ArrowLeft: -1,
                      ArrowRight: 1,
                      ArrowUp: -7,
                      ArrowDown: 7,
                      Home: -(i % 7),
                      End: 6 - (i % 7),
                    }
                    const delta = offset[event.key]
                    if (delta === undefined || event.altKey || event.ctrlKey || event.metaKey) return
                    event.preventDefault()
                    const next = shift(date, delta)
                    if (!delta || !inRange(next)) return
                    keyboard.current = true
                    select(next)
                  }}
                  onClick={(event) => open(event.currentTarget)}
                >
                  <span>{Number(date.slice(-2))}</span>
                </button>
                {entries.length > 0 && (
                  <small className="diary-count" aria-hidden="true">
                    {entries.length}
                  </small>
                )}
                {entries.slice(0, 2).map((row) => (
                  <CalendarEntry key={row.kind + row.id} row={row} edit={edit} />
                ))}
                {entries.length > 2 && (
                  <button
                    className="diary-more"
                    aria-label={'+' + (entries.length - 2) + ' more on ' + name}
                    onClick={(event) => open(event.currentTarget)}
                  >
                    +{entries.length - 2} more
                  </button>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <Hours
          key={view}
          dates={dates}
          day={day}
          today={today}
          time={time}
          byDay={byDay}
          edit={edit}
          create={(date, clock) => {
            select(date)
            create(date, clock)
          }}
          openDay={openDay}
        />
      )}
      <div className="between diary-caption">
        <div>
          <h2 aria-live="polite">Agenda · {day}</h2>
          <small className="muted">{byDay.get(day)?.length ?? 0} scheduled</small>
        </div>
        <input
          type="date"
          aria-label="Agenda date"
          value={day}
          min="0001-01-01"
          max="9999-12-31"
          onChange={(e) => e.target.validity.valid && e.target.value && select(e.target.value)}
        />
      </div>
    </section>
  )
}

export function ProgressRing({ value, max, label }: { value: number; max: number; label: string }) {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return null
  const ratio = Math.min(1, Math.max(0, value / max))
  const amount = number.format(value) + ' of ' + number.format(max)
  const percent = number.format((value / max) * 100) + '%'
  return (
    <div
      className="diary-progress"
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.max(0, Math.min(max, value))}
      aria-valuemax={max}
      aria-valuetext={amount + ', ' + percent}
    >
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r="23" stroke="var(--border)" />
        <circle
          cx="28"
          cy="28"
          r="23"
          stroke={value > max ? 'var(--warning)' : 'var(--accent)'}
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - ratio * 100}
          transform="rotate(-90 28 28)"
        />
      </svg>
      <div>
        <small className="muted">{label}</small>
        <p>
          {amount} · {percent}
        </p>
      </div>
    </div>
  )
}
