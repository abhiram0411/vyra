import { useEffect, useRef, useState } from 'react'
import {
  DoubleSide,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
  OrthographicCamera,
  HemisphereLight,
  DirectionalLight,
  Group,
} from 'three'

// Two curved surfaces share the cutout's alpha mask. The back uses a mirrored
// copy, since a single photograph does not capture the reverse of a garment.
export default function GarmentView({
  src,
  name,
  reduced,
}: {
  src: string
  name: string
  reduced: boolean
}) {
  const host = useRef<HTMLCanvasElement>(null)
  const [failed, fail] = useState(false)
  const [ready, show] = useState(false)
  const motion = useRef({ angle: 0, spin: 0, swing: 0, speed: 0, x: 0, y: 0, drag: false })
  const wake = useRef(() => {})
  useEffect(() => {
    const canvas = host.current!
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      })
    } catch {
      queueMicrotask(() => fail(true))
      return
    }
    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10)
    camera.position.z = 4
    const hanger = new Group()
    scene.add(hanger, new HemisphereLight(0xffffff, 0xe3dcff, 2))
    const light = new DirectionalLight(0xfff5ef, 1.6)
    light.position.set(1, 1, 4)
    scene.add(light)
    let live = true,
      frame = 0,
      last = 0
    const p = motion.current
    function draw(now: number) {
      frame = 0
      const dt = Math.min(0.033, (now - last) / 1000)
      last = now
      if (!p.drag && !reduced) {
        // A damped pendulum pinned at the shoulder, plus angular inertia.
        p.speed += (-29 * Math.sin(p.swing) - 5 * p.speed) * dt
        p.swing += p.speed * dt
        p.spin *= Math.exp(-4 * dt)
        p.angle += p.spin * dt
      }
      hanger.rotation.set(0, p.angle, p.swing, 'ZYX')
      renderer.render(scene, camera)
      if (!reduced && !p.drag && Math.abs(p.speed) + Math.abs(p.spin) + Math.abs(p.swing) > 0.002)
        wake.current()
    }
    wake.current = () => {
      if (live && !frame) frame = requestAnimationFrame(draw)
    }
    const resize = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = canvas
      if (!w || !h) return
      const aspect = w / h
      camera.right = Math.max(1, aspect)
      camera.left = -camera.right
      camera.top = Math.max(1, 1 / aspect)
      camera.bottom = -camera.top
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(w, h, false)
      wake.current()
    })
    resize.observe(canvas)
    function lost() {
      fail(true)
    }
    canvas.addEventListener('webglcontextlost', lost)
    const geometries: PlaneGeometry[] = []
    const fabric = new MeshStandardMaterial({ side: DoubleSide, alphaTest: 0.35, roughness: 0.92 })
    const texture = new TextureLoader().load(
      src,
      (map) => {
        if (!live) return
        map.colorSpace = SRGBColorSpace
        fabric.map = map
        fabric.needsUpdate = true
        const ratio = map.image.width / map.image.height
        const width = 1.57 * Math.min(1, ratio),
          height = 1.57 / Math.max(1, ratio)
        hanger.position.y = height / 2
        for (const side of [1, -1]) {
          const geo = new PlaneGeometry(width, height, 64, 64)
          geometries.push(geo)
          const vertices = geo.attributes.position
          for (let i = 0; i < vertices.count; i++) {
            const u = (vertices.getX(i) * 2) / width,
              v = 0.5 - vertices.getY(i) / height
            const drape = 0.085 * Math.sqrt(Math.max(0, 1 - u * u)) + 0.015
            const fold = 0.022 * Math.sin(u * 13 + v * 1.5) * v
            vertices.setZ(i, side * drape + fold)
          }
          geo.computeVertexNormals()
          const mesh = new Mesh(geo, fabric)
          mesh.position.y = -height / 2
          hanger.add(mesh)
        }
        if (!reduced) p.swing = 0.09
        show(true)
        wake.current()
      },
      undefined,
      () => {
        if (live) fail(true)
      },
    )
    return () => {
      live = false
      resize.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      cancelAnimationFrame(frame)
      texture.dispose()
      fabric.dispose()
      for (const g of geometries) g.dispose()
      renderer.dispose()
    }
  }, [src, reduced])
  function turn(angle: number) {
    const p = motion.current
    p.angle = angle === 0 ? 0 : p.angle + angle
    p.spin = p.speed = p.swing = 0
    wake.current()
  }
  return (
    <div className="garment-view stack">
      {failed && (
        <>
          <img src={src} alt={name} />
          <small>3D is unavailable on this device.</small>
        </>
      )}
      <canvas
        hidden={failed}
        ref={host}
        role="img"
        aria-label={'3D preview of ' + name}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          Object.assign(motion.current, { x: e.clientX, y: e.clientY, drag: true, spin: 0, speed: 0 })
        }}
        onPointerMove={(e) => {
          const p = motion.current
          if (!p.drag || !e.currentTarget.hasPointerCapture(e.pointerId)) return
          const dx = e.clientX - p.x,
            dy = e.clientY - p.y
          p.angle += dx * 0.015
          p.spin = Math.max(-4, Math.min(4, dx * 0.4))
          if (!reduced) p.swing = Math.max(-0.38, Math.min(0.38, p.swing + dy * 0.006 + dx * 0.002))
          p.x = e.clientX
          p.y = e.clientY
          wake.current()
        }}
        onLostPointerCapture={() => {
          motion.current.drag = false
          wake.current()
        }}
      />
      {!failed && (
        <>
          <small>
            {ready ? 'Drag to spin and swing. The reverse mirrors your photo.' : 'Preparing preview…'}
          </small>
          <div className="row">
            <button onClick={() => turn(-0.45)}>Turn left</button>
            <button onClick={() => turn(0)}>Reset view</button>
            <button onClick={() => turn(0.45)}>Turn right</button>
          </div>
        </>
      )}
    </div>
  )
}
