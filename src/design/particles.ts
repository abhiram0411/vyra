import { coastlines } from './land'

const radians = Math.PI / 180
const pitch = 16 * radians
const tilt = -12 * radians
const { sin, cos, sqrt } = Math

// A fixed seed keeps the poster and the live point cloud registered.
export function particles() {
  let seed = 2426
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const xyz: number[] = []
  const rgb: number[] = []
  const diameter: number[] = []
  const landPoints: number[] = []
  const rows = coastlines.length * 6
  for (let row = 0; row < rows; row++) {
    const count = Math.round(2 * rows * sin(((row + 0.5) * Math.PI) / rows))
    for (let i = 0; i < count; i++) {
      const t = (row + random()) / rows
      const latitude = (t - 0.5) * Math.PI
      const longitude = ((i + random()) / count) * 360 - 180
      const angle = (longitude - 49) * radians
      const depth = cos(latitude) * cos(angle)
      const z = depth * cos(pitch) + sin(latitude) * sin(pitch)
      if (z < 0) continue
      const east = cos(latitude) * sin(angle)
      const north = sin(latitude) * cos(pitch) - depth * sin(pitch)
      const x = east * cos(tilt) - north * sin(tilt)
      const y = east * sin(tilt) + north * cos(tilt)

      // Blend neighboring parallels where they have the same coastline crossings.
      const parallel = t * coastlines.length - 0.5
      const at = Math.floor(parallel)
      const lower = coastlines[Math.max(0, at)]
      const upper = coastlines[Math.min(coastlines.length - 1, at + 1)]
      const mix = parallel - at
      const edges = mix < 0.5 ? lower : upper
      let crossing = 0
      while (crossing < edges.length) {
        const edge =
          lower.length === upper.length && Math.abs(upper[crossing] - lower[crossing]) < 110
            ? lower[crossing] * (1 - mix) + upper[crossing] * mix
            : edges[crossing]
        if (edge > longitude * 10) break
        crossing++
      }
      const land = crossing % 2 === 1
      const dust = random() < 0.095
      const scatter = dust ? 0.148 * random() ** 2 : 0.003
      const px = x * 0.916 + (random() - 0.5) * scatter
      const py = y * 0.916 + (random() - 0.5) * scatter
      if (land && !dust && i % 4 === 0) landPoints.push(px, py)
      xyz.push(px, py, z)
      const rim = (1 - z) ** 3
      const light = Math.max(0, -0.6 * x + 0.64 * y + 0.47 * z)
      const current = 0.5 + 0.5 * sin(18 * y + 6 * sin(5 * x + 2 * z) + 2 * cos(12 * x - 4 * y))
      const shine = random() ** 6
      const tone = 0.14 * current + 0.28 * light + 0.33 * shine + 0.22 * rim
      const frost = dust || random() < 0.027
      if (land || frost) {
        rgb.push(0.26 + tone * 0.78 + 0.31 * light, 0.63 + tone * 0.79, 0.9 + tone * 0.47)
      } else {
        rgb.push(0.012 + tone * light * 0.52, 0.046 + 0.51 * tone, 0.16 + 0.81 * tone)
      }
      const width = land ? 0.0051 : 0.0039
      diameter.push(width * (0.48 + random() * 0.96) * (0.54 + 0.46 * sqrt(z)) * (dust ? 0.8 : 1))
    }
  }
  return { xyz, rgb, diameter, landPoints }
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
    p.xy += force * (.051 * delta / (dist + .025) + .37 * wave * tangent);
    p.z += force * (.16 + wave * .05);
    tint = mix(pigment, vec3(.8, .98, 1.), force * .282);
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
