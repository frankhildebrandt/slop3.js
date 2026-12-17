import { shore } from '../../examples/terrain-coast.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { polygon } from '../terrain/drawing.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const shelfInput = demo.slider('Shelf', 0, 1, 0.6, 0.01)
  still(demo, [shelfInput], (ctx, shelf) => {
    fitDiagram(ctx)
    grid(ctx)
    const heights = shore(shelf)
    const bottom = samples(heights, -18, 2)
    const surface = -78
    ctx.fillStyle = '#438add77'
    ctx.fillRect(-242, surface, 484, 212)
    stroke(ctx, [[-242, surface], [242, surface]], 2, gem[6])
    polygon(ctx, [[-242, 141], ...bottom, [242, 141]], '#243e63')
    trace(ctx, bottom, gem[4])
    demo.stats({ Offshore: heights[20], Beach: heights[85].toFixed(1) })
  })
}
