import { useEffect, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Vector2, ShaderMaterial, type Points } from 'three'
import { particles, span, vertexShader, fragmentShader } from './particles'

type Gesture = { heldAt: number; x: number; y: number; until: number; turn: number; travel: number }
type Props = {
  gesture: RefObject<Gesture>
  paused: boolean
  showMark: boolean
  onReady: () => void
  onLost: () => void
}

function Cloud({ gesture, paused, showMark, onReady, onLost }: Props) {
  const [geometry] = useState(particles)
  const [material] = useState(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        uniforms: {
          pointer: { value: new Vector2() },
          time: { value: 0 },
          strength: { value: 0 },
          gather: { value: 0 },
          pixels: { value: 1 },
          travel: { value: 0 },
        },
      }),
  )
  const uniforms = material.uniforms
  const cloud = useRef<Points>(null)
  const { gl, camera, size, invalidate } = useThree()
  useEffect(() => {
    const el = gl.domElement
    el.addEventListener('webglcontextlost', onLost)
    return () => {
      el.removeEventListener('webglcontextlost', onLost)
      geometry.dispose()
      material.dispose()
    }
  }, [gl, geometry, material, onLost])
  useEffect(() => {
    camera.zoom = size.width / span
    camera.updateProjectionMatrix()
    uniforms.pixels.value = camera.zoom * gl.getPixelRatio()
    invalidate()
  }, [camera, gl, size, uniforms, invalidate])
  useEffect(() => {
    if (paused) return
    // Demand rendering caps ambient motion independently of the display's refresh rate.
    const id = window.setInterval(
      invalidate,
      document.documentElement.dataset.motion === 'subtle' ? 66 : 33,
    )
    return () => clearInterval(id)
  }, [invalidate, paused])
  const first = useRef(true)
  useFrame((_, delta) => {
    if (!cloud.current) return
    if (first.current) {
      first.current = false
      onReady()
    }
    if (paused) return
    const g = gesture.current
    const dt = Math.min(delta, 0.06)
    const t = (uniforms.time.value += dt)
    const now = performance.now()
    const active = now < g.until
    const holding = g.heldAt > 0 && now - g.heldAt > 230
    const gather = uniforms.gather
    gather.value += (Number(showMark || holding) - gather.value) * (1 - Math.exp(-dt * 5))
    const drift = 1 - gather.value
    const mix = 1 - Math.exp(-dt * 10)
    const pointer = uniforms.pointer.value
    if (uniforms.strength.value < 0.04) pointer.set(g.x * span, g.y * span)
    pointer.x += (g.x * span - pointer.x) * mix
    pointer.y += (g.y * span - pointer.y) * mix
    uniforms.strength.value += (Number(active) - uniforms.strength.value) * mix
    uniforms.travel.value += (g.travel - uniforms.travel.value) * mix
    const angles = cloud.current.rotation
    angles.x += ((0.17 * Math.sin(t * 0.47) - g.y * 0.46 * Number(active)) * drift - angles.x) * mix
    angles.y +=
      ((0.23 * Math.sin(t * 0.36) + g.x * 0.6 * Number(active)) * drift + g.turn - angles.y) * mix * 0.49
    angles.z = (0.17 * Math.sin(t * 0.31) + g.travel * 0.65) * drift
  })
  return <points ref={cloud} geometry={geometry} material={material} />
}

export default function OrbScene(props: Props) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 12] }}
      frameloop="demand"
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
    >
      <Cloud {...props} />
    </Canvas>
  )
}
