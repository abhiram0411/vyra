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
import { ArrowDown, Pause, Play, Rotate3D } from 'lucide-react'
import { Daymark } from './Primitives'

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

// A few independent drifting specks keep the poster alive before WebGL loads.
const dust = Array.from({ length: 3 }, (_, layer) => (
  <g key={layer} fill={['#eb1869', '#fa7e19', '#ac2496'][layer]}>
    {Array.from({ length: 58 }, (_, i) => {
      const a = i * 2.4 + layer * 1.2
      const r = 150 + ((i * 71 + layer * 9) % 146)
      return (
        <circle key={i} cx={320 + r * Math.cos(a)} cy={320 + r * Math.sin(a)} r={1 + (i % 4) * 0.5} />
      )
    })}
  </g>
))

export function Orb({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const gesture = useRef({ heldAt: 0, x: 0, y: 0, until: 0, turn: 0, travel: 0 })
  const [lost, setLost] = useState(false)
  const [showMark, setShowMark] = useState(false)
  const [paused, setPaused] = useState(false)
  const [requested, requestScene] = useState(false)
  const [active, setActive] = useState(false)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => {
    const now = performance.now()
    if (gesture.current.until && gesture.current.until > now - 3000) {
      gesture.current.until = now + 800
    }
    setReady(true)
  }, [])
  const onLost = useCallback(() => setLost(true), [])
  const interact = useCallback(() => {
    if (requested || reduced || lost) return
    if (supportsScene()) requestScene(true)
    else setLost(true)
  }, [requested, reduced, lost])
  useEffect(() => {
    if (reduced || paused || lost || requested) return
    window.addEventListener('pointermove', interact, { once: true, passive: true })
    return () => window.removeEventListener('pointermove', interact)
  }, [interact, reduced, paused, lost, requested])
  useEffect(() => {
    if (reduced || !ref.current) return
    if (!('IntersectionObserver' in window)) return
    let visible = true
    const check = () => {
      const show = visible && !document.hidden
      setActive(show)
      if (!show) {
        gesture.current.heldAt = 0
        setReady(false)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      check()
    })
    observer.observe(ref.current)
    document.addEventListener('visibilitychange', check)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', check)
    }
  }, [reduced])
  useEffect(() => {
    const stage = ref.current
    if (!stage || reduced || paused || !active || document.documentElement.dataset.motion === 'subtle')
      return
    let cancelled = false
    let reset: (() => void) | undefined
    const start = () => {
      import('gsap')
        .then(({ gsap }) => {
          if (cancelled) return
          const tl = gsap
            .timeline({ paused: true, defaults: { ease: 'none' } })
            .to(stage.querySelector('h1 span:first-child'), { xPercent: -28, rotationY: 32 }, 0)
            .to(
              stage.querySelector('h1 span:nth-child(2)'),
              { yPercent: -35, rotationX: -38, opacity: 0 },
              0,
            )
            .to(stage.querySelector('h1 span:last-child'), { xPercent: 28, rotationY: -32 }, 0)
            .to(stage.querySelector('.orb-art'), { scale: 1.16, yPercent: -9 }, 0)
          const scroll = () => {
            const t = Math.max(0, Math.min(1, scrollY / stage.offsetHeight))
            gesture.current.travel = t
            tl.progress(t)
          }
          scroll()
          window.addEventListener('scroll', scroll, { passive: true })
          window.addEventListener('resize', scroll)
          reset = () => {
            tl.revert()
            gesture.current.travel = 0
            window.removeEventListener('scroll', scroll)
            window.removeEventListener('resize', scroll)
          }
        })
        .catch(() => {
          /* Native scrolling works if the optional timeline is offline. */
        })
    }
    if (scrollY > 0) start()
    else window.addEventListener('scroll', start, { passive: true, once: true })
    return () => {
      window.removeEventListener('scroll', start)
      cancelled = true
      reset?.()
    }
  }, [active, reduced, paused])
  const enabled = active && requested && !reduced && !lost
  function point(e: PointerEvent<HTMLDivElement>) {
    if (reduced || paused || !e.isPrimary) return
    interact()
    const rect = e.currentTarget.getBoundingClientRect()
    const g = gesture.current
    g.x = (e.clientX - rect.left) / rect.width - 0.5
    g.y = 0.5 - (e.clientY - rect.top) / rect.height
    g.until = performance.now() + 950
    if (e.type === 'pointerdown' && e.button === 0) {
      e.currentTarget.setPointerCapture(e.pointerId)
      g.heldAt = performance.now()
    }
    if (e.type === 'pointerdown' && !ready) {
      const burst = e.currentTarget.querySelector('.burst')!
      burst.setAttribute('transform', 'translate(' + (g.x + 0.5) * 640 + ' ' + (0.5 - g.y) * 640 + ')')
      burst.firstElementChild?.animate(
        [
          { scale: 0.18, opacity: 1 },
          { scale: 1.5, opacity: 0 },
        ],
        { duration: 620, easing: 'ease-out' },
      )
    }
  }
  // Track the letter underneath the pointer, even through the canvas.
  // Keep it on the DOM so a moving pointer never renders the whole scene.
  function follow(e: PointerEvent<HTMLDivElement>) {
    if (paused || reduced || e.pointerType !== 'mouse') return
    const word = heading.current
    if (!word) return
    const r = word.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    const letter = x >= 0 && x < 1 && y >= 0 && y <= 1 ? Math.floor(x * 5) : -1
    if (word.dataset.letter !== String(letter)) word.dataset.letter = String(letter)
  }
  return (
    <div
      className="orb-stage"
      ref={ref}
      data-paused={paused || !active}
      data-motion-paused={paused}
      onPointerMove={follow}
      data-mark={enabled && ready && showMark}
      onPointerLeave={() => {
        if (heading.current) delete heading.current.dataset.letter
      }}
    >
      <h1 ref={heading} aria-label="Daylo">
        <span aria-hidden="true">
          <b>D</b>
          <b>A</b>
        </span>
        <span aria-hidden="true">
          <b>Y</b>
        </span>
        <span aria-hidden="true">
          <b>L</b>
          <b>O</b>
        </span>
      </h1>
      <div
        className="orb-art"
        aria-hidden="true"
        data-ready={enabled && ready}
        onPointerMove={point}
        onPointerDown={point}
        onLostPointerCapture={() => {
          gesture.current.heldAt = 0
        }}
      >
        <img
          width="1100"
          height="1100"
          fetchPriority="high"
          src="/design/living-orb.webp"
          srcSet="/design/living-orb-640.webp 640w, /design/living-orb.webp 1100w"
          sizes="(max-width: 900px) min(99vw, 60svh), min(79.2svh, 888px)"
          alt=""
        />
        {!reduced && (
          <svg viewBox="0 0 640 640">
            {dust}
            <g className="burst">
              <g opacity="0">
                {Array.from({ length: 36 }, (_, i) => (
                  <circle
                    key={i}
                    cx={Math.cos(i * 2.4) * (20 + i * 2)}
                    cy={Math.sin(i * 2.4) * (20 + i * 2)}
                    r={2 + (i % 4)}
                    fill={i % 2 ? '#ff963e' : '#ff1865'}
                  />
                ))}
              </g>
            </g>
          </svg>
        )}
        {enabled && (
          <SafeCanvas lost={onLost}>
            <Suspense fallback={null}>
              <OrbScene
                gesture={gesture}
                paused={paused}
                showMark={showMark}
                onReady={onReady}
                onLost={onLost}
              />
            </Suspense>
          </SafeCanvas>
        )}
      </div>
      <a className="demo-link" href="#connections">
        <ArrowDown size={18} />
        Try a capture
      </a>
      {!reduced && (
        <div className="art-controls">
          <span>
            {paused ? 'Motion paused' : lost ? 'Tap the dots' : showMark ? 'Sunrise' : 'Hold the dots'}
          </span>
          {!lost && (
            <button
              className="icon-btn"
              aria-label="Form the Daylo mark"
              title={showMark ? 'Return to knot' : 'Form the Daylo mark'}
              aria-pressed={showMark}
              onClick={() => {
                interact()
                setPaused(false)
                setShowMark(!showMark)
              }}
            >
              <Daymark size={22} single />
            </button>
          )}
          {!lost && (
            <button
              className="icon-btn"
              aria-label="Rotate sculpture"
              title="Rotate sculpture"
              onFocus={() => {
                if (!paused) interact()
              }}
              onClick={() => {
                setPaused(false)
                interact()
                gesture.current.turn += 2 * Math.PI
              }}
            >
              <Rotate3D size={19} />
            </button>
          )}
          <button
            className="icon-btn"
            aria-label={paused ? 'Resume motion' : 'Pause motion'}
            title={paused ? 'Resume motion' : 'Pause motion'}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>
        </div>
      )}
    </div>
  )
}
