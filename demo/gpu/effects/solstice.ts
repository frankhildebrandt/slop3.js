import { dusk } from '../../../examples/webgpu-horizon-haze.js'
import { perspective } from './perspective.js'
import { paint, type Compose } from './stage.js'
import { sky } from './solstice/sky.js'
import { dunes } from './solstice/dunes.js'

const desert = [perspective, ...dusk, /* wgsl */ `
  fn cameraPitch() -> f32 { return .064 + .028 * u.look.y - .058 * (u.travel - .5); }
  fn desertEye() -> vec3f { return vec3f(u.look.x * .77 + 3.7 * (u.travel - .5) + .17 * sin(u.time * .24), 1.63, 0.); }
  fn desertGate() -> f32 { return clamp(.69 * u.size.y / u.size.x, 1., 1.32); }
  fn sandFog(p: vec2f) -> vec3f {
    return twilight(p.y, u.knobs.w) * vec3f(.56, .47, .62) * (.45 + .83 * exp(-abs(p.x) * 3.));
  }
`].join('\n')

const solstice: Compose = async stage => {
  const [back, ground] = await Promise.all([
    stage.layer(desert + sky, { depth: 'read' }),
    stage.layer(desert + dunes, { depth: 'write', mesh: { vertices: 256 * 180 * 6, instances: 1 } }),
  ])
  const layers = [back(), ground()]
  return (w, h) => {
    const depth = stage.target(w, h, 'depth32float')
    return (encoder, output) => paint(encoder, output, layers, depth)
  }
}

export default solstice
