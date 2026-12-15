import { strata } from '../../examples/voxel-packing.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { board } from '../terrain/drawing.js'
import { gem } from './blocks.js'

export default function preview(demo: DemoContext) {
  const span = demo.slider('Run length', 1, 48, 13)
  const width = demo.slider('Width', 8, 32, 22)
  still(demo, [span, width], (ctx, span, width) => {
    const { cells, bytes } = strata(width, span)
    board(ctx, width, 12, (x, z) => gem[cells[x + z * width]])
    demo.stats({ Raw: cells.byteLength + ' B', Packed: bytes + ' B', Saved: Math.round(100 - bytes * 100 / cells.byteLength) + '%' })
  })
}
