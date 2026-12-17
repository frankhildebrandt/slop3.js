import { climbStairs } from '../../examples/physics-sweep.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { plate } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const distanceInput = demo.slider('Travel', 0, 4.7, 3.55, 0.05)
  const riseInput = demo.slider('Step height', 0.1, 0.7, 0.4, 0.05)
  still(demo, [distanceInput, riseInput], (ctx, distance, rise) => {
    fitDiagram(ctx)
    const step = climbStairs(distance, rise)
    for (let i = 0; i < 5; i++) {
      const y = 105 - rise * i * 78
      plate(ctx, i * 96 - 238, y, 92, 144 - y, gem[0])
      plate(ctx, i * 96 - 238, y, 92, 5, gem[2])
    }
    const at: Point = [-240 + step.feet[0] * 96, 86 - step.feet[1] * 78]
    const color = step.blocked ? gem[3] : gem[1]
    marker(ctx, at, 19, color)
    glow(ctx, [at[0] - 4, at[1] - 6], 21, color)
    demo.stats({ Position: step.feet[0].toFixed(2), Rise: step.climbed.toFixed(2), Blocked: Number(step.blocked) })
  })
}
