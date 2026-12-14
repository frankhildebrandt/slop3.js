import { grassStride } from 'slop3.js/terrain/grass'
import { meadow } from '../../examples/terrain-grass.js'
import type { DemoContext } from '../context.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { still } from '../still.js'
import { polygon } from './drawing.js'

export default function grass(demo: DemoContext) {
  const count = demo.slider('Blades per cell', 2, 40, 24), vigor = demo.slider('Vigor', 0, 1, .67, .01)
  still(demo, [count, vigor], (ctx, n, strength) => {
    fitDiagram(ctx)
    const rows = meadow(n, strength)
    for (let i = 0; i < 6; i++) {
      const x = i * 90 - 270
      stroke(ctx, [[x, 118], [x + 87, 118]], 4, '#5e8cb6')
    }
    for (let i = 0; i < rows.length; i += grassStride) {
      const [px, , z, height, angle, half] = rows.subarray(i, i + grassStride)
      const x = (px - 3) * 90, y = z * 36 + 71, wind = Math.cos(angle) * 26
      const width = half * 175
      const color = 'hsl(' + (135 + 31 * z) + ' 70% ' + (31 + 31 * z) + '%)'
      polygon(ctx, [[x - width, y], [x + wind, y - height * 455], [x + width, y]], color, '#0b333c', .65)
      marker(ctx, [x, y], 2.5, '#ffe095')
    }
    demo.stats({ Blades: rows.length / grassStride, Floats: rows.length })
  })
}
