import { useEffect } from 'react'
import './elastic.css'

// Leave native scrolling, pinch gestures and nested panels in control.
function ownsScroll(target: EventTarget | null) {
  if (
    !(target instanceof Element) ||
    target.closest('input, textarea, select, [contenteditable], .sidebar')
  )
    return true
  for (let node: Element | null = target; node && node !== document.body; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight && /auto|scroll/.test(getComputedStyle(node).overflowY))
      return true
  }
  return false
}

export function useElasticEdges(motion: string) {
  useEffect(() => {
    if (motion !== 'balanced' && motion !== 'cinematic') return
    // WebKit already supplies a viewport-wide elastic return on touch devices.
    const nativeBounce = CSS.supports('-webkit-touch-callout', 'none')
    const root = document.documentElement
    let animation: Animation | undefined
    let finger: Touch | undefined
    let lastWheel = -Infinity
    let rebounded = false

    function rebound(target: EventTarget | null, delta: number) {
      if (!delta || animation?.playState === 'running' || root.dataset.ink) return
      const end = root.scrollHeight - root.clientHeight
      if (scrollY < 0 || scrollY > end + 1) return
      if (delta < 0 ? scrollY > 1 : scrollY < end - 1) return
      if (document.querySelector('[role="dialog"], [data-motion-paused="true"]') || ownsScroll(target))
        return
      // Shift only the moving content, keeping the header, rail and mobile bar anchored.
      const content = document.querySelector('#intro, #main > .page')
      if (!content?.animate) return
      const distance =
        -Math.sign(delta) * Math.min(motion === 'cinematic' ? 22 : 16, 7 + Math.abs(delta) / 10)
      animation = content.animate(
        [
          { translate: '0 0' },
          { translate: '0 ' + distance + 'px', offset: 0.27 },
          { translate: '0 ' + -distance * 0.12 + 'px', offset: 0.68 },
          { translate: '0 0' },
        ],
        { id: 'page-edge', duration: 360, easing: 'ease-in-out' },
      )
      return true
    }

    function wheel(event: WheelEvent) {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY)
      )
        return
      const now = performance.now()
      if (now - lastWheel > 180) rebounded = false
      if (!rebounded && rebound(event.target, event.deltaY)) rebounded = true
      lastWheel = now
    }

    function start(event: TouchEvent) {
      finger = event.touches.length === 1 ? event.touches[0] : undefined
    }

    function move(event: TouchEvent) {
      if (!finger || event.touches.length !== 1) return
      const touch = event.touches[0]
      const delta = finger.clientY - touch.clientY
      if (Math.abs(delta) < 10) return
      if (
        Math.abs(delta) <= Math.abs(finger.clientX - touch.clientX) ||
        rebound(event.target, delta * 3)
      )
        finger = undefined
      else finger = touch
    }

    function end() {
      finger = undefined
    }

    const controller = new AbortController()
    const options = { passive: true, signal: controller.signal }
    window.addEventListener('wheel', wheel, options)
    if (!nativeBounce) {
      window.addEventListener('touchstart', start, options)
      window.addEventListener('touchmove', move, options)
      window.addEventListener('touchend', end, options)
      window.addEventListener('touchcancel', end, options)
    }
    return () => {
      controller.abort()
      animation?.cancel()
    }
  }, [motion])
}
