import { rails } from '../../examples/geometry-offset-curve.js'
import type { DemoContext } from '../context.js'
import type { Point } from '../drawing.js'
import { belowStats, still } from '../still.js'
import { stroke } from './route-drawing.js'

const project = ([x, y, z]: number[]): Point => [x * .94 + z * .18, .61 * z - .76 * y]

export default function offsetCurve(demo: DemoContext) {
  const gauge = demo.slider('Gauge', 25, 98, 61), rise = demo.slider('Climb', 0, 159, 79)
  const shift = demo.slider('Bend', -115, 115, 96)
  still(demo, [gauge, rise, shift], (ctx, width, climb, bend) => {
    belowStats(ctx)
    const rows = rails(width, climb, bend)
    for (const { tie } of rows.filter((_, i) => i % 2 === 0)) {
      const edge = tie.map(project)
      stroke(ctx, edge.map(([x, y]) => [x, y + 7]), 12, '#723942')
      stroke(ctx, edge, 10, '#f0a260')
    }
    for (const side of ['left', 'right'] as const) {
      const rail = rows.map(row => project(row[side]))
      stroke(ctx, rail, 10, '#233653')
      stroke(ctx, rail, 6, '#67d7f6')
      stroke(ctx, rail.map(([x, y]) => [x, y - 2]), 2, '#e6ffff')
    }
    demo.stats({ Sections: rows.length, Gauge: width, Rise: climb })
  })
}
