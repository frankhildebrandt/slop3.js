import { fir } from '../../examples/geometry-canopy.js'
import type { DemoContext } from '../context.js'
import type { Point } from '../drawing.js'
import { polygon } from '../terrain/drawing.js'
import { still } from '../still.js'
import { fitDiagram } from './light-drawing.js'

export default function canopy(demo: DemoContext) {
  const radius = demo.slider('Spread', 1, 3.2, 2.5, .1)
  const detail = demo.toggle('Eight sides', true)
  const orbit = demo.slider('Rotate', 0, 90, 25)
  still(demo, [radius, () => Number(detail()), orbit], (ctx, r, high, turn) => {
    fitDiagram(ctx)
    const { positions, colors } = fir(r, high ? 8 : 4)
    const a = turn * Math.PI / 180
    const faces = []
    for (let i = 0; i < positions.length; i += 9) {
      const points: Point[] = []
      let depth = 0
      for (let j = i; j < i + 9; j += 3) {
        const [x, y, z] = positions.subarray(j, j + 3)
        const near = z * Math.cos(a) - x * Math.sin(a)
        depth += near + y * .28
        points.push([39 * (x * Math.cos(a) + z * Math.sin(a)), 39 * (4 - y) + 10 * near])
      }
      const light = 189 + 43 * Math.sin(i + a)
      const rgb = [...colors.subarray(i, i + 3)].map(c => Math.round(c * light))
      faces.push({ points, depth, ink: 'rgb(' + rgb.join(',') + ')' })
    }
    for (const face of faces.sort((a, b) => a.depth - b.depth)) polygon(ctx, face.points, face.ink, '#c9fff37a')
    demo.stats({ Triangles: faces.length, Sides: high ? 8 : 4 })
  })
}
