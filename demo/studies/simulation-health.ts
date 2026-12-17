import { dive } from '../../examples/simulation-health.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { grid, plate, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const graceInput = demo.slider('Grace (s)', 0, 9, 4)
  still(demo, [graceInput], (ctx, grace) => {
    fitDiagram(ctx)
    const history = dive(grace)
    grid(ctx)
    plate(ctx, -242, -138, 484 * grace / 15, 276, gem[6] + '25')
    trace(ctx, samples(history.map(state => state.health), 122, 2.4), gem[1], 59)
    trace(ctx, samples(history.map(state => state.exposure), 122, 18), gem[4])
    label(ctx, [-165, -145], 'HEALTH', gem[1])
    label(ctx, [150, -145], 'EXPOSURE', gem[4])
    demo.stats({ Minimum: Math.min(...history.map(s => s.health)), Final: history.at(-1)!.health })
  })
}
