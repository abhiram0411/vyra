import { changeTag } from '../organize'
import { pageLabel } from '../contract'
import { useRef, useState } from 'react'
import {
  blank,
  labels,
  modules,
  money,
  nutrition,
  parseMoney,
  spending,
  suggest,
  type Entry,
  type Kind,
} from '../model'
import { auth, device, local, SignInRequired } from '../api'
import { PanelFrame, type Context, type Panel } from '../workspace'
import { Tools } from './Tools'
import { fromCapture } from './Editor'
import { search, searchText } from './search'
export default function Actions({ panel, ctx }: { panel: Panel; ctx: Context }) {
  const { row, type } = panel
  const { profile, rows, today, write, edit } = ctx
  const [query, set] = useState('')
  const guess = suggest(searchText(row))
  const [dest, pick] = useState(guess)
  const [problem, fail] = useState('')
  const [owned, own] = useState(row.category?.toLowerCase() === 'clothing')
  const [expense, spend] = useState(true)
  const [qty, quantity] = useState(1)
  const [date, day] = useState(today)
  const [garment, wear] = useState('Top')
  const [password, secret] = useState('')
  const [submitting, submit] = useState(false)
  // The server independently checks the OAuth event in the verified token.
  const [reauth, requireLogin] = useState(
    () => !device && !local && Date.now() - (ctx.session.signedInAt ?? 0) > 300000,
  )
  const titles = {
    purchase: 'Record purchase',
    erase: device ? 'Clear browser data' : 'Delete account',
    delete: 'Delete ' + labels[row.kind],
    organize: 'Organize capture',
    search: 'Search & ask YourVerse',
    edit: '',
    tools: '',
  }
  const intent = useRef<{ key: string; op: string; changes: Entry[] } | null>(null)
  function purchase() {
    try {
      const wish = row.id,
        category = row.category,
        title = row.title,
        currency = row.currency
      const changes: Entry[] = [{ ...changeTag(row, 'cart', ''), status: 'Purchased' }]
      if (expense)
        changes.push(
          blank('transactions', {
            wish,
            category,
            title,
            currency,
            status: 'Expense',
            amount: parseMoney(query),
            day: date,
          }),
        )
      if (owned)
        changes.push(
          blank('inventory', {
            wish,
            category,
            title,
            photo: row.photo,
            garment: garment || undefined,
            quantity: qty,
            unit: 'pcs',
            status: 'Available',
          }),
        )
      const key = JSON.stringify([
        wish,
        row.rev,
        expense,
        expense && query,
        expense && date,
        owned,
        owned && qty,
        owned && garment,
      ])
      const previous = intent.current
      if (previous?.key !== key) intent.current = { key, op: crypto.randomUUID(), changes }
      const current = intent.current!
      void write(current.changes, { op: current.op, retry: !!previous })
    } catch (e) {
      fail((e as Error).message)
    }
  }
  const q = query.trim().toLowerCase()
  const suggestions = rows.filter((r) => !profile.hidden?.includes(modules[r.kind]))
  const { found, answer } = search(q ? rows : suggestions, query, today, profile)
  const [limit, more] = useState(40)
  const sum = spending(rows, today.slice(0, 7), profile.currency!)
  const food = nutrition(rows, today)
  if (type === 'tools' && panel.tool) return <Tools tool={panel.tool} ctx={ctx} profile={row} />
  return (
    <PanelFrame title={titles[type]} ctx={ctx}>
      {type === 'search' && (
        <>
          <label>
            Search your workspace
            <input
              type="search"
              placeholder="Try a title, tag or “where is my charger”"
              value={query}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <div className="card stack">
            <small className="muted">Calculated from your entries · {today}</small>
            {answer && <p role="status">{answer}</p>}
            {!q && (
              <div className="row">
                <button type="button" onClick={() => ctx.add('captures')}>
                  New capture
                </button>
                {['How much did I spend?', 'Protein today', 'Latest workout']
                  .filter(
                    (_, i) =>
                      !profile.hidden?.includes((['Finance', 'Nutrition', 'Fitness'] as const)[i]),
                  )
                  .map((h) => (
                    <button type="button" key={h} onClick={() => set(h)}>
                      {h}
                    </button>
                  ))}
              </div>
            )}
            {!profile.hidden?.includes('Finance') && !q && (
              <button
                onClick={() => {
                  ctx.close()
                  ctx.go('Finance')
                }}
              >
                Net spending this month · {money(sum.net, profile.currency)}
              </button>
            )}
            {!profile.hidden?.includes('Nutrition') && !q && (
              <button
                onClick={() => {
                  ctx.close()
                  ctx.go('Nutrition')
                }}
              >
                Today · {Math.round(food.calories)} kcal logged · {food.water} ml water
                {food.unknown.size ? ' · partial values' : ''}
              </button>
            )}
          </div>
          <p className="muted">
            {found.length} {q ? 'matching' : 'recent'} {found.length === 1 ? 'record' : 'records'}
          </p>
          {found.slice(0, limit).map((r) => (
            <button className="search-match" key={r.kind + r.id} onClick={() => edit(r)}>
              <span>{r.title}</span>
              <small>
                {[
                  r.kind === 'inventory' && !r.garment ? 'Saved item' : pageLabel(modules[r.kind]),
                  r.day,
                  r.location,
                  r.reason,
                  r.sets
                    ?.filter((s) => s.actual)
                    .map((s) => s.exercise + ' ' + s.reps + ' × ' + s.weight + r.units)
                    .join(', '),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </small>
            </button>
          ))}
          {found.length > limit && <button onClick={() => more(limit + 40)}>Show more results</button>}
        </>
      )}
      {type === 'organize' && (
        <>
          <p>{row.title}</p>
          <span className="muted">Suggested from your text · {pageLabel(modules[guess])}</span>
          <label>
            Destination
            <select value={dest} onChange={(e) => pick(e.target.value as Kind)}>
              {(
                [
                  'shows',
                  'notes',
                  'tasks',
                  'events',
                  'wishes',
                  'discoveries',
                  'transactions',
                  'foods',
                  'inventory',
                ] as Kind[]
              ).map((k) => (
                <option key={k} value={k}>
                  {pageLabel(modules[k])}
                </option>
              ))}
            </select>
          </label>
          <button className="primary" onClick={() => edit(fromCapture(row, dest), row)}>
            Continue
          </button>
        </>
      )}
      {type === 'purchase' && (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            purchase()
          }}
        >
          <p>
            {row.title} · {row.currency}
          </p>
          <label className="check">
            <input type="checkbox" checked={expense} onChange={(e) => spend(e.target.checked)} />
            Create expense
          </label>
          {expense && (
            <div className="fields">
              <label>
                Actual cost
                <input
                  type="number"
                  min=".01"
                  step=".01"
                  value={query}
                  required
                  onChange={(e) => set(e.target.value)}
                />
              </label>
              <label>
                Purchase date
                <input type="date" required value={date} onChange={(e) => day(e.target.value)} />
              </label>
            </div>
          )}
          <label className="check">
            <input type="checkbox" checked={owned} onChange={(e) => own(e.target.checked)} />
            Add to Wardrobe
          </label>
          {owned && (
            <div className="fields">
              <label>
                Quantity
                <input
                  type="number"
                  required
                  min="1"
                  max="100000"
                  value={qty}
                  onChange={(e) => quantity(Number(e.target.value))}
                />
              </label>
              <label>
                Garment type
                <select value={garment} onChange={(e) => wear(e.target.value)}>
                  {['Top', 'Bottom', 'One-piece', 'Layer', 'Footwear', 'Accessory'].map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
          <div className="purchase-preview">
            <h3>Purchase summary</h3>
            <p>{row.title}</p>
            <p>{expense ? 'Expense · ' + row.currency + ' ' + (query || '—') : 'No expense'}</p>
            <p>{owned ? 'Wardrobe · ' + qty + ' pcs' : 'No garment'}</p>
            <small>Records an existing purchase. No order or payment will be made.</small>
          </div>
          {ctx.error && <small>Confirm again to check the saved purchase before retrying.</small>}
          <button disabled={ctx.busy} className="primary">
            Confirm purchase
          </button>
        </form>
      )}
      {type === 'delete' && (
        <>
          <p>Permanently delete “{row.title}”? You can’t undo this.</p>
          <div className="row">
            <button onClick={ctx.close}>Cancel</button>
            <button
              disabled={ctx.busy}
              className="danger"
              onClick={() => write([{ ...row, remove: true }])}
            >
              Delete
            </button>
          </div>
        </>
      )}
      {type === 'erase' && reauth && (
        <>
          <p role="status">Account deletion requires a GitHub sign-in within the last five minutes.</p>
          <p>
            Sign in as {ctx.session.user?.email}, then open Settings and choose Delete account again.
          </p>
          <button
            disabled={submitting}
            onClick={async () => {
              submit(true)
              fail('')
              try {
                await auth('github')
              } catch {
                fail('Could not start GitHub sign-in. Check your connection and try again.')
                submit(false)
              }
            }}
          >
            Sign in again with GitHub
          </button>
        </>
      )}
      {type === 'erase' && !reauth && (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            if (submitting) return
            submit(true)
            fail('')
            ctx.logout(password).catch((error) => {
              submit(false)
              if (error instanceof SignInRequired) requireLogin(true)
              else fail(error.message)
            })
          }}
        >
          <p>
            {device
              ? 'This permanently removes all YourVerse records and photos from this browser.'
              : 'This permanently removes your account, records and photos.'}{' '}
            Export a copy first if needed.
          </p>
          {device ? null : local ? (
            <label>
              Password
              <input
                type="password"
                value={password}
                required
                onChange={(e) => secret(e.target.value)}
              />
            </label>
          ) : (
            <p>Account to delete: {ctx.session.user?.email}</p>
          )}
          <label>
            Type DELETE to confirm
            <input required pattern="DELETE" />
          </label>
          <button className="danger" disabled={submitting}>
            {device ? 'Permanently clear workspace' : 'Permanently delete account'}
          </button>
        </form>
      )}
      {problem && (
        <span role="alert" className="error">
          {problem}
        </span>
      )}
    </PanelFrame>
  )
}
