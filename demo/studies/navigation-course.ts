import { bearing } from '../../examples/navigation-course.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, ring } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const degreesInput = demo.slider('Course', 0, 359, 51)
  const sidewaysInput = demo.slider('Drift', -70, 70, 21)
  still(demo, [degreesInput, sidewaysInput], (ctx, degrees, sideways) => {
    fitDiagram(ctx)
    const { end, heading, distance } = bearing(degrees, sideways)
    const aimed = bearing(degrees, 0).end
    for (const radius of [40, 80, 120]) ring(ctx, [0, 0], radius, gem[0])
    for (const [i, name] of ['N', 'E', 'S', 'W'].entries()) {
      const a = i * Math.PI / 2
      label(ctx, [Math.sin(a) * 151, -Math.cos(a) * 151], name)
    }
    const goal: Point = [end[0] * 1.27, end[1] * 1.27]
    stroke(ctx, [[0, 0], [aimed[0] * 1.27, aimed[1] * 1.27], goal], 4, gem[2])
    trace(ctx, [[0, 0], goal], gem[4], 1)
    demo.stats({ Bearing: heading + '°', Distance: distance.toFixed(1) })
  })
}
