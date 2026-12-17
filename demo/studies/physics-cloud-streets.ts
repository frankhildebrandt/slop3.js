import { streets } from '../../examples/physics-cloud-streets.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const headingInput = demo.slider('Wind direction', -3.1, 3.1, 0.45, 0.05)
  const heatingInput = demo.slider('Heating', 0, 1, 0.83, 0.01)
  still(demo, [headingInput, heatingInput], (ctx, heading, heating) => {
    fitDiagram(ctx)
    const rows = streets(heading, heating)
    grid(ctx)
    for (const row of rows) {
      const { x, z, east, south, lift } = row
      const p: Point = [x * .325, z * .177]
      const ink = row.ceiling > 500 ? gem[6] : gem[5]
      for (let i = -5; i <= 5; i++) {
        const at: Point = [p[0] + east * 14 * i, p[1] + south * 9 * i]
        marker(ctx, at, 6 + lift * (1.3 + .8 * Math.cos(i * 5 + x)), ink + '52')
      }
      glow(ctx, p, 12 + lift * 4, ink)
    }
    demo.stats({ Rows: rows.length, 'Peak lift': Math.max(0, ...rows.map(v => v.lift)).toFixed(2) })
  })
}
