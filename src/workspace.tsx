import { useState, useEffect, lazy, Suspense } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import { pages, type Page, type Appearance } from './contract'
import { Home, Shell } from './design'
import * as api from './api'
import {
  blank,
  defaultProfile,
  mainKind,
  localTime,
  spending,
  nutrition,
  money,
  complete,
  due,
  scheduled,
  modules,
  type Entry,
  type Session,
  type Kind,
} from './model'
import { Modal } from './modal'
const Editor = lazy(() => import('./features/Editor'))
const Module = lazy(() => import('./features/Module'))
const Actions = lazy(() => import('./features/Actions'))
export type Panel = {
  type: 'edit' | 'purchase' | 'organize' | 'delete' | 'search' | 'erase'
  row: Entry
  source?: Entry
}
type Props = {
  session: Session
  look: Appearance
  reduce: boolean
  setReduce: (v: boolean) => void
  logout: (password?: string) => Promise<void>
}
export interface Context extends Props {
  rows: Entry[]
  profile: Entry
  today: string
  time: string
  page: Page
  go: (page: Page) => void
  open: (panel: Panel) => void
  edit: (row: Entry, source?: Entry) => void
  add: (kind: Kind, params?: Partial<Entry>) => void
  write: (changes: Entry[]) => Promise<void>
  close: () => void
  busy: boolean
  error: string
  toggle: (row: Entry) => void
}
export default function Workspace(props: Props) {
  const { session, look, logout } = props
  const rows = session.records || []
  const [initial] = useState(defaultProfile)
  const profile = rows.find((r) => r.kind === 'profiles') || initial
  const [now, tick] = useState(new Date())
  const [panel, show] = useState<Panel>()
  const [error, report] = useState('')
  const [busy, wait] = useState(false)
  const [offline, network] = useState(!navigator.onLine)
  const cache = useQueryClient()
  const path = useLocation().pathname.split('/')[2]?.toLowerCase()
  const enabled = pages.filter((p) => !profile.hidden?.includes(p))
  const page = enabled.find((p) => p.toLowerCase() === path) || 'Home'
  const navigate = useNavigate()
  const go = (p: Page) => {
    navigate('/app/' + p.toLowerCase())
    window.scrollTo(0, 0)
  }
  const { today, time } = localTime(profile.zone!, now)
  const close = () => {
    if (!busy) {
      show(undefined)
      report('')
    }
  }
  const open = (p: Panel) => {
    show(p)
    report('')
  }
  const edit = (row: Entry, source?: Entry) => open({ type: 'edit', row, source })
  const add = (kind: Kind, params: Partial<Entry> = {}) =>
    edit(
      blank(kind, {
        ...(kind === 'inventory' && page === 'Wardrobe' ? { garment: 'Top' } : {}),
        ...params,
      }),
    )
  useEffect(() => {
    const id = setInterval(() => tick(new Date()), 30000)
    const connect = () => network(!navigator.onLine)
    window.addEventListener('online', connect)
    window.addEventListener('offline', connect)
    return () => {
      clearInterval(id)
      window.removeEventListener('online', connect)
      window.removeEventListener('offline', connect)
    }
  }, [])
  useEffect(() => {
    document.title = page + ' · VYRA'
    return () => {
      document.title = 'VYRA — Your life, interconnected'
    }
  }, [page])
  async function write(changes: Entry[]) {
    if (busy) return
    wait(true)
    report('')
    try {
      const discard = rows
        .filter(
          (r) =>
            r.photo &&
            changes.some((c) => r.id === c.id && r.kind === c.kind && (c.remove || c.photo !== r.photo)),
        )
        .map((r) => r.photo!)
      await api.save(changes, discard)
      await cache.invalidateQueries({ queryKey: ['workspace'] })
      show(undefined)
    } catch (e) {
      report((e as Error).message)
    } finally {
      wait(false)
    }
  }
  const toggle = (r: Entry) => void write(complete(r, rows, today))
  const tasks = rows.filter((r) => r.kind === 'tasks' && r.day === today)
  const agenda = rows
    .filter(
      (r) => scheduled(r) && r.kind !== 'tasks' && r.day === today && enabled.includes(modules[r.kind]),
    )
    .sort((a, b) => (a.clock || '').localeCompare(b.clock || ''))
  const workouts = rows.filter(
    (r) => r.kind === 'workouts' && r.day === today && r.status === 'Completed',
  )
  const food = nutrition(rows, today)
  const { net, budget } = spending(rows, today.slice(0, 7), profile.currency!)
  const nav = {
    enabled,
    name: profile.title === 'My workspace' ? '' : profile.title,
    go,
    capture: () => add('captures'),
    search: () => open({ type: 'search', row: profile }),
  }
  const ctx: Context = {
    ...props,
    rows,
    profile,
    page,
    today,
    time,
    go,
    open,
    edit,
    add,
    write,
    close,
    busy,
    error,
    toggle,
  }
  const current = profile.rev ? panel : { type: 'edit' as const, row: profile }
  return (
    <Shell
      {...nav}
      {...look}
      page={page}
      logout={() => logout().catch((e) => report(e.message))}
      reminders={profile.reminders ? rows.filter((r) => due(r, today, time)).length : 0}
    >
      {offline && !api.device && (
        <p role="status" className="error">
          Offline. Reconnect before saving.
        </p>
      )}
      {error && !current && (
        <div className="error between" role="alert">
          {error}
          <button onClick={close}>Dismiss</button>
        </div>
      )}
      <Suspense
        fallback={
          <div role="status" className="loading">
            Opening…
          </div>
        }
      >
        {page === 'Home' ? (
          <Home
            {...nav}
            today={today}
            add={(p) => add(mainKind(p), p === 'Planner' ? { day: today } : {})}
            tasks={tasks.map((r) => ({ ...r, done: !!r.done, time: r.clock?.slice(0, 5) || '' }))}
            complete={(id) => toggle(tasks.find((r) => r.id === id)!)}
            {...food}
            incomplete={!!food.unknown.size}
            workouts={workouts.length}
            sets={workouts.flatMap((r) => r.sets || []).filter((s) => s.actual).length}
            spent={money(net, profile.currency)}
            budget={budget ? money(budget, profile.currency) : ''}
            budgetRatio={budget ? Math.max(0, Math.min(net / budget, 1)) : 0}
            inbox={rows.filter((r) => r.kind === 'captures')}
            agenda={agenda.map((r) => ({ ...r, time: r.clock?.slice(0, 5) || 'All day' }))}
          />
        ) : (
          <Module key={page} ctx={ctx} />
        )}
        {current &&
          (current.type === 'edit' ? (
            <Editor key={current.row.id} ctx={ctx} panel={current} />
          ) : (
            <Actions panel={current} ctx={ctx} />
          ))}
      </Suspense>
    </Shell>
  )
}
export function PanelFrame({
  title,
  ctx,
  children,
}: {
  title: string
  ctx: Context
  children: React.ReactNode
}) {
  return (
    <Modal title={title} close={ctx.close}>
      {children}
      {ctx.error && (
        <p className="error" role="alert">
          {ctx.error}
        </p>
      )}
      {ctx.busy && <span role="status">Saving…</span>}
    </Modal>
  )
}
