import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three'

export const span = 8.4

// Sample rings perpendicular to a continuous three-lobed curve. Each bead
// has its own phase and radius. There are no triangles between samples.
export function particles() {
  const xyz: number[] = []
  const bead: number[] = []
  const mark: number[] = []
  let seed = 123
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const { sin, cos, PI } = Math
  const up = new Vector3(0, 0, 1)
  for (let i = 0; i < 460; i++) {
    const t = (i * 2 * PI) / 460
    const center = new Vector3(sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -1.1 * sin(3 * t))
    const tangent = new Vector3(
      cos(t) + 4 * cos(2 * t),
      -sin(t) + 4 * sin(2 * t),
      -3.3 * cos(3 * t),
    ).normalize()
    const side = new Vector3().crossVectors(up, tangent).normalize()
    const normal = new Vector3().crossVectors(tangent, side)
    for (let j = 0; j < 52; j++) {
      const a = (2 * PI * j) / 52 + t * 2
      const dust = j >= 48
      const r =
        (0.74 + 0.15 * cos(3 * t + 1.1) + 0.08 * sin(4 * a - 5 * t)) *
        (dust ? 1 + random() ** 2 * 1.06 : 1 + 0.038 * random())
      const point = center
        .clone()
        .addScaledVector(side, r * cos(a))
        .addScaledVector(normal, r * sin(a))
      point.applyAxisAngle(up, 0.39)
      point.x += 0.24
      point.y += 0.14
      xyz.push(point.x, point.y, point.z)
      // A second destination for each bead traces the two arms and inset
      // triangle of the V mark. Use independent phases to keep the knot stable.
      const u = ((i * 71 + j * 167) % 461) / 461
      const v = ((i * 211 + j * 43) % 463) / 463
      const z = 0.42 * sin(a)
      if (j < 5) {
        const height = Math.sqrt(u)
        mark.push((v - 0.5) * 1.88 * height, 0.56 + 1.94 * height, z)
      } else {
        const outer = 3.38 - 2.54 * u
        const inner = Math.max(0, 1.56 - 2.5 * u)
        const x = inner + (outer - inner) * v
        mark.push((i % 2 ? -1 : 1) * x, 2.5 - 5 * u, z)
      }
      bead.push(random() * 6.283, (dust ? 0.012 : 0.03) + random() ** 2 * (dust ? 0.029 : 0.033), sin(a))
    }
  }
  const shape = new BufferGeometry()
  shape.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  shape.setAttribute('mark', new Float32BufferAttribute(mark, 3))
  shape.setAttribute('bead', new Float32BufferAttribute(bead, 3))
  return shape
}

export const vertexShader = `
  attribute vec3 bead, mark;
  uniform vec2 pointer;
  uniform float time, strength, pixels, travel, gather;
  varying vec3 tint;
  void main(){
    vec3 p=position;
    float phase=bead.x;
    float flow=time*.83 + p.y*1.2 + p.x*.6;
    p+=.065*vec3(sin(flow),cos(flow*.86),sin(phase+time));
    p+=.023*vec3(cos(phase+time),sin(phase+time),0.);
    p*=1.+travel*.26;
    p.xy+=travel*travel*.58*vec2(sin(phase),cos(phase));
    float blend=smoothstep(.0,1.,gather);
    p=mix(p,mark,blend);
    p.z+=sin(phase)*sin(blend*3.14159)*1.4;
    vec4 eye=modelViewMatrix*vec4(p,1.);
    vec2 delta=eye.xy-pointer;
    float dist=length(delta);
    float force=(1.-blend)*strength*exp(-dist*dist*.95);
    eye.xy+=force*(delta/(dist+.065)*1.28+vec2(sin(phase),cos(phase))*.28);
    eye.z+=force*cos(phase)*.45;
    float light=clamp(.54+.21*bead.z+.15*p.z+.08*cos(flow),0.,1.);
    float sun=smoothstep(-2.8,2.6,p.x*.9+p.y*.65+.43*sin(2.*p.y));
    vec3 base=mix(vec3(.48,.035,.54),vec3(1.,.14,.025),sun);
    vec3 bright=mix(vec3(1.,.12,.56),vec3(1.,.77,.12),sun);
    tint=mix(vec3(.18,.008,.18),base,smoothstep(.0,.5,light));
    tint=mix(tint,bright,smoothstep(.36,.79,light));
    tint=mix(tint,vec3(1.,.89,.69),.79*smoothstep(.8,1.,light)+.18*force);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=max(1.,bead.y*pixels*clamp(1.+.12*p.z,.68,1.32)*(1.+force*.65));
  }
`

export const fragmentShader = `
  varying vec3 tint;
  void main(){
    float d=length(gl_PointCoord-.5)*2.;
    if(d>1.) discard;
    gl_FragColor=vec4(tint,1.-smoothstep(.74,1.,d));
  }
`
