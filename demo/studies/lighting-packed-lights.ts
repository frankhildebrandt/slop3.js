import { lightBuffer } from '../../examples/lighting-packed-lights.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const count = demo.slider('Lights', 1, 12, 8)
  const power = demo.slider('Intensity', 1, 10, 6, 0.1)
  still(demo, [count, power], (ctx, count, power) => {
    fitDiagram(ctx)
    const { pack, upload, repeat } = lightBuffer(count, power)
    for (let i = 0; i < 12; i++) {
      const x = (i - 5.5) * 42
      const [red, green, blue, fade] = pack.data.subarray(i * 8 + 4, i * 8 + 8)
      if (i < pack.count) glow(ctx, [x, -76], 10 + red * fade * 21, gem[4])
      for (const [j, v] of [red, green, blue, fade].entries()) {
        ctx.fillStyle = gem[0]
        ctx.fillRect(x - 15 + j * 8, 1, 6, 119)
        ctx.fillStyle = ['#ff735a', gem[1], gem[2], '#ffffff'][j]
        ctx.fillRect(x - 15 + j * 8, 120, 6, -v * 36)
      }
    }
    label(ctx, [0, 151], 'R   G   B   Fade', '#bcd6ef')
    demo.stats({ Bytes: upload ? pack.data.byteLength : 0, Repeat: repeat ? 'Upload' : 'Skip' })
  })
}
