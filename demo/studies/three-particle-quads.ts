import { showers } from '../../examples/three-particle-quads.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'

export default function preview(demo: DemoContext) {
  const drops = demo.slider('Visible drops', 1, 160, 108)
  const slant = demo.slider('Wind', -1, 1, 0.36, 0.01)
  still(demo, [drops, slant], (ctx, drops, slant) => {
    fitDiagram(ctx)
    const quad = showers(drops)
    const offsets = quad.getAttribute('offset')
    for (let i = 0; i < quad.instanceCount; i++) {
      const x = offsets.getX(i) * 466 - 233, y = offsets.getY(i) * 270 - 135
      const depth = offsets.getZ(i)
      const rise = 10 + depth * 17
      stroke(ctx, [[x - slant * rise, y - rise], [x, y]], 2 + depth, depth < .5 ? gem[0] : gem[2])
      if (depth > .5) marker(ctx, [x, y], 2.5, gem[6])
    }
    demo.stats({ Quads: quad.instanceCount, Vertices: quad.attributes.position.count })
    quad.dispose()
  })
}
