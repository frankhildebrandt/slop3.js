import { shoreline } from '../../examples/terrain-ring.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { board } from './drawing.js'

export default function ringDemo(demo: DemoContext) {
  const position = demo.slider('Center', 0, 20, 8), radius = demo.slider('Radius', 1, 7, 4)
  const width = 21, rows = 13
  const rim = shoreline(width, rows)
  still(demo, [position, radius], (ctx, x, r) => {
    const cells = Uint8Array.from({ length: width * rows }, (_, i) =>
      Number(Math.hypot(i % width - x, Math.floor(i / width) - 6) <= r))
    const joins = rim(cells)
    board(ctx, width, rows, (u, v) => {
      const i = u + v * width, edges = joins.get(i)
      if (cells[i]) return '#3ee0c4'
      if (edges === undefined) return '#1e3d62'
      return edges ? '#ffa65d' : '#ffe99a'
    })
    const corners = Array.from(joins.values()).filter(n => !n).length
    demo.stats({ Joins: joins.size, 'Corners only': corners })
  })
}
