import { workerTiles } from '../../examples/render-residency.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, tile } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const shift = demo.slider('Shift', 0, 8, 3)
  const edit = demo.slider('Edited key', 0, 15, 6)
  still(demo, [shift, edit], (ctx, shift, edit) => {
    fitDiagram(ctx)
    const { worker, sent } = workerTiles(shift, edit)
    label(ctx, [0, -117], 'Previous worker set', gem[6])
    for (let i = 0; i < 16; i++) {
      const x = (i - 7.5) * 31
      if (i < 8) tile(ctx, [x, -70], 26, gem[2])
      const fresh = sent.some(([key]) => key === i)
      if (worker.has(i)) {
        const ink = fresh ? gem[4] : gem[1]
        tile(ctx, [x, 70], 26, ink)
        if (worker.get(i)) marker(ctx, [x, 70], 5, '#121942')
        stroke(ctx, [[x, -46], [x, 46]], 3, ink + '85')
        marker(ctx, [x, 30], 5, ink)
      }
      label(ctx, [x, 0], String(i), worker.has(i) ? '#ffffff' : '#7086a7', 13)
    }
    label(ctx, [0, 119], 'Retained in mint  /  sent in amber', gem[4])
    demo.stats({ Transfers: sent.length, Resident: worker.size })
  })
}
