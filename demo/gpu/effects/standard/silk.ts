import { Drape, drapeTarget, hemOffsets } from 'slop3.js/animation/drape'
import type { Inputs } from '../stage.js'

export const grid = 64

/** Sample the center and edge of the hem. The vertex stage interpolates across its width. */
export function rig<R>(stage: Inputs<R>) {
  const values = new Float32Array(8)
  const buffer = stage.buffer(values.byteLength)
  const cloth = new Drape()
  const offsets = [0, .243].map(x => hemOffsets(x, -.42, { width: .486, drop: .771, pinY: .351 })!)
  stage.prepare = (frame, seconds) => {
    const wind = frame[8], dt = frame[15]
    const [a, b] = drapeTarget(seconds * .57 + frame[3], .84 * wind, .25 * wind, .95 * wind)
    if (!dt || dt > .1) {
      cloth.weights[0] = a
      cloth.weights[1] = b
    }
    const [pull, swing] = cloth.step(dt, a, b)
    for (let j = 0; j < 2; j++) {
      const { trailing, sideways } = offsets[j]
      for (let i = 0; i < 3; i++) values[4 * j + i] = trailing[i] * pull + sideways[i] * swing
    }
    buffer.write(values)
  }
  return buffer.view
}

export const silk = /* wgsl */ `
  struct Rig { center: vec4f, edge: vec4f }
  @group(0) @binding(1) var<uniform> rig: Rig;
  struct Cloth {
    @builtin(position) clip: vec4f,
    @location(0) uv: vec2f,
    @location(1) normal: vec3f,
  }

  fn drape(uv: vec2f) -> vec3f {
    let x = uv.x * 2. - 1.;
    let t = u.time * 2.23 + u.travel * 3.2;
    let fold = sin(11.*x + .57*sin(7.*uv.y - t) + uv.y*.38);
    let ripple = sin(-8.*uv.y + x*3.1 + t);
    let height = .351 - uv.y * (.773 - .131*abs(x));
    let sealDistance = length(vec2f(x*.243, height - .037));
    let free = smoothstep(.153, .255, sealDistance);
    let flex = mix(.34, smoothstep(0., 1., uv.y), .09 + .91 * free);
    let delta = rig.center.xyz + x * (rig.edge.xyz-rig.center.xyz);
    let lift = .027 * ripple * u.knobs.x;
    let surge = .052 + u.knobs.x * (.125 + lift*free);
    let base = vec3f(x*.243, height, (.16+.84*free)*(fold*.017 + .009*sin(23.*x+1.6*uv.y)));
    let billow = vec3f(surge+lift*free, (.023*fold+.32*lift)*free, .065*ripple*(.14+.86*free));
    return base + (delta + billow)*flex + vec3f(0.,0.,mix(.066,sin(uv.y*3.14)*.071,free));
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Cloth {
    let corners = array<vec2f,6>(vec2f(0.,0.),vec2f(1.,0.),vec2f(1.,1.),vec2f(1.,1.),vec2f(0.,1.),vec2f(0.,0.));
    let cell = i / 6u;
    let uv = (vec2f(f32(cell % ${grid}u), f32(cell / ${grid}u)) + corners[i % 6u]) / ${grid}.;
    let p = drape(uv);
    let dx = drape(uv+vec2f(.002,0.)) - drape(uv-vec2f(.002,0.));
    let dy = drape(uv+vec2f(0.,.002)) - drape(uv-vec2f(0.,.002));
    let normal = normalize(cross(dy,dx));
    let scale = min(1.,u.size.x/u.size.y*1.23);
    let xy = (p.xy - vec2f(.044,0.) + p.z * vec2f(.22+.3*u.look.x,.114+.11*u.look.y)) * scale;
    return Cloth(vec4f(2.*xy*vec2f(u.size.y/u.size.x,1.),.44-p.z,1.), uv, normal);
  }
`
