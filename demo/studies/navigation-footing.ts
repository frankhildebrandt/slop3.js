import { nearestLanding } from '../../examples/navigation-footing.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, tile } from '../core/light-drawing.js'
import { gem } from './blocks.js'

export default function preview(demo: DemoContext) {
  const gapInput = demo.slider('Gap radius', 0, 5, 3)
  const radiusInput = demo.slider('Search radius', 0, 5, 4)
  still(demo, [gapInput, radiusInput], (ctx, gap, radius) => {
    fitDiagram(ctx)
    const spot = nearestLanding(radius, gap)
    for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) {
      const outer = Math.max(Math.abs(x), Math.abs(y)) > radius
      tile(ctx, [x * 27, y * 27], 23, Math.hypot(x, y) < gap ? '#081228' : outer ? gem[0] : gem[2])
    }
    if (spot) glow(ctx, [(spot[0] - .5) * 27, (spot[2] - .5) * 27], 35, gem[1])
    demo.stats({ Landing: spot ? spot[0] + ' / ' + spot[2] : 'Missing' })
  })
}
