import { coastlines } from './land'

export const radius = 0.916
export const spacing = (Math.PI * radius) / coastlines.length

export function particles() {
  const xyz: number[] = []
  const land: number[] = []
  // Shorten each parallel towards the poles to maintain the same dot spacing.
  for (const [row, edges] of coastlines.entries()) {
    const latitude = ((row + 0.5) / coastlines.length - 0.5) * Math.PI
    const ring = radius * Math.cos(latitude)
    const y = radius * Math.sin(latitude)
    const count = Math.round((2 * Math.PI * ring) / spacing)
    let crossing = 0
    for (let i = 0; i < count; i++) {
      const turn = (i + (row % 2) * 0.5) / count - 0.5
      const angle = turn * 2 * Math.PI
      while (crossing < edges.length && edges[crossing] <= turn * 36000) crossing++
      land.push(crossing % 2)
      xyz.push(ring * Math.sin(angle), y, ring * Math.cos(angle))
    }
  }
  return { xyz, land }
}

export const vertexShader = `
  attribute float land;
  uniform vec2 pointer;
  uniform float time, strength, pitch;
  varying vec3 tint;
  varying float diameter;
  void main() {
    vec4 p = modelMatrix * vec4(position, 1.);
    if (p.z <= 0.) {
      gl_Position = vec4(2., 2., 2., 1.);
      gl_PointSize = 1.;
      return;
    }
    vec3 n = normalize(p.xyz);
    float light = max(0., dot(n, vec3(-.57, .56, .60)));
    float rim = pow(1. - n.z, 3.);
    vec3 sea = mix(vec3(.04,.20,.48), vec3(.40,.75,1.), light);
    vec3 coast = mix(vec3(.23,.72,1.), vec3(.96,1.,1.), light);
    tint = mix(sea, coast, land) + rim * vec3(.10,.23,.28);

    vec2 delta = p.xy - pointer;
    float dist = length(delta);
    float force = strength * (1. - smoothstep(0., .246, dist));
    float wave = sin(47. * dist - 4. * time);
    vec2 tangent = vec2(-delta.y, delta.x);
    p.xy += force * (.051 * delta / (dist + .025) + .37 * wave * tangent);
    p.z += force * (.16 + wave * .05);
    tint = mix(tint, vec3(.85, .98, 1.), force * .48);
    gl_Position = projectionMatrix * viewMatrix * p;
    diameter = pitch * mix(.32, .80, land) * (.54 + .46 * sqrt(n.z)) * (1. + force * .6);
    gl_PointSize = diameter + 1.;
  }
`

export const fragmentShader = `
  varying vec3 tint;
  varying float diameter;
  void main() {
    float distancePx = length(gl_PointCoord - .5) * (diameter + 1.);
    float coverage = 1. - smoothstep(-.5, .5, distancePx - .5 * diameter);
    gl_FragColor = vec4(tint, coverage * min(1., diameter));
  }
`
