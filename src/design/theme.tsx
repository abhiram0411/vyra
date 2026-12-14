import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'
import type { Appearance } from '../contract'

type Cancel = () => void
const root = document.documentElement
let running: Cancel | undefined

// Cubic ridges trail each advancing drop. A second, narrower ridge splits off
// from the first before the wave catches both of them.
function inkPath(cx: number, cy: number, reach: number, t: number) {
  const droplets: string[] = []
  const base = reach * t ** 1.55
  const flow = reach * Math.sin(Math.PI * t) * 0.32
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
    const size = flow * (0.72 + 0.26 * Math.sin(i * 13.4 + 5 * t))
    const bend = 0.09 * Math.sin(i * 2.6 + 6 * t)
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
      xy(mid - 0.08 - bend, base + size * 0.96) +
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
      xy(mid + 0.17, base + size * 0.85) +
      ' ' +
      xy(mid + 0.075, base + size * 0.46)
    path += ' Q' + xy(mid + 0.024, base) + ' ' + xy(b, base)
  }
  return { path: path + ' Z', droplets }
}

// Keep the liquid rim in its own live transition layer. The clipped root
// snapshot underneath is the real interface, including the current scroll.
function createRim() {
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
    stroke: '#08090e',
    'stroke-width': '10',
    'stroke-linejoin': 'round',
  })
  const shine = add('path', {
    fill: 'none',
    stroke: '#7d8195',
    'stroke-width': '1',
    transform: 'translate(-1,-3)',
    'stroke-linejoin': 'round',
  })
  const drops = Array.from({ length: 9 }, () => [
    add('circle', { fill: '#090911' }),
    add('circle', { fill: '#c7c9e3' }),
  ])
  document.body.append(svg)
  return {
    svg,
    draw(x: number, y: number, reach: number, t: number) {
      const { path, droplets } = inkPath(x, y, reach, t)
      root.style.setProperty('--ink-shape', 'path("' + path + '")')
      outline.setAttribute('d', path)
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

export function ThemeSwitch({ dark, reduced, toggleTheme }: Appearance) {
  const cancel = useRef<Cancel | undefined>(undefined)
  useEffect(() => () => cancel.current?.(), [])
  function switchMode(button: HTMLButtonElement) {
    running?.()
    if (
      reduced ||
      !document.startViewTransition ||
      !CSS.supports('clip-path', 'path("M0 0 Z")') ||
      navigator.hardwareConcurrency <= 2
    ) {
      toggleTheme()
      return
    }
    const rect = button.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const reach =
      Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40
    const rim = createRim()
    const draw = (progress: number) =>
      rim.draw(x, y, reach, dark ? 1 - progress : progress)
    root.dataset.ink = dark ? 'out' : 'in'
    draw(0)
    let switched = false
    const apply = () => {
      if (switched) return
      switched = true
      flushSync(toggleTheme)
    }
    const transition = document.startViewTransition(apply)
    let stopTimeline: Cancel | undefined
    const stop = () => {
      if (running !== stop) return
      cancel.current = running = undefined
      stopTimeline?.()
      rim.svg.remove()
      window.removeEventListener('resize', stop)
      document.removeEventListener('visibilitychange', stop)
      transition.skipTransition()
      apply()
      delete root.dataset.ink
      root.style.removeProperty('--ink-shape')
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
        timeline
          .to(drop, { t: 0.085, duration: 0.17, ease: 'power1.out' })
          .to(drop, { t: 1, duration: 0.87, ease: 'power1.inOut' })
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
    </button>
  )
}
