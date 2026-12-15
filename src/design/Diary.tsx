import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { scheduled, shift, type Entry } from '../model'
import './diary.css'

const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
const inRange = (date: string) => date >= '0001-01-01' && date <= '9999-12-31'

export function MonthAgenda({
  day,
  select,
  today,
  rows,
}: {
  day: string
  select: (day: string) => void
  today: string
  rows: Entry[]
}) {
  const first = day.slice(0, 7) + '-01'
  const start = shift(first, -((new Date(first).getUTCDay() + 6) % 7))
  const counts = new Map<string, number>()
  for (const row of rows) {
    if (row.day && scheduled(row)) counts.set(row.day, (counts.get(row.day) ?? 0) + 1)
  }
  const [compact, focusDay] = useState(false)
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
      {compact ? (
        <button
          className="diary-back"
          ref={back}
          onClick={() => {
            origin.current = badge.current?.getBoundingClientRect() ?? null
            focusDay(false)
          }}
        >
          <ArrowLeft size={17} /> Back to month
        </button>
      ) : (
        <>
          <div className="between">
            <h2 aria-live="polite">
              {new Date(first + 'T12:00').toLocaleDateString('en', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="row">
              <button
                className="icon-btn"
                aria-label="Previous month"
                disabled={first === '0001-01-01'}
                onClick={() => select(shift(first, 0, -1))}
              >
                <ArrowLeft size={17} />
              </button>
              <button onClick={() => select(today)}>Today</button>
              <button
                className="icon-btn"
                aria-label="Next month"
                disabled={first === '9999-12-01'}
                onClick={() => select(shift(first, 0, 1))}
              >
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
          <div className="month">
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
              <small key={d}>{d}</small>
            ))}
            {Array.from({ length: 42 }, (_, i) => {
              const d = shift(start, i)
              if (!inRange(d)) return <span aria-hidden="true" key={i} />
              const count = counts.get(d) ?? 0
              return (
                <button
                  key={d}
                  ref={day === d ? selected : null}
                  tabIndex={day === d ? 0 : -1}
                  aria-label={longDate.format(new Date(d + 'T12:00')) + ', ' + count + ' scheduled'}
                  aria-pressed={day === d}
                  aria-current={today === d ? 'date' : undefined}
                  className={d.slice(0, 7) !== day.slice(0, 7) ? 'muted' : ''}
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
                    if (!delta) return
                    const next = shift(d, delta)
                    if (!inRange(next)) return
                    keyboard.current = true
                    select(next)
                  }}
                  onClick={(event) => {
                    origin.current = event.currentTarget.getBoundingClientRect()
                    select(d)
                    focusDay(true)
                  }}
                >
                  {+d.slice(-2)}
                  {count > 0 && <i />}
                </button>
              )
            })}
          </div>
        </>
      )}
      <div className="between diary-caption">
        <div className="row">
          {compact && (
            <span aria-hidden="true" ref={badge} className="diary-number">
              {day.slice(-2)}
            </span>
          )}
          <div>
            <h2 aria-live="polite">Agenda · {day}</h2>
            <small className="muted">{counts.get(day) ?? 0} scheduled</small>
          </div>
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
