import { updraft } from '../../examples/physics-thermals.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const heightInput = demo.slider('Altitude', 5, 430, 105, 5)
  const eastInput = demo.slider('Wind', -1, 1, 0.6, 0.01)
  still(demo, [heightInput, eastInput], (ctx, height, east) => {
    fitDiagram(ctx)
    const lift = updraft(east, height)
    grid(ctx)
    const peak = Math.max(0, ...lift)
    const line = samples(lift, 109, 190 / Math.max(4, peak))
    line.forEach(([x, y], i) => stroke(ctx, [[x, 109], [x, y]], 5, (i % 3 ? gem[2] : gem[5]) + '88'))
    trace(ctx, line, gem[1], lift.indexOf(peak))
    demo.stats({ Peak: peak.toFixed(2), Altitude: height })
  })
}
