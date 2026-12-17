import { packets } from '../../examples/simulation-traffic.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const countInput = demo.slider('Packets', 1, 40, 16)
  const delayInput = demo.slider('Round trip (ms)', 1, 360, 144)
  still(demo, [countInput, delayInput], (ctx, count, delay) => {
    fitDiagram(ctx)
    const { total, latencyMs } = packets(count, delay)
    for (const x of [-215, 215]) {
      plate(ctx, x - 27, -114, 54, 228, gem[0])
      for (let i = 0; i < 6; i++) plate(ctx, x - 19, -94 + i * 36, 38, 17, gem[2])
    }
    for (let i = 0; i < count; i++) {
      const x = (i * 43 + delay * .94) % 336 - 168
      const y = (i % 6 - 2.5) * 36
      plate(ctx, x - 12, y - 5, 24, 10, i % 2 ? gem[4] : gem[1])
    }
    demo.stats({ 'Bytes sent': total.sent, 'RTT (ms)': latencyMs?.toFixed(1) ?? '—' })
  })
}
