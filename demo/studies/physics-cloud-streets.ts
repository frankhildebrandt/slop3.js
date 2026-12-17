import { streets } from '../../examples/physics-cloud-streets.js'
import { hashAt } from 'slop3.js/terrain/noise'
import type { DemoContext } from '../context.js'
import type { Point } from '../drawing.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { atlas, waypoint } from './atlas.js'
import { oval, wash } from './paint.js'
import { gem } from './blocks.js'

export default function preview(demo: DemoContext) {
  const headingInput = demo.slider('Wind direction', -3.1, 3.1, .45, .05)
  const heatingInput = demo.slider('Heating', 0, 1, .83, .01)
  still(demo, [headingInput, heatingInput], (ctx, heading, heating) => {
    fitDiagram(ctx)
    const rows = streets(heading, heating)
    atlas(ctx)
    for (const { x, z, east, south, lift } of rows) {
      const p: Point = [x * .31, z * .176]
      for (let i = -7; i <= 7; i++) {
        const u = p[0] + east * 8.6 * i, v = p[1] + south * 5.3 * i
        const r = (7 + lift) * (.57 + hashAt(i, x, z, 27)) * (1 - .053 * Math.abs(i))
        oval(ctx, [u + 6, v + 12], 1.4 * r, .8 * r, '#0a163332')
        oval(ctx, [u, v], 1.3 * r, .75 * r, wash(ctx, v - .71 * r, v + .72 * r, '#fff6dbed', '#c4e6ffe5', '#637299bd'))
      }
    }
    for (const { x, z, east, south, lift } of rows) {
      const u = x * .31, v = z * .176
      stroke(ctx, [[u, v], [u + east * lift * 9, v + south * lift * 5.1]], 3, '#0b466a')
      waypoint(ctx, [u, v], gem[4])
    }
    demo.stats({ Rows: rows.length, 'Peak lift': Math.max(0, ...rows.map(v => v.lift)).toFixed(2) })
  })
}
