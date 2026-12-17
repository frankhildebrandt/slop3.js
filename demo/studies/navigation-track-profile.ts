import { railway } from '../../examples/navigation-track-profile.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { alpine, hillside, trail } from './alpine.js'
import { wash } from './paint.js'
import { samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('Distance', 0, 100, 64)
  const offsetInput = demo.slider('Side offset', 0, 12, 1)
  still(demo, [xInput, offsetInput], (ctx, x, offset) => {
    fitDiagram(ctx)
    const { height, found, elevations } = railway(x, offset)
    alpine(ctx)
    const path = samples(elevations, 128, 8.5)
    hillside(ctx, path, wash(ctx, -135, 186, '#433453', '#25294e', '#142136'))
    trail(ctx, path, '#ffe4b2')
    const u = (x / 100 - .5) * 484
    const top = 128 - height * 8.5
    const tint = found ? gem[1] : gem[3]
    stroke(ctx, [[u, 145], [u, top]], 2, tint)
    stroke(ctx, [[u, top], [u, top - 7 - offset * 3]], 4, '#121936')
    glow(ctx, [u, top - 7 - offset * 3], 30, tint)
    glow(ctx, [u, top], 18, gem[4])
    demo.stats({ Height: height.toFixed(2), Track: found ? 'In range' : 'Outside' })
  })
}
