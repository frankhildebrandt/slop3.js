import { seams, reveal } from '../../../examples/materials-stroke-mask.js'
import { paint, type Compose } from './stage.js'
import { field } from './field-texture.js'
import { studio } from './porcelain/studio.js'
import { sculpt } from './porcelain/sculpt.js'
import { material } from './porcelain/glaze.js'
import { silk } from './porcelain/silk.js'

const sculpture = [sculpt, material, silk, /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let xy = screen(pixel.xy) * max(2.86, 2.54 * u.size.y / u.size.x);
    let position = xy - vec2f(0.,.021 + .061 * sin(u.time * .72));
    var color = tassel(position, backdrop(xy + vec2f(u.look.x * .159, u.look.y * .13)));
    if (abs(position.x) < 1.18 && abs(position.y) < 1.25) {
      let o = local(vec3f(position,2.));
      let d = local(vec3f(0.,0.,-1.));
      let t = hit(o, d);
      if (t < 3.14) {
        let p = o + d * t;
        color = ceramic(p, porcelainNormal(p), -d);
      }
    }
    return finish(film(color), pixel.xy);
  }
`].join('\n')

const porcelain: Compose = async stage => {
  const shader = await stage.layer(sculpture)
  const cracks = field(stage, 256, 'rgba8unorm').update(seams(4))
  const probe = stage.input(studio(stage.device), { dimension: 'cube' })
  const amount = stage.buffer(16)
  let count = -1
  stage.prepare = values => {
    const stageCount = reveal(values[8])
    if (stageCount === count) return
    count = stageCount
    stage.device.queue.writeBuffer(amount, 0, new Float32Array([count]))
  }
  const layer = [shader(cracks, probe, stage.device.createSampler({
    minFilter: 'linear', magFilter: 'linear', mipmapFilter: 'linear',
  }), { buffer: amount })]
  return () => (encoder, output) => paint(encoder, output, layer)
}

export default porcelain
