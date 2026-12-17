import { glide } from '../../examples/physics-glider.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { polygon } from '../terrain/drawing.js'
import { grid, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const turnInput = demo.slider('Turn', -1, 1, 0.6, 0.05)
  const pitchInput = demo.slider('Pitch', -0.7, 0.45, -0.08, 0.01)
  still(demo, [turnInput, pitchInput], (ctx, turn, pitch) => {
    fitDiagram(ctx)
    const points = glide(pitch, turn)
    const scale = 426 / Math.max(50, ...points.map(([x, , z]) => Math.hypot(x, z)))
    const track: Point[] = points.map(([x, y, z]) => [-205 - z * scale, x * scale * .35 + (30 - y) * 3])
    grid(ctx)
    trace(ctx, track, gem[1])
    const [x, y] = track.at(-1)!
    ctx.translate(x, y)
    const prev = track.at(-2)!
    ctx.rotate(Math.atan2(y - prev[1], x - prev[0]))
    polygon(ctx, [[19, 0], [-17, -31], [-9, 0], [-17, 31]], gem[4])
    stroke(ctx, [[-7, 0], [15, 0]], 3, '#fff4bd')
    demo.stats({ Altitude: points.at(-1)![1].toFixed(1), Seconds: 3 })
  })
}
