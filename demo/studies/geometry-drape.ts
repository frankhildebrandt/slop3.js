import { decal } from '../../examples/geometry-drape.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { polygon } from '../terrain/drawing.js'
import { gem } from './blocks.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const offset = demo.slider('Offset', -.9, .9, -.06, .01)
  const height = demo.slider('Lift', 0, .65, .07, .01)
  still(demo, [offset, height], (ctx, center, lift) => {
    fitDiagram(ctx)
    const xy = (x: number, y: number, z: number): Point => [155 * x - 56 * z, 64 - y * 94 - z * 87 + 17 * x]
    for (const [left, right, color] of [[-1, 0, gem[0]], [0, 1, gem[2]]] as const) {
      const corners = [left, right, right, left].map((x, i) => xy(x, i < 2 ? -1 : 1, 1 - Math.abs(x)))
      polygon(ctx, corners, color, gem[6], 2)
    }
    const { points, triangles } = decal(center, lift)
    const verts: Point[] = []
    for (let k = 0; k < points.length; k += 3) verts.push(xy(points[k], points[k + 1], points[k + 2]))
    for (let k = 0; k < triangles.length; k += 4) {
      const face = triangles.slice(k, k + 3).map(i => verts[i])
      polygon(ctx, face, gem[4], '#763931', 1.4)
    }
    demo.stats({ Fragments: triangles.length / 4, Lift: lift })
  })
}
