import { archipelago } from '../../examples/terrain-islands.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { survey } from '../terrain/survey.js'
import { fitDiagram } from '../core/light-drawing.js'

export default function preview(demo: DemoContext) {
  const seedInput = demo.slider('Seed', 1, 243, 87)
  const tideInput = demo.slider('Tide', -14, 22, 4)
  still(demo, [seedInput, tideInput], (ctx, seed, tide) => {
    fitDiagram(ctx)
    const depths = archipelago(seed, tide)
    survey(ctx, depths, 96, 0, 67)
    const land = depths.filter(depth => depth >= 0).length
    demo.stats({ Land: Math.round(100 * land / depths.length) + '%', Tide: tide })
  })
}
