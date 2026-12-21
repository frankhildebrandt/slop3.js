import { performance } from '../../examples/audio-beat-grid.js'
import type { DemoContext } from '../context.js'
import { glow, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { note, sound } from './listen.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

export default function preview(demo: DemoContext) {
  const change = demo.slider('Second bar (s)', 1.2, 2.8, 2.4, .05)
  const x = (seconds: number) => seconds * 120 - 240
  timeline(demo, 4, .63, (ctx, seconds) => {
    const { clicks, sample } = performance(change())
    const { beat, pulse } = sample(seconds)
    const active = Math.floor(beat)
    const ink = beat < 4 ? gem[1] : gem[4]
    const angle = Math.cos(beat * Math.PI) * .85
    const dial = (a: number, r: number) => [r * Math.sin(a), 23 - r * Math.cos(a)] as const
    for (let i = 0; i <= 32; i++) {
      const t = (i / 16 - 1) * .85
      stroke(ctx, [dial(t, i % 4 ? 145 : 133), dial(t, 154)], i % 4 ? 2 : 4, gem[i < 16 ? 1 : 4])
    }
    stroke(ctx, [[0, 23], dial(angle, 134)], 7, '#cfeeff')
    glow(ctx, dial(angle, 103), 19 + 21 * pulse, ink)
    marker(ctx, [0, 23], 18, '#09192b')
    ring(ctx, [0, 23], 14, ink, 4)
    marker(ctx, [0, 23], 5, '#fff')
    for (const [i, t] of clicks.entries()) {
      const width = x(clicks[i + 1] ?? 4) - x(t) - 4
      const color = gem[i < 4 ? 1 : 4]
      plate(ctx, x(t) + 2, 76, width, 54, i === active ? color : color + '29')
      label(ctx, [x(t) + 2 + width / 2, 104], String(i + 1), i === active ? '#10223b' : color, 19)
    }
    stroke(ctx, [[x(seconds), 61], [x(seconds), 143]], 3, '#fcffff')
    glow(ctx, [x(seconds), 61], 17, ink)
    demo.stats({ Beat: (beat + 1).toFixed(2), Tempo: Math.round(240 / (beat < 4 ? change() : 4 - change())) + ' BPM' })
  }, context => {
    performance(change()).clicks.forEach((time, i) =>
      sound(context, note(i % 4 ? 540 : 1080, .13), context.destination, 0, .12, time))
  })
}
