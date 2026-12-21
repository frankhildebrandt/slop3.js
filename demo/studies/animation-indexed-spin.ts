import { dials } from '../../examples/animation-indexed-spin.js'
import type { DemoContext } from '../context.js'
import { glow, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { paint, wash, type Pen } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

function dial(ctx: Pen, angle: number, ink: string, slot: number, locked: boolean) {
  marker(ctx, [0, 6], 78, '#071325')
  marker(ctx, [0, 0], 78, '#152545')
  ring(ctx, [0, 0], 74, locked ? ink : '#5884a1', 4)
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 - angle
    const at = (r: number) => [r * Math.sin(a), -r * Math.cos(a)] as const
    stroke(ctx, [at(58), at(65)], 3, i === slot ? ink : '#587694')
    if (i === slot) marker(ctx, at(43), 15, ink)
    label(ctx, at(43), String(i), i === slot ? '#10223b' : '#c1d9e8', 18)
  }
  marker(ctx, [0, 0], 13, '#081628')
  ring(ctx, [0, 0], 8, ink, 3)
  paint(ctx, [[-12, -89], [12, -89], [0, -67]], '#fff7c5')
  if (locked) glow(ctx, [0, -87], 18, ink)
}

export default function preview(demo: DemoContext) {
  const target = demo.slider('Stop at slot', 0, 7, 3)
  let slot = target(), wheels = dials(slot)
  timeline(demo, 4, 1.91, (ctx, time) => {
    if (target() !== slot) {
      slot = target()
      wheels = dials(slot)
    }
    plate(ctx, -265, -113, 530, 228, wash(ctx, -113, 115, '#54779b', '#243e65', '#12243f'), 38)
    const colors = [gem[1], gem[4], gem[3]]
    wheels.forEach((wheel, i) => {
      ctx.save()
      ctx.translate(168 * (i - 1), 0)
      dial(ctx, wheel.angleAt(time), colors[i], slot, time >= 1.4 + i * .3 && time < 2.8)
      ctx.restore()
    })
    stroke(ctx, [[-232, 149], [232, 149]], 5, '#567197')
    for (let i = 0; i < 3; i++) marker(ctx, [(1.4 + i * .3 - 2) * 116, 149], 7, colors[i])
    glow(ctx, [(time - 2) * 116, 149], 21, '#fff3bf')
    demo.stats({ Time: time.toFixed(2) + ' s', Slot: slot })
  })
}
