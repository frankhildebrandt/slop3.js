import { atlas, waypoint } from './atlas.js'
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
    atlas(ctx)
    ring(ctx, [0, 0], 178, '#eab66d', 4)
    ring(ctx, [0, 0], 170, '#d7b8888c', 1.5)
    for (const radius of [40, 80, 120]) ring(ctx, [0, 0], radius, '#d6e5e676', 1.6)
    for (let i = 0; i < 96; i++) {
      const t = i / 48 * Math.PI
      const a = i % 4 ? 170 : 163
      stroke(ctx, [[Math.sin(t) * a, Math.cos(t) * a], [Math.sin(t) * 175, Math.cos(t) * 175]], 2, '#e7bf84')
    }
    for (const [i, name] of ['N', 'E', 'S', 'W'].entries()) {
      const a = i * Math.PI / 2
      label(ctx, [Math.sin(a) * 151, -Math.cos(a) * 149], name, '#ffefc3', 18)
    }
    const goal: Point = [end[0] * 1.27, end[1] * 1.27]
    stroke(ctx, [[0, 0], [aimed[0] * 1.27, aimed[1] * 1.27], goal], 4, gem[2])
    trace(ctx, [[0, 0], goal], gem[4], 1)
    waypoint(ctx, [0, 0], '#fff0bd')
    demo.stats({ Bearing: heading + '°', Distance: distance.toFixed(1) })
  })
}
