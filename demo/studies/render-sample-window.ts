import { moveGrid } from '../../examples/render-sample-window.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, ring, tile } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const east = demo.slider('East', -5, 5, 3)
  const south = demo.slider('South', -5, 5, -2)
  still(demo, [east, south], (ctx, east, south) => {
    fitDiagram(ctx)
    const area = moveGrid(east, south)
    const dx = area?.dx ?? 0, dz = area?.dz ?? 0
    let shared = 0
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
      tile(ctx, [x * 20 - dx * 10, y * 20 - dz * 10], 17, gem[0])
    }
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
      const reuse = Math.abs(x + dx) <= 4 && Math.abs(y + dz) <= 4
      if (reuse) shared++
      tile(ctx, [x * 20 + dx * 10, y * 20 + dz * 10], 17, reuse ? gem[1] : gem[4])
    }
    ring(ctx, [east * 20 - dx * 10, south * 20 - dz * 10], 7, '#102444', 4)
    label(ctx, [0, 156], area ? 'Amber cells need samples' : 'Inside margin', gem[4])
    demo.stats({ Reused: shared, Fresh: 81 - shared })
  })
}
