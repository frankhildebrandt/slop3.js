import { oxygen } from '../../examples/simulation-meter.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const secondsInput = demo.slider('Seconds', 0, 110, 40)
  const effortInput = demo.slider('Effort', 0.5, 2, 1.1, 0.05)
  still(demo, [secondsInput, effortInput], (ctx, seconds, effort) => {
    fitDiagram(ctx)
    const { level, ticks } = oxygen(seconds, effort)
    const line = Array.from({ length: 111 }, (_, i) => oxygen(i, effort).level)
    grid(ctx)
    trace(ctx, samples(line, 92, 1.94), gem[6], seconds)
    for (let i = 0; i < ticks; i++) marker(ctx, [-221 + i * 22, 126], 7, gem[3])
    demo.stats({ Level: level.toFixed(1), 'Empty ticks': ticks })
  })
}
