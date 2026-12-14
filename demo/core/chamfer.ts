import { gem } from '../../examples/geometry-chamfer.js'
import type { DemoContext } from '../context.js'
import { belowStats, still } from '../still.js'
import { drawSections } from './section-mesh.js'

export default function chamfer(demo: DemoContext) {
  const cut = demo.slider('Corner cut', 0, 97, 55), base = demo.slider('Base %', 22, 125, 59)
  const yaw = demo.slider('Rotation', -90, 90, 31)
  still(demo, [cut, base, yaw], (ctx, bevel, taper, angle) => {
    belowStats(ctx)
    const points = gem(bevel, taper / 100), triangles = []
    for (let i = 0; i < points.length / 3; i += 3) {
      const cap = i % 12 >= 6
      triangles.push(i, i + 1, i + 2, cap ? 0 : 1 + Math.floor(i / 12) % 2)
    }
    drawSections(ctx, { points, triangles }, [172, 219, 194], true, angle * Math.PI / 180, true)
    demo.stats({ Faces: triangles.length / 4, Bevel: bevel, Taper: taper / 100 })
  })
}
