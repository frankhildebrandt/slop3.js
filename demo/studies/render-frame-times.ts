import { profile } from '../../examples/render-frame-times.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const simulationInput = demo.slider('Logic (ms)', 1, 24, 5)
  const renderingInput = demo.slider('Drawing (ms)', 2, 32, 14)
  still(demo, [simulationInput, renderingInput], (ctx, simulation, rendering) => {
    fitDiagram(ctx)
    const stats = profile(simulation, rendering)
    const phases = stats?.phases ?? [simulation, rendering]
    let offset = -243
    for (const [i, name] of ['LOGIC', 'DRAW', 'IDLE'].entries()) {
      const duration = phases[i] ?? stats?.idle ?? 3
      const w = duration * 8
      const color = [gem[5], gem[6], gem[4]][i]
      plate(ctx, offset, -42, w - 1, 84, color)
      label(ctx, [(i - 1) * 135, 101], name, color)
      offset += w
    }
    stroke(ctx, [[-115, -89], [-115, 64]], 3, '#ecfaff')
    label(ctx, [-115, -116], '16 ms')
    demo.stats({ Budget: stats ? 'Exceeded' : 'Within', 'CPU (ms)': simulation + rendering })
  })
}
