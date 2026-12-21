import { splitSheet } from '../../examples/geometry-torn-edge.js'
import type { DemoContext } from '../context.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { path } from '../drawing.js'
import { still } from '../still.js'
import { label } from './blocks.js'
import { paint, wash, type Pen } from './paint.js'

function print(ctx: Pen) {
  ctx.fillStyle = '#ffefca'
  ctx.fillRect(-210, -150, 420, 300)
  ctx.fillStyle = wash(ctx, -136, 124, '#e35047', '#ffa354', '#fdf198')
  ctx.fillRect(-196, -136, 392, 260)
  marker(ctx, [-7, -34], 78, '#ffe9aa')
  for (let y = -24; y < 42; y += 14) stroke(ctx, [[-112, y], [112, y]], 4, '#fa9250')
  paint(ctx, [[-196, -67], [-65, 24], [52, -44], [196, 30], [196, 124], [-196, 124]], '#a03f48')
  paint(ctx, [[-196, 24], [-124, -13], [17, 61], [156, -58], [196, -29], [196, 124], [-196, 124]], '#263151')
  label(ctx, [0, 86], 'H O R I Z O N', '#ffedca', 39)
}

export default function preview(demo: DemoContext) {
  const grain = demo.slider('Grain', 0, 1, .17, .01)
  const gap = demo.slider('Gap', 0, 90, 52)
  const seed = demo.slider('Seed', 1, 100, 54)
  still(demo, [grain, gap, seed], (ctx, g, distance, key) => {
    fitDiagram(ctx)
    const { left, right } = splitSheet(key, g)
    for (const contour of [left, right]) {
      const side = contour === left ? -1 : 1
      ctx.save()
      ctx.translate(side * distance / 2, 0)
      ctx.rotate(side * distance * .001)
      if (distance) {
        ctx.translate(-side * 3, 0)
        paint(ctx, [...contour], '#f9e3bc')
        ctx.translate(side * 3, 0)
      }
      path(ctx, [...contour])
      ctx.clip()
      print(ctx)
      ctx.restore()
    }
    demo.stats({ Segments: left.length - 3, Seed: key })
  })
}
