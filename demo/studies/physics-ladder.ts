import { climb } from '../../examples/physics-ladder.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { hangar } from './hangar.js'
import { robot } from './robot.js'
import { plate, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const yawInput = demo.slider('Heading', -3.1, 3.1, 0.35, 0.05)
  const forwardInput = demo.slider('Forward', -1, 1, 1, 0.1)
  still(demo, [yawInput, forwardInput], (ctx, yaw, forward) => {
    fitDiagram(ctx)
    const movement = climb(yaw, forward)
    hangar(ctx)
    for (let i = -6; i <= 6; i++) {
      plate(ctx, -160, i * 30 - 4, 105, 9, '#44668a')
      plate(ctx, -160, i * 30 - 4, 105, 3, '#adc8c3')
    }
    for (const x of [-165, -57]) {
      plate(ctx, x, -201, 12, 405, '#aa603a')
      plate(ctx, x + 1, -201, 4, 405, '#ffd07a')
    }
    const y = -(movement?.[1] ?? 0) * 29
    robot(ctx, -106 + (movement?.[0] ?? 0) * 22, y + 34, 68, !movement)
    marker(ctx, [107, 0], 102, '#07182bd9')
    ring(ctx, [107, 0], 99, '#73bacc', 3)
    for (let i = 0; i < 36; i++) {
      const t = i * Math.PI / 18
      marker(ctx, [107 + Math.sin(t) * 90, Math.cos(t) * 90], i % 3 ? 1 : 2, '#fff1cb')
    }
    stroke(ctx, [[53, -96], [161, -96]], 8, gem[4])
    const end: Point = [107 - Math.sin(yaw) * 85, -Math.cos(yaw) * 85]
    trace(ctx, [[107, 0], end], gem[6], 1)
    demo.stats({ Vertical: movement?.[1] ?? 'Released', Side: movement?.[0].toFixed(2) ?? 0 })
  })
}
