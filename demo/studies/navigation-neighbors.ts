import { nearby } from '../../examples/navigation-neighbors.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { atlas } from './atlas.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('Probe X', -80, 80, 0)
  const radiusInput = demo.slider('Radius', 5, 60, 37)
  still(demo, [xInput, radiusInput], (ctx, x, radius) => {
    fitDiagram(ctx)
    const { points, hits } = nearby(x, radius)
    atlas(ctx)
    marker(ctx, [x * 1.95, 0], radius * 1.95, '#3266a846')
    ring(ctx, [x * 1.95, 0], radius * 1.95, gem[2])
    points.forEach(([u, v], i) => {
      const p: Point = [u * 1.95, v * 1.95]
      if (hits.includes(i)) glow(ctx, p, 24, gem[1])
      else marker(ctx, p, 5, '#cab6ff')
    })
    demo.stats({ Neighbors: hits.length, Total: points.length })
  })
}
