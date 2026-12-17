import { ridgeline } from '../../examples/terrain-noise.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { polygon } from '../terrain/drawing.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const seedInput = demo.slider('Seed', 1, 255, 36)
  const scaleInput = demo.slider('Cell size', 2, 27, 9, 0.5)
  still(demo, [seedInput, scaleInput], (ctx, seed, scale) => {
    fitDiagram(ctx)
    grid(ctx)
    for (let i = 0; i < 3; i++) {
      const values = ridgeline(String(seed + i), scale)
      const peaks = samples(values, 4 + i * 58, 155)
      polygon(ctx, [[-242, 138], ...peaks, [242, 138]], ['#382d69', '#294475', '#124f58'][i])
      trace(ctx, peaks, [gem[5], gem[2], gem[1]][i], values.indexOf(Math.max(...values)))
    }
    demo.stats({ Seed: seed, Scale: scale })
  })
}
