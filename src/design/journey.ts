import { useEffect, type RefObject } from 'react'
import Lenis from 'lenis'
import type { Gesture } from './OrbScene'

function ramp(value: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

// Use the same projected land samples as the shader. A pointer over water
// picks the nearest coast. Without a gesture the camera aims at central India.
function destination(input: Gesture) {
  const points = input.land
  let x = 0.43,
    y = 0.03,
    best = Infinity
  if (points && input.aimed) {
    for (let i = 0; i < points.length; i += 2) {
      const distance = (points[i] - input.x) ** 2 + (points[i + 1] - input.y) ** 2
      if (distance < best) {
        best = distance
        x = points[i]
        y = points[i + 1]
      }
    }
  }
  return { x, y }
}

export function useJourney(quiet: boolean, dialog: boolean) {
  useEffect(() => {
    if (quiet || dialog) return
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.105,
      smoothWheel: true,
      syncTouch: false,
      // The existing elastic edge effect owns outward wheel gestures.
      virtualScroll: ({ event, deltaY }) => {
        if (event.type !== 'wheel') return true
        const end = document.documentElement.scrollHeight - innerHeight
        return !((scrollY <= 0 && deltaY < 0) || (scrollY >= end - 1 && deltaY > 0))
      },
      stopInertiaOnNavigate: true,
      prevent: (node) => node.matches?.('textarea, input, select, [contenteditable], [role="dialog"]'),
    })
    return () => lenis.destroy()
  }, [quiet, dialog])
}

export function resetFollow(stage: HTMLElement | null) {
  stage?.style.removeProperty('--follow-x')
  stage?.style.removeProperty('--follow-y')
}

export function useCamera(
  stageRef: RefObject<HTMLDivElement | null>,
  gesture: RefObject<Gesture>,
  quiet: boolean,
) {
  useEffect(() => {
    const stage = stageRef.current
    const track = stage?.closest<HTMLElement>('.journey')
    const art = stage?.querySelector<HTMLElement>('.orb-art')
    const target = track?.querySelector<HTMLElement>('#connections')
    if (quiet || !track || !stage || !art || !target) return
    let frame = 0
    let aim: ReturnType<typeof destination> | undefined
    let done = false
    const render = () => {
      frame = 0
      const remaining = target.getBoundingClientRect().top
      const p = remaining <= 1 ? 1 : Math.min(1, Math.max(0, scrollY / Math.max(1, remaining + scrollY)))
      if (p === 1 && done) return
      done = p === 1
      if (p === 0) aim = undefined
      else if (!aim) aim = destination(gesture.current)
      const focus = aim ?? { x: 0, y: 0 }
      const input = gesture.current
      if (p > 0 && stage.style.getPropertyValue('--follow-y')) resetFollow(stage)
      if (p > 0 && (input.hover || input.pulse)) {
        input.hover = false
        input.pulse = 0
        input.redraw?.()
      }
      const center = stage.getBoundingClientRect()
      const radius = art.offsetWidth / 2
      const scale = 1 + p * 0.56 + 5.65 * p ** 3
      const pan = ramp(p, 0.12, 0.84)
      const dx = -focus.x * radius * scale * pan
      const dy =
        focus.y * radius * scale * pan + (innerHeight / 2 - center.top - center.height / 2) * pan
      const cx = center.left + center.width / 2 + dx + focus.x * radius * scale
      const cy = center.top + center.height / 2 + dy - focus.y * radius * scale
      const reveal = ramp(p, 0.54, 1)
      const edge = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy))
      const style = track.style
      style.setProperty('--zoom', String(scale))
      style.setProperty('--pan-x', dx + 'px')
      style.setProperty('--pan-y', dy + 'px')
      style.setProperty('--copy', String(1 - ramp(p, 0.025, 0.26)))
      style.setProperty('--letters', String(1 - ramp(p, 0.36, 0.71)))
      style.setProperty('--lift', reveal > 0 && p < 1 ? -remaining + 'px' : '0px')
      style.setProperty(
        '--portal',
        p === 1 ? 'none' : 'circle(' + reveal * edge + 'px at ' + cx + 'px ' + cy + 'px)',
      )
      track.dataset.phase = p === 1 ? 'open' : p > 0.28 ? 'zoom' : 'start'
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render)
    }
    render()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const observer = new ResizeObserver(schedule)
    observer.observe(stage)
    observer.observe(track)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      delete track.dataset.phase
      for (const key of ['zoom', 'pan-x', 'pan-y', 'copy', 'letters', 'lift', 'portal'])
        track.style.removeProperty('--' + key)
    }
  }, [stageRef, gesture, quiet])
}
