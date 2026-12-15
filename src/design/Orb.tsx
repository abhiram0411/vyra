import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Rotate3D } from 'lucide-react'

const OrbScene = lazy(() => import('./OrbScene'))
const rest = { x: 0.22, y: -0.08 }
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
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  if ((device.deviceMemory ?? 8) < 4 || device.hardwareConcurrency <= 2 || device.connection?.saveData)
    return false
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
  const [lost, setLost] = useState(false)
  const [requested, requestScene] = useState(false)
  function interact() {
    if (requested || reduced || lost) return
    if ('IntersectionObserver' in window && supportsScene()) requestScene(true)
    else setLost(true)
  }
  const [active, setActive] = useState(false)
  const [ready, setReady] = useState(false)
  const [target, setTarget] = useState(rest)
  const onReady = useCallback(() => setReady(true), [])
  const onLost = useCallback(() => setLost(true), [])
  useEffect(() => {
    if (!requested || reduced || lost || !ref.current) return
    let visible = false
    const check = () => {
      if (visible && !document.hidden) setActive(true)
      else {
        setReady(false)
        setActive(false)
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
  }, [reduced, lost, requested])
  const enabled = !reduced && !lost && active
  return (
    <div className="orb-stage" ref={ref}>
      <div className="orbit" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div
        className="orb-art"
        data-ready={enabled && ready}
        aria-hidden="true"
        onPointerMove={(e) => {
          if (reduced || lost || e.pointerType !== 'mouse') return
          interact()
          const rect = e.currentTarget.getBoundingClientRect()
          setTarget({
            x: rest.x + (e.clientY - rect.top) / rect.height - 0.5,
            y: rest.y + (e.clientX - rect.left) / rect.width - 0.5,
          })
        }}
        onPointerDown={() => {
          if (lost || reduced) return
          interact()
          setTarget((t) => (t.y > 0 ? { x: 0.57, y: -0.7 } : { x: -0.28, y: 0.7 }))
        }}
        onPointerLeave={() => enabled && setTarget(rest)}
      >
        <img
          width="1100"
          height="1100"
          fetchPriority="high"
          src="/design/living-orb.webp"
          srcSet="/design/living-orb-640.webp 640w, /design/living-orb.webp 1100w"
          sizes="(max-width: 600px) min(80vw, 389px), 1100px"
          alt=""
        />
        {enabled && (
          <SafeCanvas lost={onLost}>
            <Suspense fallback={null}>
              <OrbScene target={target} onReady={onReady} onLost={onLost} />
            </Suspense>
          </SafeCanvas>
        )}
      </div>
      <div className="orbit orbit-front" aria-hidden="true">
        <i />
      </div>
      {!lost && !reduced && (
        <button
          type="button"
          className="orb-key"
          onFocus={() => {
            interact()
            setTarget({ x: 0.11, y: 0.4 })
          }}
          onBlur={() => setTarget(rest)}
          onClick={() => {
            interact()
            setTarget((t) => (t.y > 0 ? { x: -0.34, y: -1.02 } : { x: 0.38, y: 1.02 }))
          }}
        >
          <Rotate3D size={18} aria-hidden="true" /> Rotate sculpture
        </button>
      )}
    </div>
  )
}
