import { strip } from '../../examples/audio-level-bars.js'
import type { DemoContext } from '../context.js'
import { glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { note, sound } from './listen.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

export default function preview(demo: DemoContext) {
  const count = demo.slider('Bars', 12, 96, 46)
  const balance = demo.slider('High band', 0, 100, 34)
  timeline(demo, 4, 1.67, (ctx, time) => {
    const bars = strip(count(), balance() / 100)
    plate(ctx, -267, -139, 534, 278, '#14243e', 24)
    const step = 480 / bars.length, head = time * 120 - 240
    for (let i = 0; i < bars.length; i++) {
      const x = step * (i + .5) - 240
      const color = x < head ? gem[1] : '#5a6fa7'
      const height = 3 + bars[i] * 116
      plate(ctx, x - step * .36, -height, step * .72, height * 2, color, 3)
    }
    for (let i = 0; i <= 4; i++) label(ctx, [i * 120 - 240, 158], i + ' s', '#a8bedf', 15)
    stroke(ctx, [[head, -117], [head, 117]], 3, '#fff5cb')
    glow(ctx, [head, -117], 20, gem[4])
    demo.stats({ Bars: bars.length, 'Span per bar': Math.round(4000 / bars.length) + ' ms' })
  }, context => {
    const high = balance() / 100
    for (let i = 0; i < 4; i++) {
      sound(context, note(138, .62), context.destination, 0, .22 * (1 - high), i)
      for (const t of [.25, .75]) sound(context, note(665, .26), context.destination, 0, .15 * high, i + t)
    }
  })
}
