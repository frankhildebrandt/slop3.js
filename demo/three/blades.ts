import { reed } from '../../examples/three-blades.js'
import type { DemoContext } from '../context.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import type { Point } from '../drawing.js'
import { still } from '../still.js'
import { turf } from '../studies/glen.js'
import { oval } from '../studies/paint.js'
import { polygon } from '../terrain/drawing.js'

export default function blades(demo: DemoContext) {
  const segments = demo.slider('Segments', 1, 16, 5), bend = demo.slider('Bend', -1, 1, .73, .01)
  still(demo, [segments, bend], (ctx, count, sway) => {
    fitDiagram(ctx)
    turf(ctx, 5, 86, 136)
    const blade = reed(count, 1.55)
    const pos = blade.getAttribute('position'), shape = blade.getAttribute('grassShape')
    for (const origin of [-172, -86, 0, 86, 172]) {
      const factor = origin === 0 ? 1 : .6 - Math.abs(origin) * .0013
      const at = (i: number): Point => {
        const t = pos.getY(i), w = pos.getX(i) * shape.getZ(0) * 295
        const x = w + 110 * sway * t * t
        return [origin + factor * x, 150 - shape.getX(0) * t * factor * 199]
      }
      oval(ctx, [origin, 150], 42 * factor, 6 * factor, '#0a271e99')
      const indices = blade.index!.array
      for (let i = 0; i < indices.length; i += 3) {
        const points = [at(indices[i]), at(indices[i + 1]), at(indices[i + 2])]
        const t = i / indices.length
        const color = 'hsl(' + (162 - 95 * t) + ' 67% ' + (36 + 32 * t + (i % 6 ? 4 : -5)) + '%)'
        polygon(ctx, points, color, '#133553', 1.4)
      }
      for (let i = 0; i < pos.count; i++) marker(ctx, at(i), 3.2 * factor, '#ffefa6')
    }
    demo.stats({ Vertices: pos.count, Triangles: blade.index!.count / 3 })
    blade.dispose()
  })
}
