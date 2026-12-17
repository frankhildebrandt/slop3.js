import { vault } from '../../examples/physics-ledge.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { plate, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const timeInput = demo.slider('Time (s)', 0, 0.45, 0.29, 0.01)
  const heightInput = demo.slider('Ledge', 0.8, 2.25, 1.6, 0.05)
  still(demo, [timeInput, heightInput], (ctx, time, height) => {
    fitDiagram(ctx)
    const pose = vault(height, time)
    const y = 114 - height * 105
    plate(ctx, -247, 114, 494, 25, gem[0])
    plate(ctx, -58, y, 305, 116 - y, gem[2])
    plate(ctx, -58, y, 305, 6, gem[6])
    const path: Point[] = []
    for (let i = 0; i <= 42; i++) {
      const p = vault(height, i / 100)
      if (p) path.push([p.horizontal * 280 - 355, 93 - p.y * 105])
    }
    trace(ctx, path, gem[5])
    const point: Point = pose ? [pose.horizontal * 280 - 355, 93 - pose.y * 105] : [-130, 93]
    marker(ctx, point, 16, pose ? gem[1] : gem[3])
    glow(ctx, point, 32, pose ? gem[1] : gem[3])
    demo.stats({ Move: !pose ? 'Unavailable' : pose.finished ? 'Landed' : 'Climbing', Height: pose?.y.toFixed(2) ?? 0 })
  })
}
