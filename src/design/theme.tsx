import { useEffect, useLayoutEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'
import type { Appearance } from '../contract'

type Cancel = () => void
const root = document.documentElement
let running: Cancel | undefined

// Cubic ridges trail each advancing drop. A second, narrower ridge splits off
// from the first before the wave catches both of them.
function inkPath(
  cx: number,
  cy: number,
  reach: number,
  t: number,
  leads: number[],
) {
  const droplets: string[] = []
  const base = reach * t ** 1.37
  const flow = reach * Math.sin(Math.PI * t) * Math.min(1, t * 5) * 0.31
  const xy = (angle: number, r: number) =>
    (cx + r * Math.cos(angle)).toFixed(1) +
    ' ' +
    (cy + r * Math.sin(angle)).toFixed(1)
  const start = (i: number) =>
    (2 * Math.PI * i) / 18 + 0.064 * Math.sin(8 * t + (i % 18) * 2)
  let path = 'M' + xy(start(0), base)
  for (let i = 0; i < 18; i++) {
    const a = start(i),
      b = start(i + 1),
      mid = (a + b) / 2
    const size = flow * (0.41 + leads[i] + 0.19 * Math.sin(i * 13.4 + 5 * t))
    const bend = 0.1 * Math.sin(i * 2.6 + 6 * t)
    const tip = mid + bend
    if (i % 2 === 0) {
      const distance =
        base + size * (1.075 + 0.31 * Math.max(0, Math.sin(12 * t + i * 2)))
      droplets.push(xy(tip, distance))
    }
    path +=
      ' C' +
      xy(a + 0.1, base) +
      ' ' +
      xy(mid - 0.085 - bend, base + size * 0.88) +
      ' ' +
      xy(tip - 0.016, base + size)
    path +=
      ' Q' + xy(tip, base + size * 1.13) + ' ' + xy(tip + 0.022, base + size)
    path +=
      ' C' +
      xy(mid + 0.05 - bend, base + size * 0.81) +
      ' ' +
      xy(mid - 0.07, base + size * 0.32) +
      ' ' +
      xy(mid + 0.035, base + size * 0.55)
    path +=
      ' Q' +
      xy(mid + 0.17, base + size * (0.71 + 0.15 * Math.sin(i + t * 8))) +
      ' ' +
      xy(mid + 0.075, base + size * 0.46)
    path += ' Q' + xy(mid + 0.024, base) + ' ' + xy(b, base)
  }
  return { path: path + ' Z', droplets }
}

// Keep the liquid rim in its own live transition layer. The clipped root
// snapshot underneath is the real interface, including the current scroll.
function createRim(cx: number, cy: number, returning: boolean) {
  // Read the gap beside the hero or workspace once. Nearby strands run ahead
  // while their neighbours stay short until the main front catches up.
  const column = document
    .querySelector('.hero-copy, .sidebar')
    ?.getBoundingClientRect()
  const seam = column?.width ? column.right : innerWidth * 0.5
  const angles = [
    Math.atan2(innerHeight * 0.24 - cy, -cx),
    Math.atan2(innerHeight * 0.7 - cy, seam - cx),
    Math.atan2(innerHeight - cy, innerWidth * 0.92 - cx),
  ]
  const leads = Array.from({ length: 18 }, (_, i) =>
    Math.max(
      ...angles.map(
        (a) => Math.max(0, Math.cos(((i + 0.5) * Math.PI) / 9 - a)) ** 52,
      ),
    ),
  )
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.classList.add('ink-rim')
  const add = (tag: 'path' | 'circle', attrs: Record<string, string>) => {
    const node = document.createElementNS(svg.namespaceURI, tag)
    for (const [key, value] of Object.entries(attrs))
      node.setAttribute(key, value)
    svg.append(node)
    return node
  }
  const outline = add('path', {
    fill: 'none',
    stroke: '#050506',
    'stroke-width': '12',
    'stroke-linejoin': 'round',
  })
  const bevel = add('path', {
    fill: 'none',
    stroke: returning ? '#aebbb6' : '#42494b',
    'stroke-width': '4',
    transform: 'translate(-1,-2)',
    'stroke-linejoin': 'round',
  })
  const shine = add('path', {
    fill: 'none',
    stroke: returning ? '#ffffff' : '#d9e5e0',
    'stroke-width': '1.25',
    transform: 'translate(-1,-3.5)',
    'stroke-linejoin': 'round',
  })
  const drops = Array.from({ length: 9 }, () => [
    add('circle', { fill: '#050506', stroke: '#899694' }),
    add('circle', { fill: '#f3f5f2' }),
  ])
  document.body.append(svg)
  return {
    svg,
    draw(x: number, y: number, reach: number, t: number) {
      const { path, droplets } = inkPath(x, y, reach, t, leads)
      root.style.setProperty('--ink-shape', 'path("' + path + '")')
      outline.setAttribute('d', path)
      bevel.setAttribute('d', path)
      shine.setAttribute('d', path)
      droplets.forEach((coords, i) => {
        const radius = (6 + (i % 3) * 3) * Math.sin(t * Math.PI)
        const [drop, glint] = drops[i]
        drop.setAttribute('transform', 'translate(' + coords + ')')
        drop.setAttribute('r', String(radius))
        glint.setAttribute(
          'transform',
          'translate(' + coords + ') translate(-2,-3)',
        )
        glint.setAttribute('r', String(radius * 0.19))
      })
    },
  }
}

export function ThemeSwitch({
  dark,
  reduced,
  toggleTheme,
  labelled,
}: Appearance & { labelled?: boolean }) {
  const cancel = useRef<Cancel | undefined>(undefined)
  const latest = useRef({ dark, toggleTheme })
  useLayoutEffect(() => {
    latest.current = { dark, toggleTheme }
  }, [dark, toggleTheme])
  useEffect(() => {
    if (reduced) cancel.current?.()
    return () => cancel.current?.()
  }, [reduced])
  function switchMode(button: HTMLButtonElement) {
    running?.()
    // Interrupting a pending transition may have synchronously changed the
    // theme. Use that committed value for the next click, even in a burst.
    const { dark, toggleTheme } = latest.current
    const motion = root.dataset.motion
    if (
      reduced ||
      !document.startViewTransition ||
      !CSS.supports('clip-path', 'path("M0 0 Z")') ||
      navigator.hardwareConcurrency <= 2 ||
      document.hidden
    ) {
      toggleTheme()
      return
    }
    const rect = button.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const reach =
      Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40
    const subtle = motion === 'subtle'
    const rim = subtle ? null : createRim(x, y, dark)
    const draw = (progress: number) => {
      const t = dark ? 1 - progress : progress
      if (rim) rim.draw(x, y, reach, t)
      else
        root.style.setProperty(
          '--ink-shape',
          'circle(' + reach * t + 'px at ' + x + 'px ' + y + 'px)',
        )
    }
    root.dataset.ink = dark ? 'out' : 'in'
    draw(0)
    let switched = false
    const apply = () => {
      if (switched) return
      switched = true
      flushSync(toggleTheme)
    }
    const clear = () => {
      rim?.svg.remove()
      delete root.dataset.ink
      root.style.removeProperty('--ink-shape')
    }
    let transition: ViewTransition
    try {
      transition = document.startViewTransition(apply)
    } catch {
      clear()
      apply()
      return
    }
    let stopTimeline: Cancel | undefined
    const stop = () => {
      if (running !== stop) return
      cancel.current = running = undefined
      stopTimeline?.()
      clear()
      window.removeEventListener('resize', stop)
      document.removeEventListener('visibilitychange', stop)
      transition.skipTransition()
      apply()
    }
    running = cancel.current = stop
    window.addEventListener('resize', stop)
    document.addEventListener('visibilitychange', stop)
    transition.finished.then(stop, stop)
    Promise.all([import('gsap'), transition.ready])
      .then(([{ gsap }]) => {
        if (running !== stop) return
        const drop = { t: 0 }
        const timeline = gsap.timeline({
          onComplete: stop,
          onUpdate: () => draw(drop.t),
        })
        if (subtle)
          timeline.to(drop, { t: 1, duration: 0.24, ease: 'power1.out' })
        else
          timeline
            .to(drop, { t: 0.066, duration: 0.14, ease: 'power1.out' })
            .to(drop, {
              t: 1,
              duration: motion === 'cinematic' ? 1.16 : 0.96,
              ease: dark ? 'power1.inOut' : 'sine.inOut',
            })
        stopTimeline = () => timeline.kill()
      })
      .catch(stop)
  }
  return (
    <button
      type="button"
      className="icon-btn tone-btn"
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      onClick={(event) => switchMode(event.currentTarget)}
    >
      {dark ? <Sun /> : <Moon />}
      {labelled && <span>{dark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  )
}
