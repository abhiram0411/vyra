import { useState } from 'react'
import { blank, parseMoney, money, rounded, type Entry } from '../model'
import type { Context } from '../workspace'
import { dailyValues, workoutMetrics, healthMetrics, type Metric } from './activity'
import { foods } from './foods'

const displayDate = (date: string) =>
  new Date(date + 'T12:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
export function Trends({ ctx, day }: { ctx: Context; day: string }) {
  const { page, rows, profile } = ctx
  const finance = page === 'Finance'
  const metrics: readonly Metric[] = finance
    ? ['spending', 'income']
    : page === 'Fitness'
      ? workoutMetrics
      : healthMetrics
  const [metric, choose] = useState<Metric>(metrics[0])
  const [monthly, period] = useState(finance)
  const [highlight, focus] = useState('')
  const values = dailyValues(rows, day, monthly, metric, profile)
  const recorded = values.filter((v) => v.value != null)
  const peak = Math.max(0.01, ...recorded.map((v) => Math.abs(v.value!)))
  const total = recorded.reduce((n, v) => n + v.value!, 0)
  const unit =
    metric === 'water'
      ? 'ml'
      : metric === 'calories'
        ? 'kcal'
        : metric === 'volume'
          ? profile.units
          : page === 'Nutrition'
            ? 'g'
            : metric
  const fmt = (n: number | null) =>
    n === null ? 'No complete log' : finance ? money(n, profile.currency) : rounded(n) + ' ' + unit
  const detail = values.find((v) => v.day === highlight) || values.find((v) => v.day === day)!
  return (
    <section className="trends stack" aria-label={page + ' trends'}>
      <div className="between">
        <div>
          <h2>{page === 'Fitness' ? 'Training history' : finance ? 'Cash flow' : 'Nutrition trends'}</h2>
          <small className="muted">
            {displayDate(values[0].day)} – {displayDate(values.at(-1)!.day)}
          </small>
        </div>
        <div className="tabs">
          {['Weekly', 'Monthly'].map((label, i) => (
            <button
              key={label}
              aria-pressed={monthly === !!i}
              onClick={() => {
                period(!!i)
                focus('')
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="between">
        <strong>{recorded.length ? fmt(total) : 'No complete logs yet'}</strong>
        <select
          aria-label="Chart metric"
          value={metric}
          onChange={(e) => choose(e.target.value as Metric)}
        >
          {metrics.map((k) => (
            <option key={k} value={k}>
              {k === 'spending' ? 'Net spending' : k[0].toUpperCase() + k.slice(1)}
            </option>
          ))}
        </select>
      </div>
      <div className="trend-scroll" tabIndex={monthly ? 0 : undefined}>
        <div className="trend-bars" data-month={monthly} role="group" aria-label={'Daily ' + metric}>
          {values.map(({ day: date, value }, i) => {
            const label = displayDate(date) + ' · ' + fmt(value)
            return (
              <button
                key={date}
                className="trend-column"
                aria-label={label}
                aria-pressed={detail.day === date}
                title={label}
                onClick={() => focus(date)}
                onFocus={() => focus(date)}
                data-refund={value != null && value < 0}
              >
                <span>
                  {!monthly && value !== null && (finance ? rounded(value / 100) : rounded(value))}
                </span>
                <i style={{ height: value === null ? 0 : Math.max(3, (Math.abs(value) / peak) * 94) }} />
                <small>{monthly ? i + 1 : ['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</small>
              </button>
            )
          })}
        </div>
      </div>
      <div className="between">
        <output>
          {displayDate(detail.day)} · {fmt(detail.value)}
        </output>
        <small className="muted">
          {recorded.length} of {values.length} days logged{finance ? ' · Refunds reduce spending' : ''}
        </small>
      </div>
    </section>
  )
}

export function MealSearch({ ctx, day }: { ctx: Context; day: string }) {
  const [query, search] = useState('')
  const [limit, more] = useState(6)
  const text = query.trim().toLowerCase()
  const words = text.split(/\s+/)
  const matches = (title: string) => words.every((w) => title.toLowerCase().includes(w))
  const saved = ctx.rows.filter((r) => r.kind === 'foods' && r.status === 'Reusable' && matches(r.title))
  const results: Partial<Entry>[] = text
    ? foods
        .filter(([name]) => matches(name))
        .sort(
          ([a], [b]) =>
            Number(b.toLowerCase().startsWith(text)) - Number(a.toLowerCase().startsWith(text)),
        )
        .map(([title, calories, protein, carbs, fat, fibre]) => ({
          title,
          calories,
          protein,
          carbs,
          fat,
          fibre,
          basis: '100 g',
        }))
    : []
  const all = [...saved, ...results]
  return (
    <section className="stack meal-search">
      <div className="between">
        <h2>Log a meal</h2>
        <button
          onClick={() =>
            ctx.add('foods', { title: query.trim().slice(0, 200), basis: 'Serving', status: 'Reusable' })
          }
        >
          Custom meal
        </button>
      </div>
      <input
        type="search"
        aria-label="Search foods and meals"
        placeholder="Search meals, rice, roti, eggs…"
        value={query}
        onChange={(e) => {
          search(e.target.value)
          more(6)
        }}
      />
      {text && all.length === 0 && (
        <p>No results. Save a custom meal with the values from your recipe or label.</p>
      )}
      {text &&
        all
          .slice(0, limit)
          .map(({ title, calories, protein, carbs, fat, fibre, basis, id, category }, i) => (
            <button
              className="food-hit"
              key={id || i}
              onClick={() =>
                ctx.add('foods', {
                  title,
                  calories,
                  protein,
                  carbs,
                  fat,
                  fibre,
                  basis,
                  category: category || 'Meal',
                  day,
                  status: 'Consumed',
                  quantity: basis === '100 g' ? 100 : 1,
                })
              }
            >
              <span>
                {title}
                <small>
                  {id ? 'My meal' : 'USDA'} · per {basis?.toLowerCase()}
                </small>
              </span>
              <span>
                {calories ?? '—'} kcal<small>{protein ?? '—'} g protein</small>
              </span>
            </button>
          ))}
      {text && all.length > limit && <button onClick={() => more(limit + 8)}>More foods</button>}
      <small className="muted">
        Food nutrition data from{' '}
        <a href="https://tempolife.app" target="_blank" rel="noreferrer">
          TempoLife
        </a>
        ,{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
          CC BY 4.0
        </a>
        . Selected USDA values per 100 g. Check preparation and portion size.
      </small>
    </section>
  )
}

const presets = ['Food', 'Travel', 'Shopping', 'Bills', 'Health', 'Fun', 'Other']
export function ExpenseBar({ ctx, day }: { ctx: Context; day: string }) {
  const [category, pick] = useState(presets[0])
  const [amount, enter] = useState('')
  const [error, report] = useState('')
  const date = day.slice(0, 7) === ctx.today.slice(0, 7) ? ctx.today : day
  return (
    <form
      className="stack expense-bar"
      onSubmit={async (e) => {
        e.preventDefault()
        try {
          const minor = parseMoney(amount)
          if (!minor) throw Error('Enter an amount above zero.')
          report('')
          const ok = await ctx.write([
            blank('transactions', {
              status: 'Expense',
              title: category,
              category,
              amount: minor,
              currency: ctx.profile.currency,
              day: date,
            }),
          ])
          if (ok) enter('')
        } catch (err) {
          report((err as Error).message)
        }
      }}
    >
      <div className="between">
        <h2>Quick expense</h2>
        <small>
          {displayDate(date)} · {ctx.profile.currency}
        </small>
      </div>
      <div className="tabs">
        {presets.map((c) => (
          <button type="button" key={c} aria-pressed={category === c} onClick={() => pick(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="row">
        <input
          inputMode="decimal"
          aria-label="Expense amount"
          placeholder="0.00"
          maxLength={12}
          required
          value={amount}
          onChange={(e) => enter(e.target.value)}
        />
        <button className="primary" disabled={ctx.busy}>
          Save expense
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
