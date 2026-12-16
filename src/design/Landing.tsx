import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import * as Dialog from '@radix-ui/react-dialog'
import { motion as m, MotionConfig } from 'motion/react'
import type { LandingProps, Page } from '../contract'
import { Brand } from './Primitives'
import { modules, suggest } from '../model'
import { ThemeSwitch } from './theme'
import { device, browserOption, emailEnabled, requestEmailLink } from '../api'
import { Orb } from './Orb'
import './landing.css'

// Adapted from React Bits BlurText by David Haz © 2026. Only a single
// non-looping, two-line entrance. See /design/react-bits-license.txt.
function BlurText({ reduced }: { reduced: boolean }) {
  const title = ['Remember why', 'you saved it.']
  return (
    <h1 aria-label={title.join(' ')}>
      {title.map((line, i) => (
        <m.span
          key={line}
          aria-hidden="true"
          initial={reduced ? false : { opacity: 0.85, y: 6 }}
          animate={
            reduced
              ? { opacity: 1, y: 0 }
              : {
                  opacity: [0.85, 0.95, 1],
                  y: [6, 1, 0],
                }
          }
          transition={{
            duration: reduced ? 0 : 0.28,
            delay: reduced ? 0 : i * 0.05,
            times: [0, 0.5, 1],
            ease: 'easeOut',
          }}
        >
          {line}
        </m.span>
      ))}
    </h1>
  )
}

const google = import.meta.env.VITE_ENABLE_GOOGLE === 'true'
const github = import.meta.env.VITE_ENABLE_GITHUB === 'true'
const features: [Page, string][] = [
  ['Planner', 'Turn tasks into routines and reuse checklists before you leave.'],
  ['Notes', 'Write down ideas, tag them and pin what matters.'],
  ['Fitness', 'Log every set and compare it with your last session.'],
  ['Wardrobe', 'Build outfits from photos of clothes you own.'],
  ['Calendar', 'See events, deadlines and workouts on one schedule.'],
  ['Nutrition', 'Track meals, macros, supplements and water.'],
  ['Finance', 'Check your spending against your monthly budget.'],
  ['Shopping', 'Save product links and record what you buy.'],
  ['Entertainment', 'Keep a watchlist with the reason each title caught your eye.'],
  ['Collections', 'Group places, websites and inspiration by interest.'],
  ['Inventory', 'Keep track of where things are and when supplies run low.'],
  ['Inbox', 'Capture text, links or screenshots and sort them when you’re ready.'],
]

const stories: { title: string; example: string; steps: [Page, string][] }[] = [
  {
    title: 'A film you want to watch',
    example: 'Watch the movie my sister recommended',
    steps: [
      ['Inbox', 'Capture a title'],
      ['Inbox', 'Save the reason'],
      ['Entertainment', 'Find it later'],
    ],
  },
  {
    title: 'A wish worth saving for',
    example: 'Buy a rain jacket for the monsoon',
    steps: [
      ['Shopping', 'Save a wish'],
      ['Finance', 'Record the cost'],
      ['Inventory', 'Track the item'],
    ],
  },
  {
    title: 'A plan for tomorrow',
    example: 'Remember to pack my gym shoes',
    steps: [
      ['Notes', 'Write a reminder'],
      ['Planner', 'Build a checklist'],
      ['Fitness', 'Log your workout'],
    ],
  },
]

