import { fir } from '../../examples/geometry-canopy.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { alpine, hillside } from '../studies/alpine.js'
import { oval, wash } from '../studies/paint.js'
import { fitDiagram } from './light-drawing.js'
import { paintTree } from './tree-faces.js'

export default function canopy(demo: DemoContext) {
  const radius = demo.slider('Spread', 1, 3.2, 2.5, .1)
  const detail = demo.toggle('Eight sides', true)
  const orbit = demo.slider('Rotate', 0, 90, 25)
  still(demo, [radius, () => Number(detail()), orbit], (ctx, r, high, turn) => {
    fitDiagram(ctx)
    alpine(ctx)
    hillside(ctx, [[-284, 121], [-60, 132], [99, 120], [246, 139]],
      wash(ctx, 120, 195, '#ffefce', '#a8bed9', '#577299'))
    oval(ctx, [r * 25, 151], r * 42, 13, '#25395866')
    const geometry = fir(r, high ? 8 : 4)
    const a = turn * Math.PI / 180
    paintTree(ctx, geometry, i => {
      const [x, y, z] = geometry.positions.subarray(i, i + 3)
      const near = z * Math.cos(a) - x * Math.sin(a)
      return [38 * (x * Math.cos(a) + z * Math.sin(a)), 38 * (4 - y) + 10 * near, 38 * near + 10 * y]
    })
    demo.stats({ Triangles: geometry.positions.length / 9, Sides: high ? 8 : 4 })
  })
}
