import { simulate } from '../../examples/simulation-step.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, tile } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const millisecondsInput = demo.slider('Time gap (ms)', 5, 300, 117)
  const budgetInput = demo.slider('Tick budget', 1, 16, 9)
  still(demo, [millisecondsInput, budgetInput], (ctx, milliseconds, budget) => {
    fitDiagram(ctx)
    const { distance, blend } = simulate(milliseconds, budget)
    for (let i = 0; i < 16; i++) {
      const x = (i % 8 - 3.5) * 60, y = Math.floor(i / 8) * 80 - 63
      const active = i < Math.round(distance / .2)
      tile(ctx, [x, y], 51, active ? gem[1] : i < budget ? gem[2] : gem[0])
      label(ctx, [x, y], String(i + 1), active ? '#163354' : '#f3f8ff')
    }
    plate(ctx, -235, 97, 470, 13, gem[0])
    plate(ctx, -235, 97, 470 * blend, 13, gem[4])
    demo.stats({ Distance: distance.toFixed(2), Blend: blend.toFixed(2) })
  })
}
