import { truss } from '../../examples/three-spans.js'
import type { DemoContext } from '../context.js'
import { belowStats, still } from '../still.js'
import { solid } from './solid.js'

export default function spans(demo: DemoContext) {
  const ridge = demo.slider('Height', 48, 248, 209), radius = demo.slider('Rod radius', 3, 16, 8)
  const yaw = demo.slider('Rotation', -54, 54, 24)
  still(demo, [ridge, radius, yaw], (ctx, height, r, turn) => {
    belowStats(ctx)
    const parts = truss(height, r)
    const count = solid(ctx, parts, [190, 195, 200, 38, 38, 38], turn * Math.PI / 180)
    for (const part of parts) part.dispose()
    demo.stats({ Beams: 3, Braces: 3, Triangles: count })
  })
}
