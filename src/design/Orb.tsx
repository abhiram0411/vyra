import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
} from 'react'
import { ArrowDown } from 'lucide-react'
import type { Gesture } from './OrbScene'

const OrbScene = lazy(() => import('./OrbScene'))

class SafeCanvas extends Component<{ children: ReactNode; lost: () => void }> {
  static getDerivedStateFromError() {
    return { failed: true }
  }
  state = { failed: false }
  componentDidCatch() {
    this.props.lost()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function supportsScene() {
  const device = navigator as Navigator & {
    connection?: { saveData?: boolean }
  }
  if (device.connection?.saveData || !('IntersectionObserver' in window)) return false
  try {
    const context = document
      .createElement('canvas')
      .getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!context
  } catch {
    return false
  }
}

export function Orb({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const gesture = useRef<Gesture>({ x: 0, y: 0, hover: false, pulse: 0 })
  const [lost, setLost] = useState(false)
  const [requested, requestScene] = useState(false)
  const [active, setActive] = useState(false)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const onLost = useCallback(() => setLost(true), [])
  useEffect(() => {
    const stage = ref.current
    if (reduced || !stage || !('IntersectionObserver' in window)) return
    let visible = true
    const check = () => {
      const show = visible && !document.hidden
      setActive(show)
      if (!show) {
        gesture.current.hover = false
        gesture.current.pulse = 0
        setReady(false)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      check()
    })
    observer.observe(stage)
    document.addEventListener('visibilitychange', check)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', check)
    }
  }, [reduced])
  useEffect(() => {
    const stage = ref.current
    if (!stage || reduced || !active || document.documentElement.dataset.motion === 'subtle') return
    let frame = 0
    const update = () => {
      frame = 0
      stage.style.setProperty('--travel', String(Math.max(0, Math.min(1, scrollY / stage.offsetHeight))))
    }
    const scroll = () => {
      release()
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', scroll)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
      cancelAnimationFrame(frame)
      stage.style.removeProperty('--travel')
    }
  }, [active, reduced])

  const enabled = active && requested && !reduced && !lost
  function point(e: PointerEvent<HTMLDivElement>) {
    if (reduced || lost || !e.isPrimary) return
    if (!requested) {
      if (supportsScene()) requestScene(true)
      else setLost(true)
    }
    const rect = e.currentTarget.getBoundingClientRect()
    const g = gesture.current
    g.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    g.y = 1 - ((e.clientY - rect.top) / rect.height) * 2
    g.hover = e.pointerType === 'mouse'
    g.pulse = 0.85
    g.redraw?.()
  }
  function release() {
    if (!gesture.current.hover && !gesture.current.pulse) return
    gesture.current.hover = false
    gesture.current.pulse = 0
    gesture.current.redraw?.()
  }
  return (
    <div className="orb-stage" ref={ref}>
      <h1 aria-label="YourVerse">
        <span aria-hidden="true">Your</span>
        <span aria-hidden="true">Verse</span>
      </h1>
      <div
        className="orb-art"
        aria-hidden="true"
        data-ready={enabled && ready}
        onPointerMove={point}
        onPointerDown={point}
        onPointerCancel={release}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') release()
        }}
      >
        <img
          width="1100"
          height="1100"
          fetchPriority="high"
          src="/design/living-orb.webp"
          srcSet="/design/living-orb-640.webp 640w, /design/living-orb.webp 1100w"
          sizes="(max-width: 900px) min(99vw, 60svh), min(72svh, 830px)"
          alt=""
        />
        {enabled && (
          <SafeCanvas lost={onLost}>
            <Suspense fallback={null}>
              <OrbScene gesture={gesture} onReady={onReady} onLost={onLost} />
            </Suspense>
          </SafeCanvas>
        )}
      </div>
      <a className="demo-link" href="#connections">
        <ArrowDown size={18} />
        Try a capture
      </a>
    </div>
  )
}
