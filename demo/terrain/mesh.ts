import { ridge } from '../../examples/terrain-mesh.js'
import { fitDiagram } from '../core/light-drawing.js'
import type { DemoContext } from '../context.js'
import type { Point } from '../drawing.js'
import { still } from '../still.js'
import { peaks, polygon, side } from './drawing.js'

export default function mesh(demo: DemoContext) {
  const relief = demo.slider('Refine above', 1, 16, 9), peak = demo.slider('Peak', 5, 34, 25)
  still(demo, [relief, peak], (ctx, threshold, lift) => {
    fitDiagram(ctx)
    const { positions, indices } = ridge(side, peaks(lift), threshold)
    const value = (i: number) => positions[3 * i + 1]
    const project = (i: number): Point => {
      const x = positions[i * 3], z = positions[i * 3 + 2]
      return [(x - z) * 16, (x + z - 16) * 8 - value(i) * 4.6 + 17]
    }
    const faces = []
    for (let i = 0; i < indices.length; i += 3) {
      const tri = Array.from(indices.subarray(i, i + 3))
      const depth = tri.reduce((d, k) => d + positions[k * 3] + positions[k * 3 + 2], 0)
      faces.push({ tri, depth })
    }
    for (const { tri } of faces.sort((a, b) => a.depth - b.depth)) {
      const h = tri.map(value).reduce((a, b) => a + b) / 3
      const tint = h > 17 ? '#fff2c8' : 'hsl(' + (207 - h * 3.6) + ' 64% ' + (34 + h * 1.9) + '%)'
      polygon(ctx, tri.map(project), tint, '#a5faffbb', 1.15)
    }
    demo.stats({ Triangles: faces.length, Vertices: positions.length / 3 })
  })
}
