import { nearby } from '../../examples/navigation-neighbors.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('Probe X', -80, 80, 0)
  const radiusInput = demo.slider('Radius', 5, 60, 37)
  still(demo, [xInput, radiusInput], (ctx, x, radius) => {
    fitDiagram(ctx)
    const { points, hits } = nearby(x, radius)
    grid(ctx)
    marker(ctx, [x * 2.25, 0], radius * 2.25, '#3266a846')
    ring(ctx, [x * 2.25, 0], radius * 2.25, gem[2])
    points.forEach(([u, v], i) => {
      const p: Point = [u * 2.25, v * 2.25]
      if (hits.includes(i)) glow(ctx, p, 24, gem[1])
      else marker(ctx, p, 5, gem[5])
    })
    demo.stats({ Neighbors: hits.length, Total: points.length })
  })
}
