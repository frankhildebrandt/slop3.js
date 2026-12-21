import { bearings, compass } from '../../examples/animation-cue-track.js'
import type { DemoContext } from '../context.js'
import { glow, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { paint, wash } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

export default function preview(demo: DemoContext) {
  const lag = demo.slider('Reply delay (s)', 0, .9, .35, .01)
  timeline(demo, 6, 2.02, (ctx, time) => {
    const cue = compass(time, lag())!
    const x = (t: number) => t * 80 - 240
    const colors = [gem[1], gem[4], gem[3], gem[6]]
    const ink = colors[cue.index]
    plate(ctx, -264, -144, 528, 206, wash(ctx, -144, 62, '#334672', '#152845', '#1d3056'), 32)
    ctx.save()
    ctx.translate(-145, -42)
    marker(ctx, [0, 0], 82, '#0f1a37')
    ring(ctx, [0, 0], 80, ink, 3)
    for (let i = 0; i < 32; i++) {
      stroke(ctx, [[0, -72], [0, i % 8 ? -66 : -58]], 2, '#c0d5f7')
      ctx.rotate(Math.PI / 16)
    }
    ctx.rotate(cue.index * Math.PI / 2)
    paint(ctx, [[0, -57], [17, 0], [-17, 0]], ink)
    paint(ctx, [[0, 57], [17, 0], [-17, 0]], '#697fb0')
    marker(ctx, [0, 0], 7, '#ecfaff')
    ctx.restore()
    label(ctx, [87, -72], cue.value, ink, 50)
    ctx.globalAlpha = cue.reply
    label(ctx, [87, -16 + (1 - cue.reply) * 20], 'HEADING ' + String(cue.index * 90).padStart(3, '0') + '°', '#edfaff', 19)
    ctx.globalAlpha = 1
    for (const [i, [t]] of bearings.entries()) {
      const sign = compass(t)!
      plate(ctx, x(t), 94, x(sign.end) - x(t) - 4, 45, i === cue.index ? ink : colors[i] + '39')
      label(ctx, [(x(t) + x(sign.end)) / 2, 117], sign.value[0], i === cue.index ? '#182246' : colors[i])
    }
    stroke(ctx, [[x(time), 82], [x(time), 150]], 3, '#fff3d4')
    glow(ctx, [x(time), 83], 16, ink)
    demo.stats({ Age: cue.age.toFixed(2) + ' s', Remaining: cue.remaining.toFixed(2) + ' s' })
  })
}
