import { route } from '../../examples/geometry-grid-track.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const radiusInput = demo.slider('Curve radius', 0.1, 2.5, 1.6, 0.05)
  const progressInput = demo.slider('Travel', 0, 1, 0.65, 0.01)
  still(demo, [radiusInput, progressInput], (ctx, radius, progress) => {
    fitDiagram(ctx)
    const { points, car } = route(radius, progress)
    const at = ([x, z]: readonly number[]): Point => [(x - 6.5) * 39, (z - 2.5) * 51]
    grid(ctx)
    stroke(ctx, points.map(at), 26, gem[0])
    stroke(ctx, points.map(at), 16, '#12294a')
    trace(ctx, points.map(at), gem[4])
    marker(ctx, at(car), 15, gem[2])
    glow(ctx, at(car), 27, gem[6])
    demo.stats({ X: car[0].toFixed(2), Z: car[1].toFixed(2) })
  })
}
