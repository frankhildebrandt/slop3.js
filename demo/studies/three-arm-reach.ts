import { rig } from '../../examples/three-arm-reach.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, ring } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('Grip X', -0.9, 0.9, 0.57, 0.01)
  const yInput = demo.slider('Grip Y', -1, 0.5, -0.51, 0.01)
  still(demo, [xInput, yInput], (ctx, x, y) => {
    fitDiagram(ctx)
    grid(ctx)
    const joints: Point[] = rig(x, y).map(v => [225 * v.x, -74 - 218 * v.y])
    stroke(ctx, joints, 34, gem[0])
    trace(ctx, joints, gem[6])
    joints.forEach((p, i) => marker(ctx, p, 12, i === 1 ? gem[2] : gem[1]))
    ring(ctx, [225 * x, -74 - 218 * y], 19, gem[4], 3)
    demo.stats({ Reach: Math.hypot(x, y).toFixed(2), Links: 2 })
  })
}
