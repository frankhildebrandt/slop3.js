import { pulses } from '../../examples/simulation-lightning.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const seedInput = demo.slider('Storm seed', 1, 75, 4)
  still(demo, [seedInput], (ctx, seed) => {
    fitDiagram(ctx)
    const frames = pulses(seed)
    grid(ctx)
    const strikes = new Set<number>()
    frames.forEach((p, i) => {
      if (p.thunder === undefined) return
      strikes.add(p.thunder)
      const x = i * 484 / 319 - 242
      stroke(ctx, [[x, 99], [x, 138]], 4, gem[4])
    })
    const values = frames.map(v => v.flash)
    trace(ctx, samples(values, 80, 207), gem[6], values.indexOf(Math.max(...values)))
    label(ctx, [-175, -134], 'FLASH', gem[6])
    label(ctx, [-173, 155], 'THUNDER', gem[4])
    demo.stats({ Seconds: 16, Rumbles: strikes.size })
  })
}
