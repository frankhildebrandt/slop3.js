import { climb } from '../../examples/physics-ladder.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { plate, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const yawInput = demo.slider('Heading', -3.1, 3.1, 0.35, 0.05)
  const forwardInput = demo.slider('Forward', -1, 1, 1, 0.1)
  still(demo, [yawInput, forwardInput], (ctx, yaw, forward) => {
    fitDiagram(ctx)
    const movement = climb(yaw, forward)
    for (let i = -4; i <= 4; i++) plate(ctx, -160, i * 30 - 4, 105, 8, gem[0])
    for (const x of [-165, -57]) plate(ctx, x, -152, 10, 304, gem[2])
    const y = -(movement?.[1] ?? 0) * 29
    glow(ctx, [-108, y], 43, movement ? gem[1] : gem[3])
    ring(ctx, [107, 0], 95, gem[0], 12)
    stroke(ctx, [[53, -96], [161, -96]], 8, gem[4])
    const end: Point = [107 - Math.sin(yaw) * 85, -Math.cos(yaw) * 85]
    trace(ctx, [[107, 0], end], gem[6], 1)
    demo.stats({ Vertical: movement?.[1] ?? 'Released', Side: movement?.[0].toFixed(2) ?? 0 })
  })
}
