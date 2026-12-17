import { stock } from '../../examples/simulation-balance.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { bars } from './scales.js'

export default function preview(demo: DemoContext) {
  const deliveryInput = demo.slider('Deposit', 0, 86, 44)
  const orderInput = demo.slider('Spend', 0, 100, 21)
  still(demo, [deliveryInput, orderInput], (ctx, delivery, order) => {
    fitDiagram(ctx)
    const result = stock(delivery, order)
    bars(ctx, [35, delivery, order, result.remaining], 100,
      [gem[5], result.accepted ? gem[6] : gem[3], result.shipped ? gem[4] : gem[3], gem[1]])
    for (const [i, name] of ['START', 'CREDIT', 'DEBIT', 'BALANCE'].entries()) label(ctx, [(i - 1.5) * 120, 146], name)
    demo.stats({ Credit: result.accepted ? 'OK' : 'Rejected', Debit: result.shipped ? 'OK' : 'Rejected' })
  })
}
