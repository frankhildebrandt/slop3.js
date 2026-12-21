import { beltDrive } from '../../examples/geometry-belt-span.js'
import type { DemoContext } from '../context.js'
import { ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { type Pen, wash } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

function pulley(ctx: Pen, [x, y, r]: readonly number[], travel: number, ink: string) {
  ctx.save()
  ctx.translate(x, y)
  marker(ctx, [0, 0], r, '#10213b')
  ring(ctx, [0, 0], r - 6, ink, 5)
  ctx.rotate(travel / r)
  for (let i = 0; i < 6; i++) {
    stroke(ctx, [[0, 0], [r - 9, 0]], r * .125, ink)
    marker(ctx, [r - 8, 0], 3, i ? '#1f385b' : '#fffcea')
    ctx.rotate(Math.PI / 3)
  }
  marker(ctx, [0, 0], r * .23, ink)
  marker(ctx, [0, 0], r * .13, '#112541')
  ctx.restore()
}

export default function preview(demo: DemoContext) {
  const size = demo.slider('Guide radius', 32, 96, 52)
  const lift = demo.slider('Guide lift', -54, 54, 26)
  timeline(demo, 10, 2.61, (ctx, seconds) => {
    const { driver, guide, top, bottom } = beltDrive(size(), lift())
    const travel = seconds * 77
    plate(ctx, -268, -162, 536, 324, wash(ctx, -162, 162, '#36557f', '#172c4a'), 32)
    pulley(ctx, driver, travel, gem[4])
    pulley(ctx, guide, travel, gem[1])
    for (const span of [top, bottom]) {
      ctx.save()
      ctx.translate(...span.from)
      ctx.rotate(span.angle)
      stroke(ctx, [[0, 0], [span.length, 0]], 7, '#13223f')
      for (let x = travel % 22; x < span.length; x += 22) {
        marker(ctx, [span === top ? x : span.length - x, 0], 2, '#c2d6fc')
      }
      ctx.restore()
      for (const point of [span.from, span.to]) marker(ctx, point, 6, '#fff0d4')
    }
    demo.stats({ Span: top.length.toFixed(1), 'Angle (°)': (top.angle * 180 / Math.PI).toFixed(1) })
  })
}
