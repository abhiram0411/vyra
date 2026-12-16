import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { BufferGeometry, Float32BufferAttribute, type Mesh } from 'three'

const SCALE = 9.65

// Swept rounded sections form the curled lip of each leaf. The blades share
// one indexed geometry so the whole kinetic sculpture draws in a single call.
function fanGeometry() {
  const position: number[] = []
  const finish: number[] = []
  const indices: number[] = []
  const count = 13
  const surface = [
    [-1, 0],
    [-0.99, 0.75],
    [-0.96, 1],
    [-0.83, 1],
    [-0.62, 1],
    [-0.38, 1],
    [0, 1],
    [0.38, 1],
    [0.62, 1],
    [0.83, 1],
    [0.96, 1],
    [0.99, 0.75],
    [1, 0],
  ]
  const span = [
    ...surface,
    ...surface
      .slice(1, -1)
      .reverse()
      .map(([u, v]) => [u, -v]),
  ]
  const width = span.length
  for (let j = 0; j < count; j++) {
    const a = j * 0.42 - 1.24
    const mat = j === 2 ? 2 : j === 7 || j === 8 ? 1 : 0
    const rise = 0.43 * Math.cos(a + 1.4)
    const length = 3.05 + 0.56 * Math.cos(2 * a + 0.22) + 0.19 * Math.sin(a)
    for (let i = -2; i <= 26; i++) {
      const t = Math.max(0, Math.min(1, i / 24))
      const cap = Math.max(0, Math.abs(i - 12) - 12)
      const angle = a + t * 0.85 + 0.16 * Math.sin(Math.PI * t)
      const r = 0.94 + length * t + (t === 0 ? -1 : 1) * (cap === 1 ? 0.043 : cap === 2 ? 0.062 : 0)
      const half = 0.22 + 0.29 * r + 0.17 * Math.sin(Math.PI * t)
      const pitch = 0.47 + 0.39 * t + 0.22 * Math.sin(Math.PI * t + a)
      const base = position.length / 3
      for (let k = 0; k < width; k++) {
        const [side, face] = span[k]
        const u = side * half
        const v = face * (cap === 2 ? 0 : cap === 1 ? 0.045 : 0.062) + 0.14 * side * side
        const radius = r + (0.15 - 0.55 * t) * Math.pow(side, 8)
        const across = Math.cos(pitch) * u - Math.sin(pitch) * v
        const z =
          rise + Math.sin(pitch) * u + Math.cos(pitch) * v + 0.44 * Math.sin(4 * t - 1.3 + a) + t * 0.25
        position.push(
          radius * Math.cos(angle) - across * Math.sin(angle),
          radius * Math.sin(angle) + across * Math.cos(angle),
          z,
        )
        finish.push(t, side, mat)
        if (i < 26) {
          const x = base + k,
            y = base + ((k + 1) % width)
          indices.push(x, x + width, y, y, x + width, y + width)
        }
      }
    }
  }
  const shape = new BufferGeometry()
  shape.setAttribute('position', new Float32BufferAttribute(position, 3))
  shape.setAttribute('finish', new Float32BufferAttribute(finish, 3))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  return shape
}

const vertexShader = `
  attribute vec3 finish;
  varying vec3 N;
  varying vec3 P;
  varying vec3 ink;
  void main() {
    N=normalize(normalMatrix*normal);
    P=(modelMatrix*vec4(position,1.)).xyz;
    ink=finish;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`

const fragmentShader = `
  varying vec3 N;
  varying vec3 P;
  varying vec3 ink;
  float sheen(float x,float width){return exp(-x*x/width);}
  void main() {
    vec3 n=normalize(N);
    vec3 r=reflect(vec3(0.,0.,-1.),n);
    float facing=clamp(n.z,0.,1.);
    float band=dot(r,normalize(vec3(.36,.94,.28)))+.1*sin(P.x+.42*P.y);
    float side=dot(r,normalize(vec3(.94,-.31,-.4)))+.085*P.x;
    float f=.55+.36*n.y+.15*n.x;
    vec3 dark=vec3(.009,.035,.25);
    vec3 mid=vec3(.014,.16,.89);
    vec3 bright=vec3(.22,.63,1.);
    if (ink.z>.5) {
      dark=vec3(.14,.21,.34);
      mid=vec3(.66,.8,.94);
      bright=vec3(.99,.995,1.);
    }
    if (ink.z>1.5) {
      dark=vec3(.55,.09,.005);
      mid=vec3(1.,.34,.015);
      bright=vec3(1.,.72,.21);
    }
    vec3 pigment=mix(dark,mid,smoothstep(.01,.7,f));
    pigment=mix(pigment,bright,.67*sheen(band-.38,.22));
    pigment=mix(pigment,dark,.72*sheen(side-.18,.053));
    pigment=mix(pigment,mid,.54*sheen(side+.45,.04));
    pigment=mix(pigment,bright,.89*sheen(band+.56,.016));
    vec3 light=vec3(.89,.96,1.);
    pigment=mix(pigment,light,.87*sheen(side-.63,.003));
    pigment=mix(pigment,light,.83*sheen(band-.79,.0015));
    pigment*=.42+.58*smoothstep(-1.,.28,ink.y);
    pigment*=.76+.24*ink.x;
    pigment=mix(pigment,light,.72*pow(1.-facing,4.));
    gl_FragColor=vec4(pigment,1.);
  }
`

type OrbProps = {
  target: { x: number; y: number }
  onReady: () => void
  onLost: () => void
}

function FanMesh({ target, onReady, onLost }: OrbProps) {
  const [geometry] = useState(fanGeometry)
  const mesh = useRef<Mesh>(null)
  const settleAt = useRef(0)
  const { invalidate, gl, size, camera } = useThree()
  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', onLost)
    const id = requestAnimationFrame(onReady)
    return () => {
      canvas.removeEventListener('webglcontextlost', onLost)
      cancelAnimationFrame(id)
      geometry.dispose()
    }
  }, [gl, geometry, onLost, onReady])
  useEffect(() => {
    settleAt.current = performance.now() + 620
    camera.zoom = size.width / SCALE
    camera.updateProjectionMatrix()
    invalidate()
  }, [target, invalidate, size, camera])
  useFrame((_, dt) => {
    if (!mesh.current) return
    const angles = mesh.current.rotation
    const dx = target.x - angles.x
    const dy = target.y - angles.y
    // End on wall time even when software rendering misses many frames.
    const settled = performance.now() >= settleAt.current
    const f = settled ? 1 : 1 - Math.exp(-Math.min(dt, 0.08) * 11)
    angles.x += f * dx
    angles.y += f * dy
    if (!settled && Math.abs(dx) + Math.abs(dy) > 0.001) invalidate()
  })
  return (
    <mesh ref={mesh} geometry={geometry} rotation={[0.22, -0.08, -0.16]}>
      <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} />
    </mesh>
  )
}

export default function OrbScene(props: OrbProps) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 12], zoom: 1 }}
      frameloop="demand"
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
    >
      <FanMesh {...props} />
    </Canvas>
  )
}
