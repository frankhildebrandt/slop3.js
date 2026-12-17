import { pacing } from '../../examples/render-pacing.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { bars } from './scales.js'

export default function preview(demo: DemoContext) {
  const intervalInput = demo.slider('Frame time (ms)', 6, 45, 17)
  const stallInput = demo.slider('Stall (ms)', 0, 145, 54)
  still(demo, [intervalInput, stallInput], (ctx, interval, stall) => {
    fitDiagram(ctx)
    const [fps, longest, slow] = pacing(interval, stall)
    const durations = Array.from({ length: 16 }, (_, i) => interval + (i === 3 ? stall : 0))
    bars(ctx, durations, Math.max(70, longest), durations.map(ms => ms > 24 ? gem[3] : gem[6]))
    demo.stats({ FPS: fps, 'Worst (ms)': longest, Slow: slow })
  })
}
