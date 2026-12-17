import { climbStairs } from '../../examples/physics-sweep.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { hangar, platform } from './hangar.js'
import { robot } from './robot.js'

export default function preview(demo: DemoContext) {
  const distanceInput = demo.slider('Travel', 0, 4.7, 3.55, 0.05)
  const riseInput = demo.slider('Step height', 0.1, 0.7, 0.4, 0.05)
  still(demo, [distanceInput, riseInput], (ctx, distance, rise) => {
    fitDiagram(ctx)
    const step = climbStairs(distance, rise)
    hangar(ctx)
    platform(ctx, -640, 111, 400)
    for (let i = 0; i < 5; i++) platform(ctx, i * 96 - 240, 111 - rise * i * 78, i === 4 ? 520 : 96)
    const x = step.feet[0] * 96 - 240
    robot(ctx, x, 111 - step.feet[1] * 78, 64, step.blocked)
    demo.stats({ Position: step.feet[0].toFixed(2), Rise: step.climbed.toFixed(2), Blocked: Number(step.blocked) })
  })
}
