import { swap } from '../../examples/render-exchange.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const frames = demo.slider('Completed frames', 1, 12, 7)
  still(demo, [frames], (ctx, frames) => {
    fitDiagram(ctx)
    const history = swap(frames)
    label(ctx, [-92, -144], 'A', gem[1])
    label(ctx, [92, -144], 'B', gem[4])
    for (const [i, { frame, left }] of history.entries()) {
      const y = (i - 5.5) * 23 + 9
      label(ctx, [-172, y], String(frame), '#dbe7ff', 13)
      const x = left ? -92 : 92
      const ink = left ? gem[1] : gem[4]
      stroke(ctx, [[-x + Math.sign(x) * 15, y], [x, y]], 3, gem[0])
      ring(ctx, [-x, y], 6, gem[0])
      marker(ctx, [x, y], 8, ink)
      if (i === history.length - 1) {
        glow(ctx, [x, y], 27, ink)
        label(ctx, [174, y], 'On screen', ink)
      }
    }
    demo.stats({ Buffers: 2, Frames: history.length })
  })
}
