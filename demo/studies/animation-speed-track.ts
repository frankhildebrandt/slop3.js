import { rotor } from '../../examples/animation-speed-track.js'
import type { DemoContext } from '../context.js'
import { glow, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { paint, wash } from './paint.js'
import { plate, trace } from './scales.js'
import { timeline } from './timeline.js'

export default function preview(demo: DemoContext) {
  const target = demo.slider('Exit speed', -2, 2, -1, .05)
  let speed = target(), sample = rotor(speed)
  timeline(demo, 5, 4.12, (ctx, t) => {
    if (target() !== speed) {
      speed = target()
      sample = rotor(speed)
    }
    const { angle, speed: rate } = sample(t)
    const ink = rate > 0 ? gem[1] : rate < 0 ? gem[4] : gem[3]
    ctx.save()
    ctx.translate(-144, 0)
    marker(ctx, [0, 0], 114, '#101e3d')
    ring(ctx, [0, 0], 110, '#5e7db1', 4)
    ctx.rotate(angle)
    for (let i = 0; i < 7; i++) {
      paint(ctx, [[-7, 0], [-23, -73], [-12, -96], [19, -94], [14, -63], [5, 0]],
        wash(ctx, -96, 0, i ? '#8dc5ea' : ink, '#4276b3', '#233754'))
      if (!i) glow(ctx, [0, -88], 21, ink)
      ctx.rotate(2 * Math.PI / 7)
    }
    marker(ctx, [0, 0], 23, '#132243')
    ring(ctx, [0, 0], 18, ink, 3)
    ctx.restore()
    const x = (s: number) => 11 + 46 * s
    plate(ctx, -7, -114, 267, 226, '#172643', 18)
    plate(ctx, x(2), -100, 46, 200, '#ee9fd81a')
    stroke(ctx, [[x(0), 0], [x(5), 0]], 2, '#485f87')
    trace(ctx, Array.from({ length: 101 }, (_, i) => [x(i / 20), -46 * sample(i / 20).speed]), ink)
    stroke(ctx, [[x(t), -100], [x(t), 100]], 2, '#f4f3fc')
    glow(ctx, [x(t), -46 * rate], 27, ink)
    label(ctx, [126, 145], 'SPEED  ' + rate.toFixed(2) + '×', ink)
    demo.stats({ Time: t.toFixed(2) + ' s', Turns: (angle / (2 * Math.PI)).toFixed(2) })
  })
}