function Connections() {
  const [index, select] = useState(0)
  const [draft, change] = useState<string>()
  const { title, example, steps } = stories[index]
  const input = draft ?? example
  const target = input.trim() ? modules[suggest(input)] : null
  const step = (delta: number) => {
    select((index + delta + stories.length) % stories.length)
    change(undefined)
  }
  return (
    <section id="connections" className="connections" aria-label="Connected workflows">
      <div className="story-copy">
        <h2>What would you save?</h2>
        <p>Edit an example to see where VYRA would file it. You choose the destination when you save.</p>
        <p>This preview runs in your browser. Nothing here is saved.</p>
      </div>
      <div className="story-preview">
        <div className="story-controls">
          <button className="icon-btn" aria-label="Previous workflow" onClick={() => step(-1)}>
            <ArrowLeft size={18} />
          </button>
          <h3 aria-live="polite">{title}</h3>
          <button className="icon-btn" aria-label="Next workflow" onClick={() => step(1)}>
            <ArrowRight size={18} />
          </button>
        </div>
        <label htmlFor="capture-example">Example capture</label>
        <textarea
          id="capture-example"
          value={input}
          maxLength={240}
          rows={3}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => change(event.target.value)}
        />
        <p aria-live="polite" aria-atomic="true">
          {target ? (
            <>
              Suggested module <a href={'#tool-' + target}>{target}</a>
            </>
          ) : (
            'Enter a thought to see a suggestion.'
          )}
        </p>
        <ol aria-label="Steps for this example" className="story-steps">
          {steps.map(([page, action]) => (
            <li key={action}>
              <a href={'#tool-' + page}>{action}</a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function EmailSignIn({ busy, pending }: { busy: boolean; pending: (value: boolean) => void }) {
  const [step, setStep] = useState<'closed' | 'form' | 'sent' | 'failed'>('closed')
  if (step === 'closed')
    return (
      <button disabled={busy} onClick={() => setStep('form')}>
        Continue with email
      </button>
    )
  if (step === 'sent')
    return (
      <>
        <p role="status">
          If your account is eligible, open the link in this browser to sign in. Check spam if it doesn’t
          arrive.
        </p>
        <button disabled={busy} onClick={() => setStep('form')}>
          Try another email
        </button>
      </>
    )
  return (
    <form
      className="stack"
      onSubmit={async (event) => {
        event.preventDefault()
        if (busy) return
        const address = String(new FormData(event.currentTarget).get('email')).trim()
        pending(true)
        setStep('form')
        try {
          await requestEmailLink(address)
          setStep('sent')
        } catch {
          setStep('failed')
        } finally {
          pending(false)
        }
      }}
    >
      <label>
        Account email
        <input name="email" type="email" autoComplete="email" required maxLength={254} disabled={busy} />
      </label>
      <small className="muted">Use the email on your existing VYRA account.</small>
      {step === 'failed' && (
        <p role="alert" className="error">
          Couldn’t request a link. Try again later or use GitHub.
        </p>
      )}
      <button type="submit" disabled={busy}>
        {busy ? 'Requesting link…' : 'Email me a sign-in link'}
      </button>
    </form>
  )
}

export function Landing(props: LandingProps) {
  const { onAuth, local, error, legal, reduced } = props
  const [sending, setSending] = useState(false)
  const busy = props.busy || sending
  const [mode, setMode] = useState<'login' | 'signup' | 'browser' | null>(props.error ? 'login' : null)
  const browser = device || mode === 'browser'
  const quiet = reduced || document.documentElement.dataset.motion === 'subtle'
  const opener = useRef<HTMLElement | null>(null)
  const login = mode === 'login'
  const open = (next: 'login' | 'signup' | 'browser') => {
    opener.current = document.activeElement as HTMLElement | null
    setMode(next)
  }
  const policyLink = (name: 'Privacy' | 'Terms') =>
    import.meta.env.PROD && import.meta.env.VITE_SITE_URL ? (
      <a href={name === 'Privacy' ? '/privacy.html' : '/terms.html'}>{name}</a>
    ) : (
      <button className="ghost" onClick={() => legal(name)}>
        {name}
      </button>
    )
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'user'}>
      <div className="landing" id="overview" data-quiet={quiet}>
        <a href="#intro" className="skip">
          Skip to content
        </a>
        <header className="landing-nav">
          <a href="#overview" aria-label="VYRA home">
            <Brand />
          </a>
          <nav aria-label="Main">
            <a href="#connections">How it works</a>
            <a href="#modules">Modules</a>
            {policyLink('Privacy')}
          </nav>
          <div className="entry-actions">
            <ThemeSwitch {...props} labelled />
            <button className="sign-in" onClick={() => open('login')}>
              {device ? 'Open' : 'Sign in'}
            </button>
          </div>
        </header>
        <main id="intro">
          <div className="hero">
            <div className="hero-copy">
              <BlurText reduced={quiet} />
              <p>Keep plans, photos and personal notes together in one private workspace.</p>
              <div className="callouts">
                <button className="primary" onClick={() => open('signup')}>
                  Get started
                </button>
                {browserOption && !local && !device ? (
                  <button className="browser-entry" onClick={() => open('browser')}>
                    Use this browser
                  </button>
                ) : (
                  <a href="#modules">Explore modules</a>
                )}
              </div>
            </div>
            <Orb reduced={quiet} />
          </div>
          <Connections />
          <section className="module-gallery" id="modules" aria-labelledby="mods-title">
            <div className="directory-head">
              <h2 id="mods-title">Inside your workspace</h2>
              <p>{features.length} modules. Choose which ones appear in your workspace from Settings.</p>
            </div>
            <dl className="module-index">
              {features.map(([title, body]) => (
                <div key={title} id={'tool-' + title} tabIndex={-1}>
                  <dt>{title}</dt>
                  <dd>{body}</dd>
                </div>
              ))}
            </dl>
          </section>
        </main>
        <footer className="between">
          <Brand />
          <div className="row">
            {policyLink('Privacy')}
            {policyLink('Terms')}
          </div>
        </footer>
        <Dialog.Root
          open={!!mode}
          onOpenChange={(visible) => {
            if (!visible) setMode(null)
          }}
        >
          <Dialog.Portal>
            <Dialog.Overlay className="overlay" />
            <Dialog.Content
              className="dialog auth-panel"
              onCloseAutoFocus={(event) => {
                event.preventDefault()
                opener.current?.focus()
              }}
            >
              <div className="between">
                <Brand />
                <Dialog.Close className="icon-btn" aria-label="Close">
                  <X />
                </Dialog.Close>
              </div>
              <Dialog.Title>
                {browser ? 'Your browser workspace' : login ? 'Welcome back' : 'Create your workspace'}
              </Dialog.Title>
              <Dialog.Description className="muted">
                {browser
                  ? 'This edition saves records and photos in this browser only. Anyone using this browser profile can open them. Use a personal device and export a backup before clearing site data. Browser entries stay separate from cloud accounts.'
                  : local
                    ? 'Development server. Use a test email and a unique password.'
                    : google || github
                      ? 'VYRA is in limited beta. Continue with your cloud account.'
                      : 'Hosted registration is closed.'}
              </Dialog.Description>
              {browser ? (
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => void onAuth(device ? 'login' : 'browser')}
                >
                  Use this browser
                </button>
              ) : local ? (
                <form
                  className="stack"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const data = new FormData(e.currentTarget)
                    if (mode && !busy)
                      void onAuth(mode, String(data.get('email')).trim(), String(data.get('password')))
                  }}
                >
                  <label>
                    Email
                    <input type="email" autoComplete="email" name="email" maxLength={254} required />
                  </label>
                  <label>
                    Password
                    <input
                      type="password"
                      name="password"
                      autoComplete={login ? 'current-password' : 'new-password'}
                      minLength={12}
                      maxLength={128}
                      required
                      aria-describedby="password-hint"
                    />
                  </label>
                  <small id="password-hint" className="muted">
                    Use 12 to 128 characters.
                  </small>
                  <button type="submit" className="primary" disabled={busy}>
                    {login ? 'Sign in' : 'Create account'} <ArrowRight size={17} />
                  </button>
                  <button
                    type="button"
                    className="ghost"
                    onClick={() => setMode(login ? 'signup' : 'login')}
                  >
                    {login ? 'Create an account' : 'Already registered? Sign in'}
                  </button>
                </form>
              ) : (
                <div className="stack">
                  {google && (
                    <button disabled={busy} onClick={() => void onAuth('google')}>
                      Continue with Google
                    </button>
                  )}
                  {github && (
                    <button className="primary" disabled={busy} onClick={() => void onAuth('github')}>
                      Continue with GitHub
                    </button>
                  )}
                  {login && emailEnabled && <EmailSignIn busy={busy} pending={setSending} />}
                  {!login &&
                    (github || google) &&
                    import.meta.env.PROD &&
                    import.meta.env.VITE_SITE_URL && (
                      <small className="muted">
                        The beta is for adults 18 and older. Review the {policyLink('Terms')} and{' '}
                        {policyLink('Privacy')} policy before creating an account.
                      </small>
                    )}
                  {browserOption && (
                    <>
                      <hr />
                      <small className="muted">
                        Keep your entries on this device instead. Anyone using this browser profile can
                        access them. Browser entries stay separate from your cloud account.
                      </small>
                      <button disabled={busy} onClick={() => void onAuth('browser')}>
                        Use this browser
                      </button>
                    </>
                  )}
                </div>
              )}
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </MotionConfig>
  )
}
