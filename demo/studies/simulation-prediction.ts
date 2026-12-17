import { estimatedTime } from '../../examples/simulation-prediction.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const delayInput = demo.slider('Latency (ms)', 0, 500, 174)
  const limitInput = demo.slider('Horizon (s)', 0.04, 0.5, 0.25, 0.01)
  still(demo, [delayInput, limitInput], (ctx, delay, limit) => {
    fitDiagram(ctx)
    grid(ctx)
    const times = Array.from({ length: 101 }, (_, i) => estimatedTime(i * 5, limit) - 10)
    stroke(ctx, [[-242, 120], [242, -120]], 2, gem[0])
    trace(ctx, samples(times, 120, 480), gem[1], Math.round(delay / 5))
    const x = delay * .968 - 242
    stroke(ctx, [[x, 120], [x, -120]], 2, gem[5])
    demo.stats({ Estimate: estimatedTime(delay, limit).toFixed(3) + ' s', Limit: limit + ' s' })
  })
}
