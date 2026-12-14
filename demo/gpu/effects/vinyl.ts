import { architecture } from './architecture.js'
import { paint, type Compose } from './stage.js'
import { balance } from '../../../examples/webgpu-color-balance.js'
import { stocks } from '../../../examples/webgpu-film-stock.js'
import { detail } from '../../../examples/webgpu-sharpen.js'
import { grain } from '../../../examples/webgpu-film-grain.js'
import { deck } from './vinyl/deck.js'
import { record } from './vinyl/record.js'
import { studio } from './vinyl/studio.js'

const negative = [architecture, ...balance, deck, record, studio].join('\n')

const print = [...stocks, ...detail, ...grain, /* wgsl */ `
  @group(0) @binding(1) var image: texture_2d<f32>;

  @fragment fn fragment(@builtin(position) p: vec4f) -> @location(0) vec4f {
    let rgb = sharpenPrint(image, vec2i(p.xy), u.knobs.z);
    let graded = printFilm(rgb, u.knobs.x);
    let edge = dot(screen(p.xy), screen(p.xy));
    let color = paper(graded * (1. - .32 * edge), p.xy, u.time, u.knobs.w);
    return vec4f(color, 1.);
  }
`].join('\n')

const vinyl: Compose = async stage => {
  const [shoot, develop] = await Promise.all([stage.layer(negative, { color: 'rgba16float' }), stage.layer(print)])
  const scene = shoot()
  return (w, h) => {
    const output = stage.target(w, h)
    const grade = develop(output)
    return (encoder, target) => {
      paint(encoder, output, [scene])
      paint(encoder, target, [grade])
    }
  }
}

export default vinyl
