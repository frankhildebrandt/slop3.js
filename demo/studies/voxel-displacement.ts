import { displace } from '../../examples/voxel-displacement.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const depthInput = demo.slider('Depth', 1, 10, 6)
  const amountInput = demo.slider('Displace', 1, 52, 20)
  still(demo, [depthInput, amountInput], (ctx, depth, amount) => {
    fitDiagram(ctx)
    const moves = displace(depth, amount)
    for (let y = 0; y < 10; y++) {
      const top = 96 - 27 * y
      for (const x of [-124, 124]) {
        plate(ctx, x - 68, top, 136, 25, gem[0])
        const level = y < depth ? 16 : x < 0 ? 0 : moves?.find(v => v.cell[1] === y)?.level ?? 0
        if (level > 0) plate(ctx, x - 68, top + 25 - level * 1.56, 136, level * 1.56, y < depth ? gem[2] : gem[1])
      }
    }
    label(ctx, [-124, 148], 'BEFORE')
    label(ctx, [124, 148], moves ? 'TRANSFER' : 'BLOCKED', moves ? gem[1] : gem[3])
    demo.stats({ Inflow: amount, Writes: moves?.length ?? 0 })
  })
}
