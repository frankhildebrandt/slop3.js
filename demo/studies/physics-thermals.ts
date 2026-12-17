import { updraft } from '../../examples/physics-thermals.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { alpine, trail } from './alpine.js'
import { paint, wash } from './paint.js'
import { samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const heightInput = demo.slider('Altitude', 5, 430, 105, 5)
  const eastInput = demo.slider('Wind', -1, 1, 0.6, 0.01)
  still(demo, [heightInput, eastInput], (ctx, height, east) => {
    fitDiagram(ctx)
    const lift = updraft(east, height)
    alpine(ctx, true)
    const peak = Math.max(0, ...lift)
    const line = samples(lift, 109, 190 / Math.max(4, peak))
    paint(ctx, [[-242, 109], ...line, [242, 109]], wash(ctx, -60, 109, '#fff0a8e8', '#ff6a3d92', '#ae2c892a'))
    stroke(ctx, [[-248, 109], [248, 109]], 2, '#fff3c996')
    for (const [x, y] of line) {
      if (y > 103) continue
      stroke(ctx, [[x, 109], [x, y]], 2, '#fff5a863')
      if (y < 64) paint(ctx, [[x, y + 8], [x - 3, y + 19], [x + 3, y + 19]], '#fff1beac')
    }
    trail(ctx, line, '#ffefab')
    if (peak) glow(ctx, line[lift.indexOf(peak)], 33, gem[4])
    demo.stats({ Peak: peak.toFixed(2), Altitude: height })
  })
}
