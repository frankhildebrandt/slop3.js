import { stream } from '../../examples/render-snapshots.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const step = demo.slider('Window shift', 0, 8, 3)
  const limit = demo.slider('Cache slots', 1, 16, 10)
  still(demo, [step, limit], (ctx, step, limit) => {
    const batches = stream(limit, step)
    fitDiagram(ctx)
    let sent = 0
    for (const [z, batch] of batches.entries()) {
      const y = (z - 1) * 102
      for (const [i, key] of batch.keys.entries()) {
        const x = 62 * (i - 3.5)
        const bytes = batch.sent[i]
        if (bytes) sent++
        else {
          const j = batches[z - 1].keys.indexOf(key)
          if (j >= 0) stroke(ctx, [[62 * (j - 3.5), y - 82], [x, y - 20]], 2.5, '#62e3d0aa')
        }
        marker(ctx, [x,y], 23, bytes ? gem[4] : gem[1])
        label(ctx, [x,y], String(key), '#13213c')
      }
    }
    demo.stats({ 'Sent (gold)': sent, Reused: 24 - sent })
  })
}
