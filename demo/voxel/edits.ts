import { pathTiles } from '../../examples/voxel-edits.js'
import type { DemoContext } from '../context.js'
import { stroke } from '../core/route-drawing.js'
import { still } from '../still.js'
import { board } from '../terrain/drawing.js'

export default function edits(demo: DemoContext) {
  const row = demo.slider('Remove row', 0, 11, 5), size = demo.slider('Tile size', 2, 8, 6)
  still(demo, [row, size], (ctx, path, span) => {
    const { tiles, dirty } = pathTiles(span, path)
    const key = (x: number, z: number) => [Math.floor(x / span), 0, Math.floor(z / span)].join(',')
    const id = key(12, path)
    const selected = tiles.get(id)!
    const payload = tiles.payload(selected)
    const present = new Set<number>()
    for (let i = 0; i < payload.length; i += 2) present.add(payload[i])
    const at = board(ctx, 24, 12, (x, z) => {
      const address = x + z * 24, tile = key(x, z)
      if (!tiles.get(tile)?.cells.has(address)) return '#061329'
      if (tile === id) return '#39d5c8'
      if (present.has(address)) return '#ffcd73'
      return dirty.has(tile) ? '#337da5' : '#223f62'
    })
    for (let x = span; x < 24; x += span) stroke(ctx, [at(x, 0), at(x, 12)], 1.6, '#95bfee')
    for (let z = span; z < 12; z += span) stroke(ctx, [at(0, z), at(24, z)], 1.6, '#95bfee')
    demo.stats({ Dirty: dirty.size, Cells: selected.cells.size, Border: present.size - selected.cells.size })
  })
}
