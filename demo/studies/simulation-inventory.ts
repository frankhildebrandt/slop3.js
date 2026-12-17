import { pack } from '../../examples/simulation-inventory.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const itemsInput = demo.slider('Grain', 1, 36, 23)
  const costInput = demo.slider('Price', 1, 22, 6)
  still(demo, [itemsInput, costInput], (ctx, items, cost) => {
    fitDiagram(ctx)
    const bag = pack(items, cost)
    bag.slots.forEach((slot, i) => {
      const x = (i - 2.5) * 84
      plate(ctx, x - 38, -88, 76, 182, gem[0] + 'aa')
      if (!slot) return
      const flour = slot.id === 'flour'
      for (let j = 0; j < slot.count; j++) plate(ctx, x - 27, 62 - j * 27, 54, 22, flour ? gem[1] : gem[4])
      label(ctx, [x, 121], flour ? 'FLOUR' : String(slot.count))
    })
    label(ctx, [0, -127], bag.exchanged ? 'TRADE COMPLETE' : 'TRADE REJECTED', bag.exchanged ? gem[1] : gem[3])
    demo.stats({ Price: cost, Slots: bag.slots.filter(Boolean).length })
  })
}
