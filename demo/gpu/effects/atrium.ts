import { lighting } from '../../../examples/webgpu-screen-light.js'
import { reconstruction } from '../../../examples/webgpu-bilateral-upsample.js'
import { paint, type Compose } from './stage.js'
import { perspective } from './perspective.js'
import { sampleTexture } from './common.js'
import { ceramic, plasterMap } from './atrium/materials.js'
import { hall } from './atrium/hall.js'
import { knot } from './atrium/knot.js'

const camera = perspective + /* wgsl */ `
  fn gallery() -> mat4x4f {
    let eye = vec3f((u.travel-.5)*2. + u.look.x*.71, 1.74+u.look.y*.59, 4.7-u.travel*1.29);
    return basis(eye, vec3f(0.,2.18,-1.45));
  }
`

const surfaces = /* wgsl */ `
  @group(0) @binding(1) var image: texture_2d<f32>;
  @group(0) @binding(2) var depth: texture_depth_2d;
`

const gather = [perspective, surfaces, ...lighting, /* wgsl */ `
  @fragment fn fragment(@builtin(position) p: vec4f) -> @location(0) vec4f {
    let uv = p.xy / ceil(u.size / 2.);
    let gathered = gather(uv,image,depth,unproject(),projection());
    let amount = u.knobs.z;
    return vec4f(gathered.rgb*amount*2.6, 1. - (1.-gathered.a)*amount*1.32);
  }
`].join('\n')

const composite = [surfaces, ...reconstruction, /* wgsl */ `
  @group(0) @binding(3) var light: texture_2d<f32>;
  @group(0) @binding(4) var linear: sampler;
  @fragment fn fragment(@builtin(position) p: vec4f) -> @location(0) vec4f {
    let uv = p.xy / u.size;
    let color = textureLoad(image, vec2i(p.xy), 0).rgb;
    let illumination = textureSampleLevel(light,linear,uv,0.);
    let soft = color*illumination.a + illumination.rgb*(.1 + min(color,vec3f(1.)));
    let sharp = restore(uv, image, light, depth);
    let lit = mix(soft,sharp,u.knobs.w);
    return finish(film(lit*1.03),p.xy);
  }
`].join('\n')

const compose: Compose = async stage => {
  const base = { color: 'rgba16float', depth: 'write' } as const
  const [building, sculpture, shade, combine] = await Promise.all([
    stage.layer(camera+hall,base),
    stage.layer(camera+knot,{ ...base, mesh: { vertices: 224 * 36 * 6, instances: 1 } }),
    stage.layer(gather,{ color: 'rgba16float' }),
    stage.layer(composite),
  ])
  const tiles = stage.input(ceramic(stage.device))
  const colors = new Uint8Array([9, 101, 123, 85, 219, 108, 51, 138, 15, 109, 132, 99, 187, 129, 64, 131])
  const palette = stage.input(sampleTexture(stage.device, colors, 2))
  const detail = stage.input(plasterMap(stage.device))
  const objects = [building(tiles,palette,detail,stage.linear), sculpture()]
  return (w, h) => {
    const color = stage.target(w, h), depth = stage.target(w, h, 'depth32float')
    const light = stage.target(Math.ceil(w / 2), Math.ceil(h / 2))
    const bounce = shade(color, depth)
    const finish = combine(color, depth, light, stage.linear)
    return (encoder, output) => {
      paint(encoder, color, objects, depth)
      paint(encoder, light, [bounce])
      paint(encoder, output, [finish])
    }
  }
}
export default compose
