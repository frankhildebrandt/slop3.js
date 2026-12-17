import { vault } from '../../examples/physics-ledge.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { hangar, platform } from './hangar.js'
import { robot } from './robot.js'
import { trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const timeInput = demo.slider('Time (s)', 0, 0.45, 0.29, 0.01)
  const heightInput = demo.slider('Ledge', 0.8, 2.25, 1.6, 0.05)
  still(demo, [timeInput, heightInput], (ctx, time, height) => {
    fitDiagram(ctx)
    const pose = vault(height, time)
    hangar(ctx)
    platform(ctx, -640, 118, 1280)
    platform(ctx, -58, 118 - height * 105, 710)
    const x = (horizontal: number) => (horizontal - 1) * 280 - 58
    const path: Point[] = []
    for (let i = 0; i <= 42; i++) {
      const p = vault(height, i / 100)
      if (p) path.push([x(p.horizontal), 86 - p.y * 105])
    }
    trace(ctx, path, '#adefff')
    robot(ctx, x(pose?.horizontal ?? .8), 118 - (pose?.y ?? 0) * 105, 64, !pose)
    demo.stats({ Move: !pose ? 'Unavailable' : pose.finished ? 'Landed' : 'Climbing', Height: pose?.y.toFixed(2) ?? 0 })
  })
}
