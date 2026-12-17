import { queue } from '../../examples/simulation-work.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, tile } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const budgetInput = demo.slider('Budget', 1, 8, 5)
  const loadedInput = demo.slider('Loaded', 0, 1, 1)
  still(demo, [budgetInput, loadedInput], (ctx, budget, loaded) => {
    fitDiagram(ctx)
    const ready = queue(budget, Boolean(loaded))
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 60, id = i + 2
      tile(ctx, [x, -72], 48, id < 5 ? gem[5] : gem[2])
      label(ctx, [x, -71], String(id))
      tile(ctx, [x, 83], 48, gem[0])
    }
    ready.forEach((id, i) => {
      const x = (i - 3.5) * 60
      const ink = id < 5 ? gem[5] : gem[2]
      stroke(ctx, [[(id - 5.5) * 60, -46], [x, 58]], 3, ink + '99')
      tile(ctx, [x, 83], 48, ink)
      label(ctx, [x, 83], String(id))
    })
    demo.stats({ Jobs: ready.length, Deferred: loaded ? 0 : 3 })
  })
}
