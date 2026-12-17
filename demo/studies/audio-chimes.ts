import { listen } from './listen.js'
import { bells } from '../../examples/audio-chimes.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const baseInput = demo.slider('Root (Hz)', 130, 600, 296)
  const rateInput = demo.slider('Chimes / s', 1, 12, 5)
  listen(demo, 2900, context => {
    const voice = bells(context, baseInput(), rateInput())
    voice.play(1)
    const timer = window.setInterval(() => voice.play(context.currentTime < 2 ? 1 : 0), 42)
    return () => window.clearInterval(timer)
  })
  still(demo, [baseInput, rateInput], (ctx, base, rate) => {
    fitDiagram(ctx)
    for (let i = 0; i < rate; i++) {
      const x = (i + .5 - rate * .5) * 456 / rate
      const hz = base * 2 ** ([0, 4, 7][i % 3] / 12)
      const length = 94 + Math.sqrt(900 / hz) * 65
      stroke(ctx, [[x, -137], [x, -86]], 2, gem[4])
      plate(ctx, x - 13, -86, 26, length, gem[1 + i % 6])
      glow(ctx, [x, -86 + length], 24, gem[4])
    }
    demo.stats({ Rate: rate, Root: base + ' Hz' })
  })
}
