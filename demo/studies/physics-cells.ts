import { headroom } from '../../examples/physics-cells.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { hangar, platform, freight } from './hangar.js'
import { robot } from './robot.js'
import { stroke } from '../core/route-drawing.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('Body position', 0.5, 4.5, 1.35, 0.05)
  const heightInput = demo.slider('Height', 0.7, 2.4, 1.85, 0.05)
  still(demo, [xInput, heightInput], (ctx, x, height) => {
    fitDiagram(ctx)
    const { box, blocked } = headroom(x, height)
    hangar(ctx)
    platform(ctx, -510, 104, 1020)
    for (const x of [-32, 32]) stroke(ctx, [[x, -278], [x, -80]], 6, '#14243b')
    freight(ctx, [0, -57], 92, 46)
    const u = box[0][0] * 92 - 230, y = 104 - box[1][1] * 92
    robot(ctx, u + 27.6, 104, 104 - y, blocked)
    ctx.strokeStyle = blocked ? '#ff636e' : '#57eee0'
    ctx.lineWidth = 2.4
    ctx.setLineDash([6, 4])
    ctx.strokeRect(u, y, 55.2, 104 - y)
    demo.stats({ Contact: blocked ? 'blocked' : 'clear', Ceiling: 1.5 })
  })
}
