import { muscles, stopTimer } from './activity'
import { useQueryClient } from '@tanstack/react-query'
import { useRef, useEffect, useState, lazy, Suspense } from 'react'
import { pageLabel, pages } from '../contract'
import {
  blank,
  cleanUrl,
  labels,
  nutrients,
  nutrition,
  rounded,
  parseMoney,
  modules,
  type Entry,
  type SetLog,
} from '../model'
import { PanelFrame, type Context, type Panel } from '../workspace'
import { linkDetails } from './product'
import { Writing } from './Writing'
import { changeTag, mark, locked, resting, plainTags, editTags } from '../organize'
import { upload, save } from '../api'
const PhotoEditor = lazy(() => import('./PhotoEditor'))
import { currencies } from '../preferences'
const garments = ['Top', 'Bottom', 'One-piece', 'Footwear', 'Layer', 'Accessory']
export default function Editor({ ctx, panel }: { ctx: Context; panel: Panel }) {
  const { row, source } = panel
  const { kind } = row
  const { today, profile, rows, write } = ctx
  const onboarding = kind === 'profiles' && !row.rev
  const [error, fail] = useState('')
  const [loading, processing] = useState(false)
  const [pending, wait] = useState(false)
  const [photo, setPhoto] = useState<string>()
  const [draft, set] = useState<Entry>(() => ({
    currency: profile.currency,
    units: profile.units,
    ...(
      {
        tasks: { priority: 'Normal', repeat: 'Never', done: false },
        events: { day: today },
        workouts: {
          day: today,
          status: 'Active',
          sets: [{ exercise: '', weight: NaN, reps: 0, actual: true }],
        },
        foods: { basis: '100 g', status: 'Reusable', category: 'Meal' },
        drinks: { category: 'Water', quantity: 250, day: today },
        wishes: { status: 'Saved', category: 'General' },
        transactions: { status: 'Expense', category: 'General', day: today },
        inventory: { quantity: 1, unit: 'pcs', status: 'Available' },
        shows: { status: 'Want to watch', category: 'Movie' },
        discoveries: { category: 'Useful Websites' },
        budgets: { day: today.slice(0, 7) + '-01', title: 'Monthly budget' },
        notes: {},
        profiles: {},
        captures: {},
        checklists: {},
        outfits: {},
      } satisfies Record<string, Partial<Entry>>
    )[kind],
    ...row,
  }))
  const patch = (v: Partial<Entry>) => {
    if (kind === 'notes') tell('Editing…')
    set((d) => ({ ...d, ...v }))
  }
  const cache = useQueryClient()
  const revision = useRef(row.rev)
  const saving = useRef(false)
  const savedNote = useRef(draft)
  const flushNote = useRef<((after: () => void) => void) | undefined>(undefined)
  const [autosave, tell] = useState('')
  const manual = !!source || !!photo || loading || row.photo !== draft.photo
  const unsavedNote = kind === 'notes' && (!!photo || (!!autosave && (manual || autosave !== 'Saved')))
  useEffect(() => {
    if (!unsavedNote) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsavedNote])
  useEffect(() => {
    if (
      kind !== 'notes' ||
      manual ||
      draft === savedNote.current ||
      !draft.title.trim() ||
      (draft.notes?.length && draft.notes.length > 10000)
    )
      return
    let current = true
    let afterSave: (() => void) | undefined
    let started = false
    let timer = setTimeout(auto, 1000)
    // Closing a text note flushes the last keystrokes, including when an
    // earlier revision is in flight. Only the latest draft can close it.
    flushNote.current = (after) => {
      afterSave = after
      clearTimeout(timer)
      if (!started) void auto()
    }
    async function auto() {
      if (saving.current) {
        timer = setTimeout(auto, 250)
        return
      }
      started = true
      saving.current = true
      wait(true)
      tell('Saving…')
      try {
        if ((draft.tags?.length || 0) > 500) throw Error('Shorten the folder name or tags.')
        await save([
          { ...draft, rev: revision.current, title: draft.title.trim(), url: cleanUrl(draft.url || '') },
        ])
        revision.current++
        savedNote.current = draft
        await cache.invalidateQueries({ queryKey: ['workspace'] })
        if (current) {
          tell('Saved')
          afterSave?.()
        }
      } catch (e) {
        if (current) tell('Autosave paused. ' + (e as Error).message)
      } finally {
        started = false
        saving.current = false
        wait(false)
      }
    }
    return () => {
      current = false
      flushNote.current = undefined
      clearTimeout(timer)
    }
  }, [cache, draft, kind, manual])
  function close() {
    if (!unsavedNote) return ctx.close()
    if (flushNote.current && !autosave.startsWith('Autosave paused')) {
      flushNote.current(ctx.close)
      return
    }
    if (saving.current) return
    if (window.confirm('Discard the unsaved changes to this note?')) ctx.close()
  }
  const [amount, cost] = useState(
    (row.amount ?? row.price) != null ? String((row.amount ?? row.price)! / 100) : '',
  )
  const linkFirst = kind === 'wishes' || kind === 'shows'
  const link = linkDetails(draft.url || '')
  function applyLink() {
    if (!link) return
    let next = changeTag(draft, 'imported', 'Link fields ' + today)
    if (link.title) next.title = link.title
    if (kind === 'wishes' && link.offer) {
      cost(link.offer.price)
      next.currency = link.offer.currency
    }
    if (kind === 'shows') {
      if (link.category) next.category = link.category
      if (link.year) next.year = link.year
    }
    next = changeTag(next, 'stock', '')
    patch(next)
  }
  const [list, changeList] = useState(
    row.items
      ?.filter((i) => !i.item)
      .map((i) => i.text)
      .join('\n') || '',
  )
  const [links, setLinks] = useState(row.items?.flatMap((i) => (i.item ? [i.item] : [])) || [])
  const chat = kind === 'discoveries' && draft.category === 'Chat'
  const showNotes = ['captures', 'discoveries', 'shows', 'wishes'].includes(kind)
  const extraNotes = !showNotes && kind !== 'notes'
  const photoFirst =
    (kind === 'inventory' && !!draft.garment) ||
    (kind === 'discoveries' && draft.category === 'Screenshot')
  const name =
    kind === 'inventory' && draft.garment
      ? 'garment'
      : kind === 'discoveries' && ['Chat', 'Screenshot', 'Link'].includes(row.category || '')
        ? row.category!.toLowerCase()
        : labels[kind]
  const portion =
    kind === 'foods' && draft.status !== 'Reusable' && draft.quantity && draft.day
      ? nutrition([{ ...draft, status: 'Consumed' }], draft.day)
      : null
  const title = onboarding ? 'Make YourVerse yours' : (row.rev ? 'Edit ' : 'Add ') + name
  const field = (key: keyof Entry, label: string, type = 'text', required = false, wide = false) => (
    <label key={key} className={wide ? 'wide' : ''}>
      {label}
      <input
        type={type}
        name={key}
        required={required}
        min={type === 'number' ? (key === 'quantity' && kind !== 'inventory' ? 0.001 : 0) : undefined}
        max={type === 'number' ? 1000000 : undefined}
        step={type === 'number' ? (key === 'year' ? 1 : 0.001) : undefined}
        maxLength={key === 'title' ? 200 : key === 'url' ? 2048 : 300}
        value={String(draft[key] ?? '')}
        onChange={(e) => {
          if (key === 'url' && linkFirst) {
            const next = changeTag(changeTag(draft, 'imported', ''), 'stock', '')
            patch({ ...next, url: e.target.value })
            return
          }
          patch({
            [key]:
              type === 'number'
                ? e.target.value === ''
                  ? undefined
                  : Number(e.target.value)
                : e.target.value,
          })
        }}
      />
    </label>
  )
  const pick = (key: keyof Entry, label: string, options: string[]) => (
    <label>
      {label}
      <select
        value={String(draft[key] ?? '')}
        onChange={(e) => patch({ [key]: e.target.value || undefined })}
      >
        {options.map((v) => (
          <option value={v} key={v}>
            {v || 'None'}
          </option>
        ))}
      </select>
    </label>
  )
  const text = (key: 'notes' | 'ocr' | 'reason', label: string) => (
    <label className="wide">
      {label}
      <textarea
        rows={key === 'notes' && (kind === 'notes' || chat) ? 8 : 2}
        value={draft[key] || ''}
        maxLength={key === 'reason' ? 1000 : key === 'ocr' ? 5000 : 10000}
        onChange={(e) => patch({ [key]: e.target.value })}
      />
    </label>
  )
  const dated = (label = 'Date', required = true) => (
    <>
      {field('day', label, 'date', required)}
      {field('clock', 'Time', 'time')}
    </>
  )
  const sets = draft.sets || []
  const plan = kind === 'workouts' && draft.status === 'Planned'
  const actual = kind === 'workouts' && !!mark(row, 'plan')
  const folders = [
    ...new Set(
      rows
        .filter((r) => r.kind === 'notes')
        .map((r) => mark(r, 'folder'))
        .filter(Boolean),
    ),
  ]
  function update(i: number, value: Partial<SetLog>) {
    patch({ sets: sets.map((s, j) => (i === j ? { ...s, ...value } : s)) })
  }
  async function submit() {
    if (saving.current) return
    if (autosave === 'Saved' && !manual) {
      ctx.close()
      return
    }
    if (flushNote.current && !manual) {
      flushNote.current(ctx.close)
      return
    }
    saving.current = true
    fail('')
    wait(true)
    try {
      const result = {
        ...draft,
        rev: revision.current,
        title: draft.title.trim(),
        url: cleanUrl(draft.url || ''),
        clock: draft.clock || undefined,
        day: draft.day || undefined,
        ends: draft.ends || undefined,
      }
      if (result.url && (linkFirst || kind === 'captures')) {
        if (kind === 'shows') result.url = new URL(draft.url!.trim()).href
        if (!result.title) {
          result.title = link?.title || new URL(result.url).hostname
          if (link?.title && linkFirst)
            result.tags = changeTag(result, 'imported', 'Link title ' + today).tags
        }
      }
      if (chat && !result.title && result.notes?.trim())
        result.title = result.notes.trim().split(/\r?\n/)[0].slice(0, 100)
      if (kind === 'discoveries' && !result.title && (photo || result.url))
        result.title = result.url ? new URL(result.url).hostname : 'Screenshot ' + today + ' ' + ctx.time
      if (kind === 'captures' && !result.title && photo) result.title = 'Photo ' + today + ' ' + ctx.time
      if (kind === 'drinks' && result.category === 'Water') result.title = 'Water'
      if (kind === 'inventory' && result.garment && !result.title && (photo || draft.photo))
        result.title =
          result.garment + ' ' + (1 + rows.filter((r) => r.garment === result.garment).length)
      if (kind === 'outfits') {
        const items = rows.filter(
          (r) => r.kind === 'inventory' && r.garment && result.pieces?.includes(r.id),
        )
        if (!items.length || items.length !== result.pieces?.length || items.length > 8)
          throw Error('Choose one to eight saved pieces.')
        if (!result.title)
          result.title = items
            .map((r) => r.title)
            .join(' + ')
            .slice(0, 200)
      }
      if ((draft.tags?.length || 0) > 500) throw Error('Shorten the tags or folder name.')
      if (!result.title) throw Error('Enter a title.')
      if (row.day !== result.day || row.clock !== result.clock) {
        result.dismissed = false
        result.snooze = undefined
      }
      if (kind === 'checklists' && !row.template) {
        result.items = [
          ...list
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
            .map((text) => ({ text, done: false })),
          ...links.map((item) => ({ item, text: rows.find((r) => r.id === item)!.title, done: false })),
        ]
        if (!result.items.length) throw Error('Add at least one checklist item.')
      }
      if (kind === 'workouts') {
        if (result.status !== 'Active' && mark(result, 'started'))
          result.tags = stopTimer(result, Date.now()).tags
        if (result.day && rows.some((r) => r.id !== row.id && resting(r) && r.day === result.day))
          throw Error('Undo the rest day in Fitness before adding a workout.')
        if (sets.some((s) => !s.exercise.trim())) throw Error('Enter an exercise for each set.')
        if (sets.length > 100) throw Error('Keep each session to 100 sets or fewer.')
        if (!sets.length) throw Error('Add a set first.')
        if (result.status === 'Template') {
          result.day = undefined
          result.clock = undefined
        }
        if (result.status === 'Completed' && !sets.some((s) => s.actual))
          throw Error('Mark at least one set as performed.')
        const planned = ['Template', 'Planned'].includes(result.status!)
        result.sets = sets.map((s) => ({
          ...s,
          weight: Number.isFinite(s.weight) ? s.weight : 0,
          actual: !planned && s.actual,
        }))
      }
      if (kind === 'transactions' || kind === 'budgets') result.amount = parseMoney(amount)
      if (kind === 'wishes') {
        result.price = amount ? parseMoney(amount) : undefined
        if (['Purchased', 'Archived'].includes(result.status || ''))
          result.tags = changeTag(result, 'cart', '').tags
      }
      if (kind === 'foods' && result.status === 'Reusable') {
        result.day = undefined
        result.quantity = undefined
        result.clock = undefined
      }
      if (kind === 'drinks' && result.category === 'Supplement') result.quantity = undefined
      if (kind === 'events' && result.ends && result.clock && result.ends <= result.clock)
        throw Error('End time must follow the start time.')
      if (
        kind === 'tasks' &&
        !result.day &&
        (result.clock || (result.repeat && result.repeat !== 'Never'))
      )
        throw Error('Set a due date for a time or repeated task.')
      if (kind === 'inventory' && result.garment) result.category = 'Clothing'
      if (
        kind === 'profiles' &&
        ![
          'UTC',
          ...Intl.supportedValuesOf('timeZone'),
          Intl.DateTimeFormat().resolvedOptions().timeZone,
        ].includes(result.zone!)
      )
        throw Error('Select a timezone from the list.')
      if ((result.notes?.length ?? 0) > 10000)
        throw Error(
          'Notes and recognized text exceed 10,000 characters. Shorten them before saving. The original is still in Inbox.',
        )
      if (photo) result.photo = await upload(photo)
      await write(source ? [result, { ...source, remove: true }] : [result])
    } catch (e) {
      fail((e as Error).message)
    } finally {
      saving.current = false
      wait(false)
    }
  }
  if (locked(row) || resting(row))
    return (
      <PanelFrame title={row.title} ctx={ctx}>
        <p>{row.day}</p>
        {row.sets?.map((s, i) => (
          <p key={i}>{s.exercise}</p>
        ))}
        {locked(row) ? (
          <button onClick={() => ctx.write([changeTag(row, 'locked', '')])}>Unlock plan</button>
        ) : (
          <p>Manage this rest day in Fitness.</p>
        )}
      </PanelFrame>
    )
  return (
    <PanelFrame title={title} ctx={{ ...ctx, close }}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        {kind === 'captures' && !row.rev && (
          <div className="capture-choices" role="group" aria-label="Quick capture">
            <button
              type="button"
              onClick={(e) =>
                e.currentTarget.form?.querySelector<HTMLInputElement>('input[name=title]')?.focus()
              }
            >
              Text
            </button>
            <button
              type="button"
              onClick={(e) =>
                e.currentTarget.form?.querySelector<HTMLInputElement>('input[name=url]')?.focus()
              }
            >
              Link
            </button>
            <button
              type="button"
              onClick={(e) => {
                const file = e.currentTarget.form?.querySelector<HTMLInputElement>('input[type=file]')
                if (file) file.click()
                else fail('Image editor is loading. Try the Photo field in a moment.')
              }}
            >
              Photo or screenshot
            </button>
          </div>
        )}
        {source && (
          <p className="source-info">
            From Inbox · {source.title}. The original stays there until you save.
          </p>
        )}
        {kind === 'captures' && !row.rev && (
          <p className="source-info">Save to Inbox now. Choose where it belongs later.</p>
        )}
        <div className="fields">
          {kind === 'profiles' ? (
            <>
              {field('title', 'Display name', 'text', true, true)}
              {pick('currency', 'Currency', currencies)}
              {pick('units', 'Weight units', ['kg', 'lb'])}
              {pick('zone', 'Time zone', [
                ...new Set(['UTC', draft.zone!, ...Intl.supportedValuesOf('timeZone')]),
              ])}
              <label className="check">
                <input
                  type="checkbox"
                  checked={!!draft.reminders}
                  onChange={(e) => patch({ reminders: e.target.checked })}
                />
                Due reminders
              </label>
              <h3 className="wide">Show in your workspace</h3>
              {pages
                .filter((p) => !['Home', 'Inbox', 'Settings'].includes(p))
                .map((p) => (
                  <label className="check" key={p}>
                    <input
                      type="checkbox"
                      checked={!draft.hidden?.includes(p)}
                      onChange={(e) =>
                        patch({
                          hidden: e.target.checked
                            ? draft.hidden?.filter((h) => h !== p)
                            : [...(draft.hidden || []), p],
                        })
                      }
                    />
                    {pageLabel(p)}
                  </label>
                ))}
            </>
          ) : (
            <>
              {linkFirst && (
                <>
                  {field('url', 'URL', 'url', false, true)}
                  {link ? (
                    <div className="wide link-preview">
                      <strong>{link.hostname}</strong>
                      {link.title ||
                      (kind === 'wishes' && link.offer) ||
                      (kind === 'shows' && (link.year || link.category)) ? (
                        <>
                          <p>
                            {[
                              link.title,
                              kind === 'shows' && link.category,
                              kind === 'shows' && link.year,
                              kind === 'wishes' &&
                                link.offer &&
                                link.offer.currency + ' ' + link.offer.price,
                            ]
                              .filter(Boolean)
                              .join(' / ')}
                          </p>
                          <button type="button" onClick={applyLink}>
                            Use shared details
                          </button>
                        </>
                      ) : (
                        <p>Only the link is available. You can save it now or add details.</p>
                      )}
                      <small>Checked the link on this device. No live site lookup.</small>
                    </div>
                  ) : (
                    <small className="wide muted">
                      Paste a link or enter a title. Add a photo if you have one.
                    </small>
                  )}
                </>
              )}
              {photoFirst && (
                <Suspense fallback={<small>Preparing image editor…</small>}>
                  <PhotoEditor
                    price={cost}
                    processing={processing}
                    row={draft}
                    setPhoto={setPhoto}
                    patch={patch}
                  />
                </Suspense>
              )}
              {kind !== 'budgets' &&
                !(kind === 'drinks' && draft.category === 'Water') &&
                field(
                  'title',
                  'Title',
                  'text',
                  kind !== 'captures' &&
                    kind !== 'discoveries' &&
                    !linkFirst &&
                    kind !== 'outfits' &&
                    !(kind === 'inventory' && draft.garment),
                  true,
                )}
              {kind === 'tasks' && (
                <>
                  {dated('Due date', false)}
                  {pick('priority', 'Priority', ['Normal', 'High', 'Low'])}
                  {pick('repeat', 'Repeat', ['Never', 'Daily', 'Weekly', 'Monthly'])}
                </>
              )}
              {kind === 'events' && (
                <>
                  {dated()}
                  {field('ends', 'End time', 'time')}
                </>
              )}
              {kind === 'notes' && (
                <>
                  <Writing
                    draft={draft}
                    patch={patch}
                    status={manual ? 'Save to confirm changes' : autosave}
                    folders={folders}
                  />
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={!!draft.pinned}
                      onChange={(e) => patch({ pinned: e.target.checked })}
                    />
                    Pin note
                  </label>
                </>
              )}
              {kind === 'checklists' && !row.template && (
                <>
                  <label className="wide">
                    Checklist items (one per line)
                    <textarea rows={5} value={list} onChange={(e) => changeList(e.target.value)} />
                  </label>
                  {rows
                    .filter((r) => r.kind === 'inventory')
                    .map((r) => (
                      <label className="check" key={r.id}>
                        <input
                          type="checkbox"
                          checked={links.includes(r.id)}
                          onChange={(e) =>
                            setLinks(
                              e.target.checked ? [...links, r.id] : links.filter((k) => k !== r.id),
                            )
                          }
                        />
                        {r.title}
                      </label>
                    ))}
                </>
              )}
              {kind === 'workouts' && (
                <>
                  {actual && draft.status === 'Active' ? (
                    <p className="wide">Check each set you performed, then finish the session.</p>
                  ) : actual ? (
                    <p className="wide">
                      Record only what you performed. Enter 0 for an unweighted exercise.
                    </p>
                  ) : row.status === 'Planned' ? (
                    <p className="wide">Enter your exercise names. Targets are optional.</p>
                  ) : (
                    pick('status', 'Status', ['Active', 'Template', 'Planned', 'Completed'])
                  )}
                  <label>
                    Muscle group
                    <select
                      value={mark(draft, 'muscle')}
                      onChange={(e) => patch(changeTag(draft, 'muscle', e.target.value))}
                    >
                      <option value="">Choose a focus</option>
                      {muscles.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </label>
                  {pick('units', 'Weight units', ['kg', 'lb'])}
                  {actual ? <p>{draft.day}</p> : draft.status !== 'Template' && dated()}
                  {sets.map((s, i) => {
                    const needsValues = !plan && (s.actual || draft.status === 'Template')
                    const prev = rows
                      .filter(
                        (r) => r.kind === 'workouts' && r.status === 'Completed' && r.id !== row.id,
                      )
                      .sort((a, b) => (b.day || '').localeCompare(a.day || ''))
                      .find((r) =>
                        r.sets?.some(
                          (p) => p.exercise.toLowerCase() === s.exercise.toLowerCase() && p.actual,
                        ),
                      )
                    const last = prev?.sets?.filter(
                      (p) => p.actual && p.exercise.toLowerCase() === s.exercise.toLowerCase(),
                    )
                    return (
                      <div className="card fields wide" key={i}>
                        <label className="wide">
                          Exercise {i + 1}
                          <input
                            required
                            maxLength={100}
                            value={s.exercise}
                            onChange={(e) => update(i, { exercise: e.target.value })}
                          />
                        </label>
                        <label>
                          Reps {i + 1}
                          {!needsValues && ' (optional)'}
                          <input
                            type="number"
                            min="1"
                            max="10000"
                            value={s.reps || ''}
                            required={needsValues}
                            onChange={(e) => update(i, { reps: Number(e.target.value) })}
                          />
                        </label>
                        <label>
                          {actual
                            ? 'Weight ' + (i + 1) + ' (' + draft.units + ')'
                            : 'Weight (' + draft.units + ') ' + (i + 1)}
                          {!needsValues && ' (optional)'}
                          <input
                            type="number"
                            min="0"
                            max="5000"
                            step="0.01"
                            value={Number.isFinite(s.weight) ? s.weight : ''}
                            required={needsValues}
                            onChange={(e) =>
                              update(i, { weight: e.target.value === '' ? NaN : Number(e.target.value) })
                            }
                          />
                        </label>
                        {last && (
                          <small className="wide muted">
                            Previous ·{' '}
                            {last.map((p) => p.reps + ' × ' + p.weight + ' ' + prev?.units).join(', ')}
                          </small>
                        )}
                        {['Active', 'Completed'].includes(draft.status!) && (
                          <label className="check">
                            <input
                              type="checkbox"
                              checked={s.actual}
                              onChange={(e) => update(i, { actual: e.target.checked })}
                            />
                            Performed
                          </label>
                        )}
                        <button
                          type="button"
                          onClick={() => patch({ sets: sets.filter((_, j) => j !== i) })}
                        >
                          Remove set
                        </button>
                      </div>
                    )
                  })}
                  <button
                    type="button"
                    onClick={() =>
                      patch({
                        sets: [
                          ...sets,
                          {
                            exercise: actual || plan ? '' : sets.at(-1)?.exercise || '',
                            weight: NaN,
                            reps: 0,
                            actual: true,
                          },
                        ],
                      })
                    }
                  >
                    Add set
                  </button>
                </>
              )}
              {kind === 'foods' && (
                <>
                  {pick('status', 'Status', ['Reusable', 'Consumed', 'Planned'])}
                  {pick('basis', 'Basis', ['100 g', 'Serving'])}
                  {draft.status !== 'Reusable' && (
                    <>
                      {field(
                        'quantity',
                        'Quantity (' + (draft.basis === '100 g' ? 'g' : 'servings') + ')',
                        'number',
                        true,
                      )}
                      {field('category', 'Meal')}
                      {portion && (
                        <output className="wide portion-summary" aria-label="Portion totals">
                          {portion.unknown.has('calories')
                            ? 'Calories unknown'
                            : rounded(portion.calories) + ' kcal'}
                          {' · '}
                          {portion.unknown.has('protein')
                            ? 'Protein unknown'
                            : rounded(portion.protein) + ' g protein'}
                        </output>
                      )}
                      {dated()}
                    </>
                  )}
                  <details
                    className="wide"
                    open={row.status !== 'Consumed' || (row.calories == null && row.protein == null)}
                  >
                    <summary>Nutrition per {draft.basis}</summary>
                    <div className="fields">
                      <p className="muted wide">
                        Enter label values per {draft.basis}. Leave unknowns blank. Include raw or cooked
                        in the title.
                      </p>
                      {nutrients.map((k) =>
                        field(
                          k,
                          k === 'calories'
                            ? 'Calories (kcal)'
                            : k[0].toUpperCase() + k.slice(1) + ' (g)',
                          'number',
                        ),
                      )}
                    </div>
                  </details>
                </>
              )}
              {kind === 'drinks' && (
                <>
                  {pick('category', 'Type', ['Water', 'Supplement'])}
                  {draft.category === 'Water'
                    ? field('quantity', 'Volume (ml)', 'number', true)
                    : field('dose', 'Dose', 'text', true)}
                  {dated()}
                </>
              )}
              {kind === 'wishes' && (
                <>
                  {field('category', 'Category')}
                  {field('variant', 'Variant or size')}
                  {pick(
                    'status',
                    'Status',
                    row.status === 'Purchased'
                      ? ['Purchased']
                      : ['Saved', 'Considering', 'Planned', 'Ordered', 'Archived'],
                  )}
                </>
              )}
              {kind === 'transactions' && (
                <>
                  {pick('status', 'Type', ['Expense', 'Income', 'Refund', 'Transfer'])}
                  {field('category', 'Category', 'text', true)}
                  {field('day', 'Date', 'date', true)}
                </>
              )}
              {kind === 'budgets' && (
                <label>
                  Month
                  <input
                    type="month"
                    value={draft.day?.slice(0, 7)}
                    required
                    onChange={(e) => patch({ day: e.target.value + '-01' })}
                  />
                </label>
              )}
              {['wishes', 'transactions', 'budgets'].includes(kind) && (
                <>
                  <label>
                    {kind === 'wishes' ? 'Target price' : 'Amount'}
                    <input
                      type="number"
                      min={kind === 'wishes' ? 0 : 0.01}
                      step=".01"
                      required={kind !== 'wishes'}
                      value={amount}
                      onChange={(e) => cost(e.target.value)}
                    />
                  </label>
                  {pick('currency', 'Currency', currencies)}
                </>
              )}
              {kind === 'inventory' && (
                <>
                  {pick('garment', 'Garment type', row.garment ? garments : ['', ...garments])}
                  {!draft.garment && field('category', 'Category')}
                  {draft.garment && (
                    <>
                      {pick('status', 'Availability', ['Available', 'Laundry', 'Unavailable'])}
                      {field('color', 'Color')}
                      {field('occasion', 'Occasion')}
                      {pick('season', 'Season', ['', 'Summer', 'Winter', 'Spring', 'Autumn', 'Monsoon'])}
                    </>
                  )}
                  {!draft.garment && (
                    <>
                      {field('quantity', 'Quantity', 'number', true)}
                      {field('unit', 'Unit', 'text', true)}
                      {field('location', 'Location')}
                      {field('threshold', 'Low stock at', 'number')}
                      {field('day', 'Expiry date', 'date')}
                    </>
                  )}
                </>
              )}
              {kind === 'outfits' && (
                <>
                  <fieldset className="wide pieces">
                    <legend>Choose up to eight pieces</legend>
                    {rows
                      .filter((r) => r.kind === 'inventory' && r.garment)
                      .map((r) => (
                        <label className="check" key={r.id}>
                          <input
                            type="checkbox"
                            checked={!!draft.pieces?.includes(r.id)}
                            onChange={(e) =>
                              patch({
                                pieces: e.target.checked
                                  ? [...(draft.pieces || []), r.id]
                                  : draft.pieces?.filter((id) => id !== r.id),
                              })
                            }
                          />
                          {r.title}
                        </label>
                      ))}
                  </fieldset>
                  {dated('Wear on', false)}
                </>
              )}
              {kind === 'shows' && (
                <>
                  {pick('category', 'Type', ['Movie', 'Series', 'Anime', 'Documentary'])}
                  {pick('status', 'Status', [
                    'Want to watch',
                    'Watching',
                    'Completed',
                    'Paused',
                    'Dropped',
                  ])}
                  {field('year', 'Release year', 'number')}
                  {field('day', 'Watch night', 'date')}
                </>
              )}
              {kind === 'discoveries' && (
                <>
                  <label>
                    Collection
                    <input
                      list="memory-types"
                      required
                      value={draft.category || ''}
                      maxLength={100}
                      onChange={(e) => patch({ category: e.target.value })}
                    />
                  </label>
                  <datalist id="memory-types">
                    {['Screenshot', 'Chat', 'Link', 'Idea', 'Place', 'Reading', 'Useful Websites'].map(
                      (t) => (
                        <option key={t}>{t}</option>
                      ),
                    )}
                  </datalist>
                  {(draft.location || !['Chat', 'Screenshot', 'Link'].includes(draft.category || '')) &&
                    field('location', 'Location')}
                  {chat && text('notes', 'Chat text')}
                </>
              )}
              {!linkFirst &&
                (['captures', 'discoveries'].includes(kind) || draft.url) &&
                field('url', 'URL', 'url', false, true)}
              {kind === 'wishes' && !['Purchased', 'Archived'].includes(draft.status || '') && (
                <label className="check wide">
                  <input
                    type="checkbox"
                    checked={!!mark(draft, 'cart')}
                    onChange={(e) => patch(changeTag(draft, 'cart', e.target.checked ? 'yes' : ''))}
                  />
                  Include in cart
                </label>
              )}
              {kind === 'wishes' && (
                <small className="wide muted">
                  Prices and availability can change. Check the store before buying.
                </small>
              )}
              {(['captures', 'wishes', 'shows', 'discoveries'].includes(kind) || draft.reason) &&
                text('reason', 'Why I saved this')}
              {showNotes && !chat && text('notes', 'Notes')}
              {!['drinks', 'budgets'].includes(kind) && (
                <details
                  className="wide"
                  open={!!plainTags(row) || !!mark(row, 'link') || (!!row.notes && extraNotes)}
                >
                  <summary>
                    {extraNotes ? 'Notes, tags and related entries' : 'Tags and related entries'}
                  </summary>
                  <div className="stack">
                    {extraNotes && text('notes', 'Notes')}
                    <label className="wide">
                      Tags
                      <input
                        maxLength={300}
                        value={plainTags(draft)}
                        onChange={(e) => patch({ tags: editTags(draft, e.target.value) })}
                      />
                    </label>
                    {rows.some((r) => r.kind !== 'profiles' && r.id !== row.id) && (
                      <details className="wide">
                        <summary>Related entry</summary>
                        <label>
                          Link to
                          <select
                            value={mark(draft, 'link')}
                            onChange={(e) => patch(changeTag(draft, 'link', e.target.value))}
                          >
                            <option value="">None</option>
                            {rows
                              .filter(
                                (r) => r.kind !== 'profiles' && r.id !== row.id && r.id !== source?.id,
                              )
                              .map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.kind === 'inventory' && !r.garment
                                    ? 'Saved item'
                                    : pageLabel(modules[r.kind])}{' '}
                                  / {r.title}
                                </option>
                              ))}
                          </select>
                        </label>
                      </details>
                    )}
                  </div>
                </details>
              )}
              {!photoFirst &&
                (draft.photo ||
                  [
                    'inventory',
                    'captures',
                    'shows',
                    'transactions',
                    'wishes',
                    'discoveries',
                    'notes',
                  ].includes(kind)) && (
                  <Suspense fallback={<small>Preparing image editor…</small>}>
                    <PhotoEditor
                      price={cost}
                      processing={processing}
                      row={draft}
                      setPhoto={setPhoto}
                      patch={patch}
                    />
                  </Suspense>
                )}
              {kind === 'captures' && draft.ocr && text('ocr', 'Recognized text')}
            </>
          )}
        </div>
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        <div className="row">
          {onboarding ? (
            <button
              type="button"
              disabled={loading || pending || ctx.busy}
              onClick={() => write([profile])}
            >
              Skip for now
            </button>
          ) : (
            <button type="button" onClick={close}>
              {kind === 'notes' && autosave && !manual ? 'Close note' : 'Cancel'}
            </button>
          )}
          <button className="primary" disabled={loading || pending || ctx.busy}>
            {pending ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </PanelFrame>
  )
}
export function fromCapture(entry: Entry, kind: Entry['kind']) {
  return blank(kind, {
    ...(kind === 'inventory' ? { garment: 'Top' } : {}),
    title: entry.title,
    photo: entry.photo,
    url: entry.url,
    reason: entry.reason,
    tags: entry.tags,
    notes: [
      entry.notes,
      entry.created && 'Captured · ' + entry.created,
      entry.ocr && 'Recognized text\n' + entry.ocr,
    ]
      .filter(Boolean)
      .join('\n\n'),
  })
}
