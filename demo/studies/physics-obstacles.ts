import { crossing } from '../../examples/physics-obstacles.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid, plate, trace } from './scales.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('Crossing', -4, 4, 2.25, 0.05)
  const angleInput = demo.slider('Rotation', -1.6, 1.6, 0.65, 0.025)
  still(demo, [xInput, angleInput], (ctx, x, angle) => {
    fitDiagram(ctx)
    const { passage, free } = crossing(x, angle)
    grid(ctx)
    ctx.save()
    ctx.rotate(-angle)
    plate(ctx, -29, -87, 58, 174, gem[2])
    plate(ctx, -25, -83, 50, 30, gem[6])
    ctx.restore()
    const ink = passage ? gem[1] : gem[3]
    trace(ctx, [[29 * x, -145], [29 * x, 145]], ink, 1)
    marker(ctx, [29 * x, 0], 11, free ? gem[1] : gem[4])
    demo.stats({ Midpoint: free ? 'Clear' : 'Inside', Route: passage ? 'Open' : 'Blocked' })
  })
}
