import { railway } from '../../examples/navigation-track-profile.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('Distance', 0, 100, 64)
  const offsetInput = demo.slider('Side offset', 0, 12, 1)
  still(demo, [xInput, offsetInput], (ctx, x, offset) => {
    fitDiagram(ctx)
    const { height, found, elevations } = railway(x, offset)
    grid(ctx)
    trace(ctx, samples(elevations, 128, 8.5), gem[2])
    const u = (x / 100 - .5) * 484
    const top = 128 - height * 8.5
    stroke(ctx, [[u, 135], [u, top]], 3, gem[4])
    glow(ctx, [u, top], 36, found ? gem[1] : gem[3])
    demo.stats({ Height: height.toFixed(2), Track: found ? 'In range' : 'Outside' })
  })
}
