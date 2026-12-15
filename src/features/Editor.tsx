import { useState, lazy, Suspense } from 'react'
import { pages } from '../contract'
import { blank, cleanUrl, labels, nutrients, parseMoney, type Entry, type SetLog } from '../model'
import { PanelFrame, type Context, type Panel } from '../workspace'
import { upload } from '../api'
const PhotoEditor = lazy(() => import('./PhotoEditor'))
const currencies = ['INR', 'USD', 'EUR', 'GBP', 'AUD', 'CAD']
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
          sets: [{ exercise: '', weight: 0, reps: 1, actual: true }],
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
  const patch = (v: Partial<Entry>) => set((d) => ({ ...d, ...v }))
  const [amount, cost] = useState(
    (row.amount ?? row.price) != null ? String((row.amount ?? row.price)! / 100) : '',
  )
  const [list, changeList] = useState(
    row.items
      ?.filter((i) => !i.item)
      .map((i) => i.text)
      .join('\n') || '',
  )
  const [links, link] = useState(row.items?.flatMap((i) => (i.item ? [i.item] : [])) || [])
  const name = kind === 'inventory' && draft.garment ? 'garment' : labels[kind]
  const title = onboarding ? 'Make VYRA yours' : (row.rev ? 'Edit ' : 'Add ') + name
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
        onChange={(e) =>
          patch({
            [key]:
              type === 'number'
                ? e.target.value === ''
                  ? undefined
                  : Number(e.target.value)
                : e.target.value,
          })
        }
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
        rows={key === 'notes' && kind === 'notes' ? 8 : 2}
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
  function update(i: number, value: Partial<SetLog>) {
    patch({ sets: sets.map((s, j) => (i === j ? { ...s, ...value } : s)) })
  }
  async function submit() {
    fail('')
    wait(true)
    try {
      const result = {
        ...draft,
        title: draft.title.trim(),
        url: cleanUrl(draft.url || ''),
        clock: draft.clock || undefined,
        day: draft.day || undefined,
        ends: draft.ends || undefined,
      }
      if (kind === 'drinks' && result.category === 'Water') result.title = 'Water'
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
        if (!sets.length) throw Error('Add a set first.')
        if (result.status === 'Template') {
          result.day = undefined
          result.clock = undefined
        }
        if (result.status === 'Completed' && !sets.some((s) => s.actual))
          throw Error('Mark at least one set as performed.')
        if (['Template', 'Planned'].includes(result.status!))
          result.sets = sets.map((s) => ({ ...s, actual: false }))
      }
      if (kind === 'transactions' || kind === 'budgets') result.amount = parseMoney(amount)
      if (kind === 'wishes') result.price = amount ? parseMoney(amount) : undefined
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
      wait(false)
    }
  }
  return (
    <PanelFrame title={title} ctx={ctx}>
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
                    {p}
                  </label>
                ))}
            </>
          ) : (
            <>
              {kind !== 'budgets' &&
                !(kind === 'drinks' && draft.category === 'Water') &&
                field('title', 'Title', 'text', true, true)}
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
                  {text('notes', 'Note · plain text or Markdown')}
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
                            link(e.target.checked ? [...links, r.id] : links.filter((k) => k !== r.id))
                          }
                        />
                        {r.title}
                      </label>
                    ))}
                </>
              )}
              {kind === 'workouts' && (
                <>
                  {pick('status', 'Status', ['Active', 'Template', 'Planned', 'Completed'])}
                  {pick('units', 'Weight units', ['kg', 'lb'])}
                  {draft.status !== 'Template' && dated()}
                  {sets.map((s, i) => {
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
                          Exercise
                          <input
                            required
                            maxLength={100}
                            value={s.exercise}
                            onChange={(e) => update(i, { exercise: e.target.value })}
                          />
                        </label>
                        <label>
                          Reps
                          <input
                            type="number"
                            min="1"
                            max="10000"
                            value={s.reps || ''}
                            required
                            onChange={(e) => update(i, { reps: Number(e.target.value) })}
                          />
                        </label>
                        <label>
                          Weight ({draft.units})
                          <input
                            type="number"
                            min="0"
                            max="5000"
                            step="0.01"
                            value={s.weight}
                            required
                            onChange={(e) => update(i, { weight: Number(e.target.value) })}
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
                          { exercise: sets.at(-1)?.exercise || '', weight: 0, reps: 1, actual: true },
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
                      {dated()}
                    </>
                  )}
                  <p className="muted wide">
                    Enter label values per {draft.basis}. Leave unknowns blank. Include raw or cooked in
                    the title.
                  </p>
                  {nutrients.map((k) =>
                    field(
                      k,
                      k === 'calories' ? 'Calories (kcal)' : k[0].toUpperCase() + k.slice(1) + ' (g)',
                      'number',
                    ),
                  )}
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
                  {pick('garment', 'Garment type', ['', ...garments])}
                  {!draft.garment && field('category', 'Category')}
                  {draft.garment && (
                    <>
                      {pick('status', 'Availability', ['Available', 'Laundry', 'Unavailable'])}
                      {field('color', 'Color')}
                      {field('occasion', 'Occasion')}
                      {pick('season', 'Season', ['', 'Summer', 'Winter', 'Spring', 'Autumn', 'Monsoon'])}
                    </>
                  )}
                  {field('quantity', 'Quantity', 'number', true)}
                  {field('unit', 'Unit', 'text', true)}
                  {field('location', 'Location')}
                  {field('threshold', 'Low stock at', 'number')}
                  {field('day', 'Expiry date', 'date')}
                </>
              )}
              {kind === 'outfits' && dated('Wear on', false)}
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
                  {field('category', 'Collection', 'text', true)}
                  {field('location', 'Location')}
                </>
              )}
              {(['captures', 'wishes', 'shows', 'discoveries'].includes(kind) || draft.url) &&
                field('url', 'URL', 'url', false, true)}
              {kind === 'wishes' && (
                <small className="wide muted">
                  Links stay private. Use the title and price from the listing, or add a screenshot.
                </small>
              )}
              {(['captures', 'wishes', 'shows', 'discoveries'].includes(kind) || draft.reason) &&
                text('reason', 'Why I saved this')}
              {kind !== 'notes' && kind !== 'budgets' && kind !== 'drinks' && text('notes', 'Notes')}
              {!['drinks', 'budgets'].includes(kind) && field('tags', 'Tags', 'text', false, true)}
              {(draft.photo ||
                ['inventory', 'captures', 'shows', 'transactions', 'wishes', 'discoveries'].includes(
                  kind,
                )) && (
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
            <button type="button" onClick={ctx.close}>
              Cancel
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
