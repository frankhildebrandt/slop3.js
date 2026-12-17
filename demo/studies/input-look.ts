import { lens } from '../../examples/input-look.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { plate, trace } from './scales.js'
import { scope } from './scope.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const dxInput = demo.slider('Mouse X', -300, 300, 75)
  const dyInput = demo.slider('Mouse Y', -150, 150, 32)
  still(demo, [dxInput, dyInput], (ctx, dx, dy) => {
    fitDiagram(ctx)
    const { view, speed } = lens(dx, dy)
    const center: Point = [-96, 0]
    scope(ctx, center, 118)
    for (const [i, direction] of ['N', 'E', 'S', 'W'].entries()) {
      label(ctx, [center[0] + 156 * Math.sin(i * Math.PI / 2), -156 * Math.cos(i * Math.PI / 2)], direction, '#c4f4ff', 22)
    }
    const end: Point = [center[0] + view[0] * 118, view[2] * 118]
    const heading: Point = [center[0] + speed.east * 39, speed.south * 39]
    trace(ctx, [center, heading], gem[5])
    const bearing = Math.atan2(speed.south, speed.east)
    ctx.beginPath()
    ctx.moveTo(...center)
    ctx.arc(...center, 118, bearing - .36, bearing + .36)
    ctx.fillStyle = '#63ffd333'
    ctx.fill()
    trace(ctx, [center, end], gem[1], 1)
    ring(ctx, heading, 12, '#d7bcff', 3)
    plate(ctx, 89, -147, 118, 326, '#03142cbf', 17)
    for (let i = -8; i <= 8; i++) {
      const w = i % 4 ? 12 : 26
      stroke(ctx, [[148 - w, i * 14.75], [148 + w, i * 14.75]], 2, '#cdeeff95')
    }
    stroke(ctx, [[148, -118], [148, 118]], 6, gem[0])
    stroke(ctx, [[148, 0], [148, -view[1] * 118]], 6, gem[4])
    glow(ctx, [148, -view[1] * 118], 30, gem[4])
    label(ctx, [148, 149], 'PITCH', gem[4], 20)
    demo.stats({ East: speed.east.toFixed(2), South: speed.south.toFixed(2) })
  })
}
