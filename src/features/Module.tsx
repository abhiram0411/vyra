import { WardrobeStage } from '../design/WardrobeStage'
import { RestTimer, CategoryTotals } from './SessionTools'
import { Inspector } from '../design/Inspector'
import { MonthAgenda, ProgressRing } from '../design/Diary'
import { icons } from '../design/Primitives'
import { useEffect, useRef, useState } from 'react'
import { useQueries, useQuery } from '@tanstack/react-query'
import { Check, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react'
import type { Context } from '../workspace'
import { PhotoStack, ThemeSwitch } from '../design'
import { image, download, device, local } from '../api'
import {
  blank,
  labels,
  mainKind,
  modules,
  money,
  matches,
  nutrition,
  nutrients,
  spending,
  scheduled,
  rounded,
  due,
  shift,
  cleanUrl,
  type Entry,
} from '../model'
import { searchText } from './search'
const descriptions = {
  Inbox: 'Keep the thought, link or screenshot until you decide where it belongs.',
  Planner: 'Plan your day and keep reusable Before You Leave checklists.',
  Calendar: 'Tasks, appointments, workouts and reminders in one schedule.',
  Notes: 'Write, pin and find your ideas.',
  Fitness: 'Build templates and track the sets you perform.',
  Nutrition: 'Keep a daily diary and reuse foods or meals from your labels.',
  Wardrobe: 'Match available pieces from your inventory.',
  Shopping: 'Save a link and remember why you wanted it.',
  Finance: 'Track income and spending against your monthly budget.',
  Entertainment: 'Keep the next thing you want to watch close by.',
  Collections: 'Group places, websites and inspiration by interest.',
  Inventory: 'Find what you own and see what needs restocking.',
  Settings: 'Manage your profile, appearance and private data.',
  Home: '',
}
function Photos({ rows }: { rows: Entry[] }) {
  const withPhoto = rows.filter((r) => r.photo)
  const results = useQueries({
    queries: withPhoto.map((r) => ({
      queryKey: ['photo', r.photo],
      queryFn: () => image(r.photo!),
      staleTime: Infinity,
    })),
  })
  const photos = results.flatMap((q, i) => (q.data ? [{ src: q.data, title: withPhoto[i].title }] : []))
  return photos.length ? (
    <PhotoStack photos={photos} />
  ) : results.some((q) => q.isError) ? (
    <small>Photo unavailable</small>
  ) : null
}
function Settings({ ctx }: { ctx: Context }) {
  const { session, profile, rows, open } = ctx
  const [msg, tell] = useState('')
  const [exporting, setExporting] = useState(false)
  const activeExport = useRef<AbortController | null>(null)
  useEffect(() => () => activeExport.current?.abort(), [])
  async function backup() {
    if (activeExport.current) return
    const controller = new AbortController()
    activeExport.current = controller
    setExporting(true)
    tell('Preparing your export…')
    try {
      // Uploads reserve storage before the file exists. Only saved entries define attachments.
      const hashes = new Set(rows.flatMap((row) => (row.photo ? [row.photo] : [])))
      const photos: Record<string, string> = {}
      for (const hash of hashes) {
        photos[hash] = await image(hash, controller.signal)
        if (controller.signal.aborted) return
      }
      download(
        'vyra-' + ctx.today + '.json',
        JSON.stringify({ version: 1, records: rows, photos }, null, 2),
      )
      tell('Export ready. Keep this file private.')
    } catch {
      if (!controller.signal.aborted)
        tell('Export failed. Check your saved photos and connection, then retry.')
    } finally {
      activeExport.current = null
      if (!controller.signal.aborted) setExporting(false)
    }
  }
  return (
    <div className="grid">
      <section className="card stack identity">
        <small className="mode-name">
          {device ? 'Browser only' : local ? 'Development' : 'Private beta'}
        </small>
        <h2>{profile.title}</h2>
        <p>{session.user?.email}</p>
        <p className="muted">
          {profile.zone} · {profile.currency} · {profile.units}
        </p>
        <button onClick={() => ctx.edit(profile)}>Edit profile</button>
      </section>
      <section className="card stack">
        <h2>Appearance</h2>
        <div className="between">
          {ctx.look.dark ? 'Dark' : 'Light'} theme <ThemeSwitch {...ctx.look} />
        </div>
        <label>
          Motion style
          <select
            aria-label="Motion style"
            value={ctx.preference}
            onChange={(e) => ctx.setMotion(e.target.value)}
          >
            <option value="cinematic">Cinematic</option>
            <option value="balanced">Balanced</option>
            <option value="subtle">Subtle</option>
            <option value="reduced">Reduced</option>
          </select>
        </label>
        <small>
          {ctx.look.reduced && ctx.preference !== 'reduced'
            ? 'Your system has reduced motion. Your choice will resume when that setting is off.'
            : 'Saved on this device. System motion preferences take priority.'}
        </small>
      </section>
      <section className="card stack">
        <h2>Data & privacy</h2>
        <p>
          {rows.length} / 500 entries ·{' '}
          {rounded((session.media || []).reduce((n, r) => n + r.bytes, 0) / 1048576)} / 10 MiB photos
        </p>
        <small>
          {device
            ? 'Saved only in this browser. Export before clearing site data.'
            : local
              ? 'Development account on this cloud machine. Use test data only.'
              : 'Private Supabase workspace.'}{' '}
          Text recognition runs on your device.
        </small>
        <button onClick={backup} disabled={exporting}>
          Export data
        </button>
        {msg && <p role="status">{msg}</p>}
        <button className="danger" onClick={() => open({ type: 'erase', row: profile })}>
          {device ? 'Clear browser data' : 'Delete account'}
        </button>
      </section>
    </div>
  )
}
function Calendar({ ctx, day, select }: { ctx: Context; day: string; select: (d: string) => void }) {
  const { rows, profile, today, time, write } = ctx
  const visible = rows.filter((r) => !profile.hidden?.includes(modules[r.kind]))
  const dueRows = visible.filter((r) => due(r, today, time))
  return (
    <>
      {profile.reminders && !!dueRows.length && (
        <section className="card stack">
          <h2>Due now</h2>
          {dueRows.map((r) => (
            <div className="between" key={r.id}>
              <button className="ghost" onClick={() => select(r.day!)}>
                {r.title} · {r.day}
              </button>
              <div className="row">
                <button
                  onClick={() => write([{ ...r, snooze: new Date(Date.now() + 3600000).toISOString() }])}
                >
                  Snooze 1h
                </button>
                <button onClick={() => write([{ ...r, dismissed: true }])}>Dismiss</button>
              </div>
            </div>
          ))}
        </section>
      )}
      <MonthAgenda day={day} select={select} today={today} rows={visible} />
    </>
  )
}
function Wardrobe({ ctx }: { ctx: Context }) {
  const [occasion, set] = useState(''),
    [season, pick] = useState('')
  const combos = matches(ctx.rows, occasion, season)
  return (
    <section className="stack">
      <div className="row">
        <label>
          Occasion
          <input value={occasion} onChange={(e) => set(e.target.value)} placeholder="Work, casual…" />
        </label>
        <label>
          Season
          <select value={season} onChange={(e) => pick(e.target.value)}>
            {['', 'Summer', 'Winter', 'Spring', 'Autumn', 'Monsoon'].map((s) => (
              <option key={s} value={s}>
                {s || 'Any'}
              </option>
            ))}
          </select>
        </label>
      </div>
      {combos.length ? (
        <div className="grid">
          {combos.slice(0, 3).map(({ pieces, reason }) => (
            <WardrobeStage
              key={pieces.map((p) => p.id).join()}
              ctx={ctx}
              pieces={pieces}
              reason={reason}
              season={season}
            />
          ))}
        </div>
      ) : (
        <p className="muted">To suggest an outfit, add an available top and bottom or a one-piece.</p>
      )}
    </section>
  )
}
function Summary({ ctx, day, select }: { ctx: Context; day: string; select: (d: string) => void }) {
  const { rows, page, profile } = ctx
  const month = day.slice(0, 7),
    currency = profile.currency!
  const { net, income, budget } = spending(rows, month, currency)
  const food = nutrition(rows, day)
  const values =
    page === 'Finance'
      ? [
          ['Net spending', money(net, currency)],
          ['Income', money(income, currency)],
          ['Budget left', budget ? money(budget - net, currency) : 'Not set'],
        ]
      : [
          ...nutrients.map((k) => [
            k,
            rounded(food[k]) +
              (k === 'calories' ? ' kcal' : ' g') +
              (food.unknown.has(k) ? ' + unknown' : ''),
          ]),
          ['water', food.water + ' ml'],
        ]
  return (
    <div className="card stack">
      <div className="between">
        <h2>{page === 'Finance' ? 'Monthly overview · ' + currency : 'Daily intake'}</h2>
        {page === 'Finance' ? (
          <input
            type="month"
            aria-label="Month"
            value={month}
            onChange={(e) => e.target.value && select(e.target.value + '-01')}
          />
        ) : (
          <input
            type="date"
            aria-label="Diary day"
            value={day}
            onChange={(e) => e.target.value && select(e.target.value)}
          />
        )}
      </div>
      <div className="stat-grid">
        {values.map(([k, v]) => (
          <div key={k}>
            <small className="muted">{k}</small>
            <p>{v}</p>
          </div>
        ))}
      </div>
      {page === 'Finance' && <CategoryTotals rows={rows} month={month} currency={currency} />}
      {page === 'Nutrition' && (
        <div className="row">
          <button onClick={() => ctx.add('drinks', { day, category: 'Water', quantity: 250 })}>
            Log 250 ml water
          </button>
          <small className="muted">Adjust the amount before saving.</small>
        </div>
      )}
      {page === 'Finance' && budget > 0 && (
        <ProgressRing
          label={'Budget spent · ' + currency}
          value={Math.max(0, net) / 100}
          max={budget / 100}
        />
      )}
    </div>
  )
}
function Card({ r, ctx, day }: { r: Entry; ctx: Context; day: string }) {
  const { rows, edit, write, open, today, toggle } = ctx
  const { kind } = r
  const [showDetail, inspect] = useState(false)
  const canOpen =
    !!r.photo || ['shows', 'captures', 'inventory', 'discoveries', 'wishes', 'notes'].includes(kind)
  const { data: photo, isError: photoError } = useQuery({
    queryKey: ['photo', r.photo],
    enabled: showDetail && !!r.photo,
    queryFn: ({ signal }) => image(r.photo!, signal),
    staleTime: Infinity,
  })
  const [checking, check] = useState<number>()
  async function toggleCheck(index: number) {
    if (ctx.busy) return
    check(index)
    try {
      await write([{ ...r, items: r.items?.map((s, j) => (j === index ? { ...s, done: !s.done } : s)) }])
    } finally {
      check(undefined)
    }
  }
  const pieces = r.pieces
    ?.map((id) => rows.find((x) => x.id === id && x.kind === 'inventory')!)
    .filter(Boolean)
  const link = (() => {
    try {
      return cleanUrl(r.url || '')
    } catch {
      return undefined
    }
  })()
  const inventory = kind === 'inventory'
  const reuse = (changes: Partial<Entry>) => edit({ ...r, ...changes, id: crypto.randomUUID(), rev: 0 })
  const sets = r.sets || []
  return (
    <article
      className="card stack entry"
      data-kind={kind}
      data-active={kind === 'workouts' && r.status === 'Active'}
    >
      {showDetail && (
        <Inspector photoError={photoError} entry={r} photo={photo} close={() => inspect(false)} />
      )}
      <div className="between">
        <div className="row">
          {kind === 'tasks' && (
            <button
              className="icon-btn"
              aria-pressed={!!r.done}
              aria-label={r.done ? 'Reopen task' : 'Complete task'}
              onClick={() => toggle(r)}
            >
              {r.done ? <Check /> : <span className="circle" />}
            </button>
          )}
          <h2 className={r.done ? 'done' : ''}>
            {canOpen ? (
              <button
                className="open-detail"
                aria-label={'Open ' + r.title}
                data-origin={r.id}
                onClick={() => inspect(true)}
              >
                {r.title}
                <span aria-hidden="true" />
              </button>
            ) : (
              r.title
            )}
          </h2>
        </div>
        <div className="row">
          {r.pinned && <span className="pill">Pinned</span>}
          {r.status && <span className="pill">{r.status}</span>}
          {r.priority && <span className="pill">{r.priority}</span>}
          <button className="icon-btn ghost" aria-label={'Edit ' + r.title} onClick={() => edit(r)}>
            <Pencil size={17} />
          </button>
          <button
            className="icon-btn ghost"
            aria-label={'Delete ' + r.title}
            onClick={() => open({ type: 'delete', row: r })}
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
      {(r.photo || pieces) && <Photos rows={pieces || [r]} />}
      {pieces && <p>{pieces.map((p) => p.title).join(' · ')}</p>}
      {r.reason && <p className="reason">{r.reason}</p>}
      {r.notes && <p className="note-text">{r.notes}</p>}
      {link && (
        <a href={link} target="_blank" rel="noreferrer noopener">
          <ExternalLink size={14} /> {new URL(link).hostname}
        </a>
      )}
      <div className="row muted small">
        {[
          r.day,
          r.clock?.slice(0, 5),
          r.category,
          r.year,
          r.variant,
          r.location,
          r.garment,
          r.color,
          r.tags,
          r.dose,
          r.repeat !== 'Never' ? r.repeat : '',
          r.wish ? 'Linked purchase' : '',
        ]
          .filter(Boolean)
          .join(' · ')}
        {r.amount != null && <strong>{money(r.amount, r.currency)}</strong>}
        {r.price != null && <span>Target {money(r.price, r.currency)}</span>}
        {r.quantity != null && (
          <span>
            {r.quantity} {r.unit || (kind === 'drinks' ? 'ml' : r.basis === '100 g' ? 'g' : 'servings')}
          </span>
        )}
        {inventory && r.threshold != null && r.quantity! <= r.threshold && (
          <span className="pill">Low stock</span>
        )}
        {inventory && r.day && r.day <= today && <span className="pill">Expired</span>}
      </div>
      {kind === 'workouts' && r.status === 'Active' && <RestTimer />}
      {!!sets.length && (
        <div className="stack">
          {r.status !== 'Template' && (
            <ProgressRing
              label="Sets logged"
              value={sets.filter((s) => s.actual).length}
              max={sets.length}
            />
          )}
          {sets.map((s, i) => (
            <p key={i}>
              {s.exercise} · {s.reps} × {s.weight} {r.units} · {s.actual ? 'Logged' : 'Planned'}
            </p>
          ))}
          <small>
            Logged volume · {rounded(sets.reduce((n, s) => n + (s.actual ? s.reps * s.weight : 0), 0))}{' '}
            {r.units}
          </small>
        </div>
      )}
      {r.items?.map((i, n) =>
        r.template ? (
          <label className="check" key={n}>
            <input
              type="checkbox"
              checked={checking === n ? !i.done : i.done}
              disabled={ctx.busy}
              onChange={() => toggleCheck(n)}
            />
            {i.text}
          </label>
        ) : (
          <p key={n}>{i.text}</p>
        ),
      )}
      <div className="row actions">
        {kind === 'checklists' && !r.template && (
          <button
            onClick={() =>
              write([
                blank('checklists', {
                  title: r.title,
                  template: r.id,
                  items: r.items?.map((i) => ({ ...i, done: false })),
                  day: today,
                }),
              ])
            }
          >
            Start checklist
          </button>
        )}
        {kind === 'tasks' && !r.done && (
          <button
            onClick={() =>
              write([
                {
                  ...r,
                  day: shift(r.day && r.day > today ? r.day : today, 1),
                  dismissed: false,
                  snooze: undefined,
                },
              ])
            }
          >
            Postpone 1 day
          </button>
        )}
        {kind === 'notes' && (
          <button onClick={() => write([{ ...r, pinned: !r.pinned }])}>
            {r.pinned ? 'Unpin' : 'Pin'}
          </button>
        )}
        {kind === 'captures' && (
          <button onClick={() => open({ type: 'organize', row: r })}>Organize</button>
        )}
        {kind === 'wishes' && r.status !== 'Purchased' && (
          <button onClick={() => open({ type: 'purchase', row: r })}>Purchase</button>
        )}
        {kind === 'foods' && r.status === 'Reusable' && (
          <button
            onClick={() => reuse({ status: 'Consumed', quantity: r.basis === '100 g' ? 100 : 1, day })}
          >
            Log meal
          </button>
        )}
        {kind === 'foods' && r.status === 'Planned' && (
          <button onClick={() => write([{ ...r, status: 'Consumed' }])}>Mark consumed</button>
        )}
        {kind === 'workouts' && r.status === 'Template' && (
          <button onClick={() => reuse({ status: 'Active', day: today })}>Start workout</button>
        )}
        {kind === 'workouts' && r.status === 'Planned' && (
          <button onClick={() => edit({ ...r, status: 'Active' })}>Start workout</button>
        )}
        {kind === 'workouts' && r.status === 'Active' && (
          <button onClick={() => edit({ ...r, status: 'Completed' })}>Finish workout</button>
        )}
        {inventory && (
          <>
            <button
              aria-label="Use one"
              disabled={r.quantity! < 1}
              onClick={() => write([{ ...r, quantity: r.quantity! - 1 }])}
            >
              − 1
            </button>
            <button aria-label="Add one" onClick={() => write([{ ...r, quantity: r.quantity! + 1 }])}>
              + 1
            </button>
          </>
        )}
      </div>
    </article>
  )
}
export default function Module({ ctx }: { ctx: Context }) {
  const { page, rows, add, today } = ctx
  const kind = mainKind(page)
  const [day, select] = useState(today)
  const [query, filter] = useState('')
  const [limit, more] = useState(24)
  const [tab, pick] = useState('All')
  const [rail, setRail] = useState(true)
  const shelf = ['Wardrobe', 'Shopping', 'Entertainment', 'Inbox'].includes(page)
  const Symbol = icons[page]
  const tabs =
    page === 'Inventory'
      ? ['All', 'Low stock', 'Expiring']
      : page === 'Planner'
        ? ['All', 'Today', 'Upcoming', 'Completed', 'Checklists']
        : page === 'Fitness'
          ? ['All', 'Template', 'Planned', 'Active', 'Completed']
          : page === 'Nutrition'
            ? ['All', 'Reusable', 'Planned', 'Consumed']
            : page === 'Collections'
              ? ['All', ...new Set(rows.filter((r) => r.kind === 'discoveries').map((r) => r.category!))]
              : []
  const visible = rows
    .filter((r) => {
      if (page === 'Calendar')
        return scheduled(r) && r.day === day && !ctx.profile.hidden?.includes(modules[r.kind])
      if (page === 'Wardrobe') return r.kind === 'outfits' || (r.kind === 'inventory' && r.garment)
      if (modules[r.kind] !== page) return false
      if (page === 'Finance') return r.day?.startsWith(day.slice(0, 7))
      if (page === 'Nutrition' && r.status !== 'Reusable' && r.day !== day) return false
      return true
    })
    .filter(
      (r) =>
        tab === 'All' ||
        (page === 'Inventory'
          ? tab === 'Low stock'
            ? r.threshold != null && r.quantity! <= r.threshold
            : !!r.day && r.day <= shift(today, 7)
          : tab === 'Checklists'
            ? r.kind === 'checklists'
            : tab === 'Today'
              ? r.day === today
              : tab === 'Upcoming'
                ? !!r.day && r.day > today
                : page === 'Planner'
                  ? r.done
                  : r.status === tab || r.category === tab),
    )
    .filter((r) => searchText(r).includes(query.toLowerCase()))
    .sort((a, b) =>
      page === 'Finance'
        ? (b.day ?? '').localeCompare(a.day ?? '')
        : page === 'Calendar'
          ? (a.clock || '').localeCompare(b.clock || '')
          : Number(!!b.pinned) - Number(!!a.pinned),
    )
  return (
    <div className="page" data-module={page}>
      <div className="page-head">
        <div>
          <h1>{page}</h1>
          <p>{descriptions[page]}</p>
        </div>
        <div className="row">
          {page === 'Planner' && <button onClick={() => add('checklists')}>Add checklist</button>}
          {page === 'Nutrition' && (
            <button onClick={() => add('drinks', { day })}>Water or supplement</button>
          )}
          {page === 'Finance' && (
            <button
              onClick={() => add('budgets', { title: 'Monthly budget', day: day.slice(0, 7) + '-01' })}
            >
              Add budget
            </button>
          )}
          {page !== 'Settings' && (
            <button className="primary" onClick={() => add(kind, page === 'Calendar' ? { day } : {})}>
              <Plus size={17} /> Add {page === 'Wardrobe' ? 'garment' : labels[kind]}
            </button>
          )}
        </div>
      </div>
      {page === 'Settings' ? (
        <Settings ctx={ctx} />
      ) : (
        <>
          {page === 'Calendar' && <Calendar ctx={ctx} day={day} select={select} />}
          {page === 'Wardrobe' && <Wardrobe ctx={ctx} />}
          {['Nutrition', 'Finance'].includes(page) && <Summary ctx={ctx} day={day} select={select} />}
          <div className="between">
            {shelf && (
              <div className="tabs">
                <button aria-pressed={rail} onClick={() => setRail(true)}>
                  Shelf
                </button>
                <button aria-pressed={!rail} onClick={() => setRail(false)}>
                  List
                </button>
              </div>
            )}
            {!!tabs.length && (
              <div className="tabs">
                {tabs.map((t) => (
                  <button key={t} aria-pressed={tab === t} onClick={() => pick(t)}>
                    {t}
                  </button>
                ))}
              </div>
            )}
            <input
              className="filter"
              type="search"
              aria-label={'Filter ' + page}
              placeholder={'Filter ' + page.toLowerCase() + '…'}
              value={query}
              onChange={(e) => filter(e.target.value)}
            />
          </div>
          {visible.length ? (
            <div
              className={
                shelf
                  ? rail
                    ? 'shelf'
                    : 'stack'
                  : ['Planner', 'Calendar', 'Fitness', 'Finance'].includes(page)
                    ? 'stack'
                    : 'grid'
              }
            >
              {visible.slice(0, limit).map((r) => (
                <Card key={r.kind + r.id} r={r} ctx={ctx} day={day} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <Symbol size={32} aria-hidden="true" />
              {query || tab !== 'All'
                ? 'No matching entries.'
                : page === 'Calendar'
                  ? 'Nothing scheduled for this day.'
                  : 'No entries yet. Add your first ' +
                    (page === 'Wardrobe' ? 'garment' : labels[kind]) +
                    '.'}
              {(query || tab !== 'All') && (
                <button
                  onClick={() => {
                    filter('')
                    pick('All')
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
          {visible.length > limit && <button onClick={() => more(limit + 24)}>Show more</button>}
        </>
      )}
    </div>
  )
}
