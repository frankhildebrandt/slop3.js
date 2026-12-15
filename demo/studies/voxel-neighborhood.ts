import { mosaic } from '../../examples/voxel-neighborhood.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { board } from '../terrain/drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const missing = demo.slider('Missing neighbor', 0, 7, 2)
  const size = demo.slider('Side', 2, 7, 4)
  still(demo, [missing, size], (ctx, missing, size) => {
    const read = mosaic(size, missing)
    const at = board(ctx, 3 * size, 3 * size, (x,z) => {
      const id = read(x - size, 0, z - size)
      return id === 9 ? gem[4] : id ? 'hsl(' + (137 + 19 * id) + ' 66% 61%)' : '#1a2b48'
    })
    for (let z = -1; z <= 1; z++) for (let x = -1; x <= 1; x++) {
      const id = read(x * size, 0, z * size)
      label(ctx, at((x + 1.5) * size, (z + 1.5) * size), id ? String(id) : '×', id ? '#102549' : '#efb6c3', 22)
    }
    demo.stats({ Cells: size ** 2 * 9, Neighbors: 7 })
  })
}
