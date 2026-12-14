import { sail } from '../../examples/geometry-subdivide.js'
import type { DemoContext } from '../context.js'
import { path } from '../drawing.js'
import { belowStats, still } from '../still.js'

export default function subdivide(demo: DemoContext) {
  const span = demo.slider('Max span', 7, 100, 24), wind = demo.slider('Billow', 0, 100, 75)
  const yaw = demo.slider('View', -35, 60, 32)
  still(demo, [span, wind, yaw], (ctx, step, pull, turn) => {
    belowStats(ctx)
    const faces = sail(step / 100), angle = turn * Math.PI / 180
    ctx.translate(-128, -7)
    ctx.lineCap = 'round'
    for (let j = 0; j < 4; j++) {
      ctx.lineWidth = 2
      ctx.strokeStyle = j ? '#499cc8' : '#86effc'
      path(ctx, Array.from({ length: 95 }, (_, i) => [i * 5 - 106, 157 + 9 * j + 4 * Math.sin(.32 * i + j)]))
      ctx.stroke()
    }
    path(ctx, [[0, -170], [0, 147]])
    ctx.strokeStyle = '#fdb864'
    ctx.lineWidth = 5
    ctx.stroke()
    for (const face of faces) {
      path(ctx, face.map(([x, y]) => {
        const bulge = Math.sin((x + 1) * Math.PI / 2) * pull
        return [7 + (x + 1) * 158 * Math.cos(angle) + bulge * Math.sin(angle), -y * 143 - bulge * .2 - 12]
      }))
      ctx.closePath()
      const u = (face[0][0] + face[1][0] + face[2][0]) / 3
      ctx.fillStyle = `hsl(${200 + 26 * u} 80% ${58 - 22 * u + 5 * Math.cos(20 * u)}%)`
      ctx.fill()
      ctx.lineWidth = 1
      ctx.strokeStyle = '#cffcffbd'
      ctx.stroke()
    }
    path(ctx, [[-31, 133], [316, 105], [260, 155], [0, 155]])
    ctx.fillStyle = '#ea7850'
    ctx.fill()
    demo.stats({ Triangles: faces.length, Span: step / 100 })
  })
}
