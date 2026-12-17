import { tapSequence } from '../../examples/input-buttons.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const intervalInput = demo.slider('Tap interval (ms)', 50, 600, 222)
  const heldInput = demo.slider('Keep pressed', 0, 1, 1)
  still(demo, [intervalInput, heldInput], (ctx, interval, held) => {
    fitDiagram(ctx)
    const result = tapSequence(interval, Boolean(held))
    const x = interval * .72 - 220
    plate(ctx, -220, -36, 216, 72, gem[2] + '33')
    stroke(ctx, [[-220, 0], [220, 0]], 4, gem[0])
    if (result.held) {
      plate(ctx, x, -36, 248 - x, 72, gem[1] + '46')
      stroke(ctx, [[x, 0], [248, 0]], 4, gem[1])
    }
    for (const at of [-220, x]) {
      const ink = result.double ? gem[1] : gem[4]
      plate(ctx, at - 14, -70, 28, 140, ink)
      glow(ctx, [at, 0], 26, ink)
    }
    label(ctx, [-110, -103], '300 ms', gem[6], 18)
    label(ctx, [146, -103], result.held ? 'KEY DOWN' : 'KEY UP', result.held ? gem[1] : gem[4], 18)
    label(ctx, [0, 112], result.double ? 'DOUBLE TAP' : 'SINGLE TAP', '#f3f8ff', 22)
    demo.stats({ Pressed: Number(result.pressed), Held: Number(result.held) })
  })
}
