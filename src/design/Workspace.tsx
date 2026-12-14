import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  Circle,
  House,
  LayoutGrid,
  LogOut,
  PanelLeft,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { MotionConfig } from 'motion/react'
import * as Dialog from '@radix-ui/react-dialog'
import { Brand, DepthCard, icons } from './Primitives'
import { ThemeSwitch } from './theme'
import type { ShellProps, HomeProps, Page } from '../contract'

export function Shell(props: ShellProps) {
  const {
    page,
    enabled,
    go,
    logout,
    search,
    capture,
    reminders,
    children,
    name,
    reduced,
  } = props
  const [collapsed, collapse] = useState(false)
  const [open, show] = useState(false)
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('[role="dialog"]')
      ) {
        e.preventDefault()
        search()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [search])
  const links = enabled.map((target) => {
    const Icon = icons[target]
    return (
      <button
        key={target}
        aria-current={page === target ? 'page' : undefined}
        aria-label={target}
        title={target}
        onClick={() => {
          show(false)
          go(target)
        }}
      >
        <Icon />
        <span>{target}</span>
      </button>
    )
  })
  const signOut = (
    <button
      className="ghost"
      aria-label="Sign out"
      title="Sign out"
      onClick={logout}
    >
      <LogOut />
      <span>Sign out</span>
    </button>
  )
  const calendar = enabled.includes('Calendar')
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'user'}>
      <div className="workspace" data-collapsed={collapsed}>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <aside className="sidebar">
          <div className="between">
            <Brand />
            <button
              className="icon-btn"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
              onClick={() => collapse(!collapsed)}
            >
              <PanelLeft />
            </button>
          </div>
          <nav aria-label="Workspace">{links}</nav>
          {signOut}
        </aside>
        <div className="app-body">
          <header className="app-top">
            <button
              className="ghost phone-brand"
              aria-label="VYRA home"
              onClick={() => go('Home')}
            >
              <Brand />
            </button>
            <button
              className="find"
              aria-label="Search"
              aria-keyshortcuts="Control+k Meta+k"
              onClick={search}
            >
              <Search />
              <span>Search</span>
            </button>
            <button className="primary quick" onClick={capture}>
              <Plus />
              Capture
            </button>
            {calendar && (
              <button
                className="icon-btn notices"
                aria-label={'Calendar, ' + reminders + ' due reminders'}
                onClick={() => go('Calendar')}
              >
                <Bell />
                {reminders > 0 && <span>{reminders}</span>}
              </button>
            )}
            <ThemeSwitch {...props} />
            <button
              className="avatar"
              aria-label="Profile settings"
              title={name}
              onClick={() => go('Settings')}
            >
              {name.slice(0, 1).toUpperCase() || 'V'}
            </button>
          </header>
          <main id="main" tabIndex={-1}>
            {children}
          </main>
        </div>
        <nav className="tab-bar" aria-label="Shortcuts">
          <button
            aria-current={page === 'Home' ? 'page' : undefined}
            onClick={() => go('Home')}
          >
            <House />
            Home
          </button>
          <Dialog.Root open={open} onOpenChange={show}>
            <Dialog.Trigger>
              <LayoutGrid />
              Modules
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="overlay" />
              <Dialog.Content
                className="dialog launcher"
                aria-describedby={undefined}
              >
                <div className="between">
                  <Dialog.Title>Modules</Dialog.Title>
                  <Dialog.Close className="icon-btn" aria-label="Close">
                    <X />
                  </Dialog.Close>
                </div>
                <div className="module-links">{links}</div>
                {signOut}
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
          <button className="add-circle" onClick={capture}>
            <Plus />
            Capture
          </button>
          <button onClick={search}>
            <Sparkles />
            Ask
          </button>
          {calendar ? (
            <button
              aria-current={page === 'Calendar' ? 'page' : undefined}
              onClick={() => go('Calendar')}
            >
              <CalendarDays />
              Calendar
            </button>
          ) : (
            <button onClick={() => go('Inbox')}>
              <icons.Inbox />
              Inbox
            </button>
          )}
        </nav>
      </div>
    </MotionConfig>
  )
}

