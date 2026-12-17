import { compact } from '../../examples/simulation-stack-order.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const pinnedInput = demo.slider('Keep first', 0, 8, 2)
  const sizeInput = demo.slider('Stack limit', 1, 4, 3)
  still(demo, [pinnedInput, sizeInput], (ctx, pinned, size) => {
    fitDiagram(ctx)
    const result = compact(pinned, size)
    result.forEach((slot, i) => {
      const x = (i % 5 - 2) * 101, y = (Math.floor(i / 5) - .5) * 133
      plate(ctx, x - 44, y - 53, 88, 106, i < pinned ? gem[4] : gem[0])
      plate(ctx, x - 40, y - 49, 80, 98, '#10243f')
      for (let k = 0; k < size; k++) plate(ctx, x - 31, y + 19 - 22 * k, 62, 18, '#2b4265')
      if (slot) for (let j = 0; j < slot.count; j++) plate(ctx, x - 31, y + 19 - 22 * j, 62, 18, gem[slot.id])
    })
    demo.stats({ Reserved: pinned, Free: result.filter(v => !v).length })
  })
}
