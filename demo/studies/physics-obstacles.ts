import { crossing } from '../../examples/physics-obstacles.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { freight } from './hangar.js'
import { grid, trace } from './scales.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('Crossing', -4, 4, 2.25, 0.05)
  const angleInput = demo.slider('Rotation', -1.6, 1.6, 0.65, 0.025)
  still(demo, [xInput, angleInput], (ctx, x, angle) => {
    fitDiagram(ctx)
    const { passage, free } = crossing(x, angle)
    grid(ctx)
    ctx.save()
    ctx.rotate(-angle)
    freight(ctx, [0, 0], 58, 174)
    ctx.restore()
    const ink = passage ? gem[1] : gem[3]
    trace(ctx, [[29 * x, -145], [29 * x, 145]], ink, 1)
    marker(ctx, [29 * x, 0], 14, '#0f1b3c')
    ctx.fillStyle = free ? gem[1] : gem[4]
    ctx.fillRect(x * 29 - 7.25, -7.25, 14.5, 14.5)
    demo.stats({ Midpoint: free ? 'Clear' : 'Inside', Route: passage ? 'Open' : 'Blocked' })
  })
}
