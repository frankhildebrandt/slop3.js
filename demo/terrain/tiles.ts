import { rebuild } from '../../examples/terrain-tiles.js'
import { stroke } from '../core/route-drawing.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { board } from './drawing.js'

export default function tiles(demo: DemoContext) {
  const age = demo.slider('Frame', 1, 26, 8), limit = demo.slider('Operations', 4, 55, 19)
  const size = demo.slider('Tile size', 2, 7, 4)
  const width = 20, rows = 13
  still(demo, [age, limit, size], (ctx, frame, budget, span) => {
    const advance = rebuild(width, rows, span)
    for (let n = 1; n < frame; n++) advance(budget)
    const prior = new Set(advance(0))
    const visible = advance(budget)
    const at = board(ctx, width, rows, (x, z) => {
      const i = x + z * width
      return prior.has(i) ? '#2fc3bc' : visible.has(i) ? '#ffd07c' : '#1e3d62'
    })
    for (let x = span; x < width; x += span) stroke(ctx, [at(x, 0), at(x, rows)], 2, '#82b2f2')
    for (let y = span; y < rows; y += span) stroke(ctx, [at(0, y), at(width, y)], 2, '#82b2f2')
    demo.stats({ Published: visible.size + ' / ' + width * rows, New: visible.size - prior.size })
  })
}
