import { slice } from '../../examples/voxel-column-window.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, ring, tile } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const origin = demo.slider('Window X', -11, 4, -5)
  const size = demo.slider('Column side', 2, 7, 4)
  still(demo, [origin, size], (ctx, origin, size) => {
    fitDiagram(ctx)
    const read = slice(origin, size)
    for (let z = -4; z < 10; z++) for (let x = origin - 1; x < origin + 13; x++) {
      const cell = read(x, 0, z)
      const p: Point = [(x - origin - 5.5) * 23, (z - 2.5) * 23]
      if (cell.column === undefined) ring(ctx, p, 4, gem[0])
      else {
        tile(ctx, p, 20, gem[cell.column + 1])
        if (!cell.x && !cell.z) marker(ctx, p, 4, '#0b1b3c')
      }
    }
    demo.stats({ Origin: origin + ', -3', Side: size })
  })
}
