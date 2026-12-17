import { lens } from '../../examples/input-look.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const dxInput = demo.slider('Mouse X', -300, 300, 75)
  const dyInput = demo.slider('Mouse Y', -150, 150, 32)
  still(demo, [dxInput, dyInput], (ctx, dx, dy) => {
    fitDiagram(ctx)
    const { view, speed } = lens(dx, dy)
    const center: Point = [-96, 0]
    ring(ctx, center, 118, gem[0], 5)
    const end: Point = [center[0] + view[0] * 118, view[2] * 118]
    trace(ctx, [center, [center[0] + speed.east * 39, speed.south * 39]], gem[5])
    trace(ctx, [center, end], gem[1], 1)
    stroke(ctx, [[148, -118], [148, 118]], 9, gem[0])
    glow(ctx, [148, -view[1] * 118], 30, gem[4])
    label(ctx, [148, 149], 'PITCH', gem[4])
    demo.stats({ East: speed.east.toFixed(2), South: speed.south.toFixed(2) })
  })
}
