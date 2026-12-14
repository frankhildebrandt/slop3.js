import { wrap } from '../../examples/geometry-silhouette.js'
import type { DemoContext } from '../context.js'
import { path, type Point } from '../drawing.js'
import { belowStats, still } from '../still.js'

function cloud(samples: number) {
  return Array.from({ length: samples }, (_, i) => {
    const t = i / (samples - 1), y = 2 * t - 1, a = i * 2.4
    const radius = .33 + .42 * Math.sin(Math.PI * t) ** 3 + .26 * Math.cos(7 * t)
    return [Math.cos(a) * radius + .12 * Math.sin(4 * y), y, Math.sin(a) * radius]
  })
}

export default function silhouette(demo: DemoContext) {
  const samples = demo.slider('Samples', 60, 1800, 860), fit = demo.slider('Clearance', 0, 40, 10)
  const slices = demo.slider('Sections', 3, 36, 19)
  still(demo, [samples, fit, slices], (ctx, count, space, n) => {
    belowStats(ctx)
    const points = cloud(count)
    const rows = wrap(points, Array.from({ length: n }, (_, i) => 2 * i / (n - 1) - 1), space / 100)
    const project = (x: number, y: number, z: number): Point => [x * 168, -y * 156 - z * 35]
    const draw = (half: number) => {
      for (const { x, y, z, width, depth } of rows) {
        path(ctx, Array.from({ length: 65 }, (_, j) => {
          const a = half + j * Math.PI / 64
          return project(x + width * .5 * Math.cos(a), y, z + depth * .5 * Math.sin(a))
        }))
        ctx.strokeStyle = half ? '#8ef5ff' : '#549fe49c'
        ctx.lineWidth = half ? 1.6 : 1
        ctx.stroke()
      }
    }
    draw(0)
    for (const [x, y, z] of points) {
      const [cx, cy] = project(x, y, z)
      ctx.fillStyle = z < 0 ? '#ffc66e' : '#ed735787'
      ctx.fillRect(cx - 1.25, cy - 1.25, 2.5, 2.5)
    }
    draw(Math.PI)
    demo.stats({ Samples: points.length, Sections: rows.length, Clearance: space / 100 })
  })
}
