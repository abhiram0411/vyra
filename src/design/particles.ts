import { coastlines } from './land'

const rad = Math.PI / 180
const pitch = 16 * rad
const tilt = -12 * rad

// Keep near-constant spacing by shortening each ring toward the poles.
// Project the front hemisphere once. The cursor deforms only its local patch.
export function particles() {
  const xyz: number[] = []
  const rgb: number[] = []
  const diameter: number[] = []
  const { sin, cos } = Math
  const spacing = Math.PI / coastlines.length
  coastlines.forEach((edges, row) => {
    const latitude = (row + 0.5) * spacing - Math.PI / 2
    const radius = cos(latitude)
    const count = Math.round(2 * coastlines.length * radius)
    let crossing = 0
    for (let i = 0; i < count; i++) {
      const longitude = ((i + 0.5 * (row % 2)) / count) * 360 - 180
      while (crossing < edges.length && edges[crossing] < longitude * 10) crossing++
      const land = crossing % 2 === 1
      const angle = (longitude - 49) * rad
      const east = radius * sin(angle)
      const depth = radius * cos(angle)
      const north = sin(latitude) * cos(pitch) - depth * sin(pitch)
      const z = depth * cos(pitch) + sin(latitude) * sin(pitch)
      if (z < 0) continue
      const x = east * cos(tilt) - north * sin(tilt)
      const y = east * sin(tilt) + north * cos(tilt)
      xyz.push(x, y, z)
      diameter.push(spacing * (land ? 0.79 : 0.41) * (0.53 + 0.47 * Math.sqrt(z)))

      const warmth = Math.max(0, Math.min(1, 0.48 + 0.41 * x + 0.45 * y))
      const light = Math.max(0, 0.52 * x + 0.63 * y + 0.57 * z) ** 5
      if (land) rgb.push(1, 0.18 + 0.54 * warmth + 0.23 * light, 0.55 - 0.34 * warmth + 0.48 * light)
      else rgb.push(0.52 + 0.45 * warmth, 0.1 + 0.22 * warmth, 0.49 - 0.2 * warmth)
    }
  })
  return { xyz, rgb, diameter }
}

export const vertexShader = `
  attribute float diameter;
  attribute vec3 pigment;
  uniform vec2 pointer;
  uniform float time, strength, pixels;
  varying vec3 tint;
  void main() {
    vec3 p = position;
    vec2 delta = p.xy - pointer;
    float dist = length(delta);
    float force = strength * (1.0 - smoothstep(0., .246, dist));
    float wave = sin(47. * dist - 4. * time);
    vec2 tangent = vec2(-delta.y, delta.x);
    p.xy += force * (.085 * delta / (dist + .025) + .37 * wave * tangent);
    p.z += force * (.16 + wave * .05);
    tint = mix(pigment, vec3(1., .94, .78), force * .72);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
    gl_PointSize = max(1., diameter * pixels * (1. + force * .7));
  }
`

export const fragmentShader = `
  varying vec3 tint;
  void main() {
    float radius = length(gl_PointCoord - .5);
    if (radius > .5) discard;
    gl_FragColor = vec4(tint, 1. - smoothstep(.4, .5, radius));
  }
`
