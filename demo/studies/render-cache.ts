import { retained } from '../../examples/render-cache.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const budget = demo.slider('Byte limit', 4, 84, 46)
  const capacity = demo.slider('Slot limit', 1, 24, 16)
  still(demo, [budget, capacity], (ctx, budget, capacity) => {
    const cache = retained(capacity, budget)
    fitDiagram(ctx)
    for (let i = 0; i < 24; i++) {
      const x = (i - 11.5) * 21
      const item = cache.get(i)
      for (let j = 0; j <= i % 6; j++) {
        ctx.fillStyle = item ? i ? gem[1] : gem[4] : gem[0]
        ctx.beginPath()
        ctx.roundRect(x - 9, 64 - j * 34, 18, 31, 4)
        ctx.fill()
      }
      label(ctx, [x, 114], String(i), item ? '#e9ffff' : '#91a0bf', 14)
      ctx.fillStyle = i < cache.size ? gem[1] : i < capacity ? gem[2] : gem[0]
      ctx.fillRect(x - 9, 141, 18, 10)
    }
    demo.stats({ Slots: `${cache.size} / ${capacity}`, Bytes: `${cache.bytes} / ${budget}` })
  })
}
