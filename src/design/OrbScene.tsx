import { useEffect, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Vector2, ShaderMaterial, BufferGeometry, Float32BufferAttribute } from 'three'
import { particles, vertexShader, fragmentShader } from './particles'

export type Gesture = {
  x: number
  y: number
  hover: boolean
  pulse: number
  redraw?: () => void
  land?: number[]
  aimed?: boolean
}
type Props = {
  gesture: RefObject<Gesture>
  onReady: () => void
  onLost: () => void
}

function Globe({ gesture, onReady, onLost }: Props) {
  const [{ geometry, landPoints }] = useState(() => {
    const { xyz, rgb, diameter, landPoints } = particles()
    const geometry = new BufferGeometry()
      .setAttribute('position', new Float32BufferAttribute(xyz, 3))
      .setAttribute('pigment', new Float32BufferAttribute(rgb, 3))
      .setAttribute('diameter', new Float32BufferAttribute(diameter, 1))
    return { geometry, landPoints }
  })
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
          pixels: { value: 1 },
        },
      }),
  )
  const uniforms = material.uniforms
  const { gl, camera, size, invalidate } = useThree()
  useEffect(() => {
    const el = gl.domElement
    const input = gesture.current
    input.land = landPoints
    input.redraw = invalidate
    el.addEventListener('webglcontextlost', onLost)
    return () => {
      input.land = undefined
      input.redraw = undefined
      el.removeEventListener('webglcontextlost', onLost)
      geometry.dispose()
      material.dispose()
    }
  }, [gl, gesture, invalidate, geometry, material, onLost, landPoints])
  useEffect(() => {
    camera.zoom = size.width / 2
    camera.updateProjectionMatrix()
    uniforms.pixels.value = camera.zoom * gl.getPixelRatio()
    invalidate()
  }, [camera, gl, size, uniforms, invalidate])
  const first = useRef(true)
  useFrame((_, delta) => {
    if (first.current) {
      first.current = false
      onReady()
    }
    const input = gesture.current
    const dt = Math.min(delta, 0.06)
    const force = uniforms.strength
    // A tap can finish before WebGL loads. Measure the ripple in rendered time
    // and stop requesting frames once the pointer is stationary.
    input.pulse = Math.max(0, input.pulse - dt)
    const active = input.hover || input.pulse > 0.48
    uniforms.pointer.value.set(input.x, input.y)
    uniforms.time.value += dt
    force.value += (Number(active) - force.value) * (1 - Math.exp(-dt * 16))
    if (input.pulse || Math.abs(Number(active) - force.value) > 0.002) invalidate()
    else force.value = Number(active)
  })
  return <points geometry={geometry} material={material} />
}

export default function OrbScene(props: Props) {
  return (
    <Canvas
      orthographic
      resize={{ offsetSize: true, scroll: false }}
      camera={{ position: [0, 0, 5] }}
      frameloop="demand"
      dpr={[1.5, 2]}
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
    >
      <Globe {...props} />
    </Canvas>
  )
}
