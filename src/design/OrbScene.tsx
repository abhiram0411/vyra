import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  Curve,
  TubeGeometry,
  Vector3,
  Float32BufferAttribute,
  type Mesh,
} from 'three'

// A single continuous cord, swept through three folds.
class Thread extends Curve<Vector3> {
  constructor() {
    super()
  }
  getPoint(t: number) {
    const a = t * 2 * Math.PI
    return new Vector3(
      1.31 * Math.cos(a) - 2.27 * Math.cos(2 * a),
      1.31 * Math.sin(a) + 2.27 * Math.sin(2 * a),
      1.32 * Math.sin(3 * a + 0.15),
    )
  }
}

function threadGeometry() {
  const path = new Thread()
  const sides = 48
  const rings = 204
  const cord = new TubeGeometry(path, rings, 1, sides, true)
  const { position, normal } = cord.attributes
  const ao = []
  const point = new Vector3()
  const centers = path.getSpacedPoints(rings)
  for (let i = 0; i < position.count; i++) {
    const ring = Math.floor(i / (sides + 1))
    const radius = 0.916 + 0.11 * Math.cos((6 * Math.PI * ring) / rings - 1.1)
    point
      .fromBufferAttribute(normal, i)
      .multiplyScalar(radius)
      .add(centers[ring])
    position.setXYZ(i, point.x, point.y, point.z)
    // Bake soft proximity shadows, keeping the shader independent of lights.
    let distance = Infinity
    for (let j = 0; j < rings; j += 3) {
      const delta = Math.abs(j - ring)
      if (delta > 13 && delta < rings - 13)
        distance = Math.min(distance, point.distanceToSquared(centers[j]))
    }
    ao.push(Math.max(0, Math.min(1, (Math.sqrt(distance) - 1) * 0.58)))
  }
  cord.setAttribute('ambient', new Float32BufferAttribute(ao, 1))
  return cord
}

const vertexShader = `
  attribute float ambient;
  varying vec3 N;
  varying vec3 P;
  varying vec2 coord;
  varying float ao;
  void main() {
    N = normalize(normalMatrix * normal);
    P = (modelMatrix * vec4(position,1.)).xyz;
    coord = uv;
    ao = ambient;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

// Studio softboxes and film highlights represented by analytic lobes.
const fragmentShader = `
  varying vec3 N;
  varying vec3 P;
  varying vec2 coord;
  varying float ao;
  float sheen(float d, float width) {return exp(-d*d/width);}
  void main() {
    vec3 n = normalize(N);
    vec3 r = reflect(vec3(0.,0.,-1.),n);
    float edge = 1.-abs(n.z);
    float wave = sin(P.x*.86+P.y*.58+P.z*.63);
    float band = dot(r,normalize(vec3(.36,1.,.28))) + .21*wave;
    float split = dot(r, normalize(vec3(.9,-.55,-.28))) + .2*cos(P.z+P.y*.81);
    float t = n.x + n.z*.5 + wave*.48;
    vec3 deep = vec3(.04,.03,.21);
    vec3 blue = vec3(.19,.27,1.);
    vec3 lavender = vec3(.67,.49,1.);
    vec3 ice = vec3(.55,.93,1.);
    vec3 pink = vec3(1.,.77,.96);
    vec3 base = mix(blue,lavender,smoothstep(-.45,.95,t+P.y*.24));
    base = mix(base,ice,smoothstep(.35,1.25,-t+.12*P.x));
    base = mix(base,deep, .9*sheen(band+.32,.067));
    base = mix(base, blue,.9*sheen(split+.18,.08));
    base = mix(base,ice,.92*sheen(split+.56,.045));
    base = mix(base,deep,.86*sheen(split-.83,.058));
    base = mix(base,pink,.85*sheen(band-.05,.013));
    base = mix(base,vec3(.81,.86,1.),.97*sheen(band-.51,.096));
    base = mix(base,vec3(.94,.96,1.),.94*sheen(split-.56,.008));
    base += vec3(.27)*sheen(band-.64,.002);
    base += vec3(.34)*sheen(split+.45,.0017);
    base += vec3(.35)*sheen(band+.51,.0007);
    float grain = cos(6.283*coord.y*64.+sin(coord.x*18.85)*5.);
    base += grain*.033*(.85-edge);
    base *= mix(.24,1.,ao) * (.93+.07*P.z);
    base = mix(base,vec3(.23,.15,.67),.72*sheen(edge-.76,.006));
    base = mix(base,vec3(.91,.97,1.),smoothstep(.79,.98,edge));
    gl_FragColor = vec4(base,1.);
  }
`

type OrbProps = {
  target: { x: number; y: number }
  onReady: () => void
  onLost: () => void
}

function ThreadMesh({ target, onReady, onLost }: OrbProps) {
  const [geometry] = useState(threadGeometry)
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
    camera.zoom = size.width / 9.65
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
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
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
      <ThreadMesh {...props} />
    </Canvas>
  )
}
