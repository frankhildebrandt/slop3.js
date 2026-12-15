import { starPoints } from '../../examples/three-point-sprites.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, ring, tile } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const count = demo.slider('Visible points', 1, 30, 23)
  const size = demo.slider('Quad size', 4, 36, 22)
  still(demo, [count, size], (ctx, count, size) => {
    fitDiagram(ctx)
    const { stars, sprites } = starPoints(count)
    const quads = sprites.sync()
    const centers = quads.attributes.center
    for (let i = 0; i < centers.count; i++) {
      const p: Point = [centers.getX(i) * 7.9, centers.getY(i) * 5.3]
      if (i < quads.instanceCount) {
        tile(ctx, p, size, gem[5] + '55')
        glow(ctx, p, size * .7, i % 3 ? gem[6] : gem[4])
      } else ring(ctx, p, 4, gem[0])
    }
    demo.stats({ Quads: quads.instanceCount, Points: centers.count })
    sprites.dispose()
    stars.dispose()
  })
}
