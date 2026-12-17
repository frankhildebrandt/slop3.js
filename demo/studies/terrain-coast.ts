import { shore } from '../../examples/terrain-coast.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { dawn, trail } from './alpine.js'
import { gem } from './blocks.js'
import { bedrock, sea } from './geology.js'
import { samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const shelfInput = demo.slider('Shelf', 0, 1, 0.6, 0.01)
  still(demo, [shelfInput], (ctx, shelf) => {
    fitDiagram(ctx)
    dawn(ctx)
    const heights = shore(shelf)
    const bottom = samples(heights, -18, 2)
    sea(ctx, -78, 133)
    bedrock(ctx, bottom)
    trail(ctx, bottom, gem[4])
    demo.stats({ Offshore: heights[20], Beach: heights[85].toFixed(1) })
  })
}