export function Home(props: HomeProps) {
  const {
    today,
    name,
    tasks,
    workouts,
    sets,
    spent,
    budget,
    budgetRatio,
    agenda,
    inbox,
    calories,
    water,
    protein,
    enabled,
    go,
    add,
    capture,
    complete,
  } = props
  const date = new Date(today + 'T12:00:00').toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
  const done = tasks.filter((t) => t.done).length
  const heading = (target: Page, title: string) => {
    const Icon = icons[target]
    return (
      <h2>
        <button className="card-link" onClick={() => go(target)}>
          <Icon />
          {title}
          <ArrowUpRight />
        </button>
      </h2>
    )
  }
  function empty(module: Page, message: string, action: string) {
    return (
      <div className="dashboard-empty">
        <span>{message}</span>
        <button onClick={() => (module === 'Inbox' ? capture() : add(module))}>
          <Plus />
          {action}
        </button>
      </div>
    )
  }
  const summary: Partial<Record<Page, React.ReactNode>> = {
    Planner: (
      <div className="card task-list">
        {heading('Planner', 'Today’s tasks')}
        {!!tasks.length && (
          <div className="between">
            <progress
              aria-label="Tasks completed"
              value={done}
              max={tasks.length}
            />
            <small className="muted">
              {done} of {tasks.length} complete
            </small>
          </div>
        )}
        {tasks.length ? (
          <div className="list">
            {tasks.slice(0, 5).map((t) => (
              <button
                className="task"
                key={t.id}
                aria-pressed={t.done}
                onClick={() => complete(t.id)}
              >
                {t.done ? <Check /> : <Circle />}
                <span>{t.title}</span>
                <small>{t.time}</small>
              </button>
            ))}
          </div>
        ) : (
          empty('Planner', 'No tasks due today.', 'Add task')
        )}
      </div>
    ),
    Calendar: (
      <div className="card timetable">
        {heading('Calendar', 'Agenda')}
        {agenda.length ? (
          <ul className="list">
            {agenda.slice(0, 5).map((e, i) => (
              <li className="item" key={i}>
                <small className="muted">{e.time}</small>
                {e.title}
              </li>
            ))}
          </ul>
        ) : (
          empty('Calendar', 'Your schedule is clear.', 'Add event')
        )}
      </div>
    ),
    Fitness: (
      <DepthCard className="fit-today">
        {heading('Fitness', 'Fitness')}
        <p className="metric">
          {workouts}
          <small> workout{workouts === 1 ? '' : 's'}</small>
        </p>
        <p className="muted">{sets} sets today</p>
      </DepthCard>
    ),
    Nutrition: (
      <DepthCard className="food-today">
        {heading('Nutrition', 'Nutrition')}
        <p className="metric">
          {Math.round(calories)}
          <small> kcal</small>
        </p>
        <p className="muted">
          {Math.round(protein)} g protein · {Math.round(water)} ml water
        </p>
        {props.incomplete && (
          <small className="muted">
            Some nutrition values are missing. Totals are partial.
          </small>
        )}
      </DepthCard>
    ),
    Finance: (
      <DepthCard className="money-today">
        {heading('Finance', 'Spending')}
        <p className="metric">{spent}</p>
        <p className="muted">
          {budget ? 'of ' + budget + ' budget' : 'This month'}
        </p>
        {budget && (
          <progress
            aria-label="Monthly budget used"
            value={budgetRatio}
            max={1}
          />
        )}
      </DepthCard>
    ),
    Inbox: (
      <div className="card recent">
        {heading('Inbox', 'Recent captures')}
        {inbox.length ? (
          <ul className="list">
            {inbox.slice(0, 4).map((i) => (
              <li className="item" key={i.id}>
                {i.title}
              </li>
            ))}
          </ul>
        ) : (
          empty(
            'Inbox',
            'Save a thought, link or screenshot.',
            'Capture something',
          )
        )}
      </div>
    ),
  }
  const order: Page[] = [
    'Planner',
    'Calendar',
    'Fitness',
    'Nutrition',
    'Finance',
    'Inbox',
  ]
  const visible = order.filter((mod) => enabled.includes(mod))
  return (
    <div className="page dashboard">
      <div className="page-head">
        <div>
          <p className="date-line">{date}</p>
          <h1>{name ? 'Hello, ' + name.split(' ')[0] : 'Today'}</h1>
        </div>
        <button onClick={props.search}>
          <Sparkles />
          Ask VYRA
        </button>
      </div>
      <div className="bento">
        {visible.map((mod) => (
          <div key={mod} className={'summary summary-' + mod}>
            {summary[mod]}
          </div>
        ))}
      </div>
    </div>
  )
}
