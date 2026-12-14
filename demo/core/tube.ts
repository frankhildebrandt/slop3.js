import { bentTube } from '../../examples/geometry-tube.js'
import type { DemoContext } from '../context.js'
import { belowStats, still } from '../still.js'
import { drawSections } from './section-mesh.js'

export default function tube(demo: DemoContext) {
  const bend = demo.slider('Bend', 0, 95, 65), sides = demo.slider('Sides', 4, 32, 12)
  const turn = demo.slider('Spin', -160, 160, 12)
  still(demo, [bend, sides, turn], (ctx, curve, n, yaw) => {
    belowStats(ctx)
    const { positions, indices, uvs, seams } = bentTube(curve / 100, n)
    const triangles: number[] = []
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i], u = uvs[2 * a], v = uvs[2 * a + 1]
      const stripe = u === 0 ? 2 : Math.floor(10 * v + 3 * u) % 2
      triangles.push(a, indices[i + 1], indices[i + 2], stripe)
    }
    ctx.rotate(.6)
    drawSections(ctx, { points: positions.map(p => p * 173), triangles }, [186, 222, 36], false, yaw * Math.PI / 180)
    demo.stats({ Seams: seams.length / 2, Vertices: positions.length / 3, Triangles: indices.length / 3 })
  })
}
