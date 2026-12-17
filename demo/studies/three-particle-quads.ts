import { showers } from '../../examples/three-particle-quads.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { alpine } from './alpine.js'
import { haze, paint, wash, type Pen } from './paint.js'

function basin(ctx: Pen) {
  alpine(ctx)
  ctx.fillStyle = wash(ctx, -224, 172, '#010e2de6', '#11294794', '#031325be')
  ctx.fillRect(-2400, -1800, 4800, 3600)
  ctx.fillStyle = wash(ctx, 126, 238, '#5d8a9e', '#142f4b', '#081426')
  ctx.fillRect(-2400, 126, 4800, 1800)
  for (const x of [126, 176, 236]) {
    const y = 112 - (x % 5) * 2
    ctx.fillStyle = '#09182d'
    ctx.fillRect(x - 19, y, 38, 17)
    paint(ctx, [[x - 26, y], [x, y - 16], [x + 25, y]], '#031329')
    stroke(ctx, [[x - 26, y], [x, y - 16], [x + 25, y]], 2, '#9bc4db')
    haze(ctx, [x, y + 6], 34, '#ffad654e')
    ctx.fillStyle = '#ffdb91'
    for (const offset of [-12, 7]) ctx.fillRect(x + offset, y + 4, 6, 8)
    for (let i = 0; i < 7; i++) {
      const w = 17 + Math.cos(x * i) * 11
      stroke(ctx, [[x - w, 130 + i * 6], [x + w, 130 + i * 6]], 3, '#ffa96343')
    }
  }
}

export default function preview(demo: DemoContext) {
  const drops = demo.slider('Visible drops', 1, 160, 108)
  const slant = demo.slider('Wind', -1, 1, 0.36, 0.01)
  still(demo, [drops, slant], (ctx, drops, slant) => {
    fitDiagram(ctx)
    basin(ctx)
    const quad = showers(drops)
    const offsets = quad.getAttribute('offset')
    for (let i = 0; i < quad.instanceCount; i++) {
      const x = (offsets.getX(i) - .5) * 516, y = (offsets.getY(i) - .5) * 324
      const depth = offsets.getZ(i)
      const rise = 10 + depth * 20
      const tail = x - slant * rise
      const tint = wash(ctx, y - rise, y, '#77dbff00', depth < .5 ? '#a7deffb5' : '#ebffff')
      paint(ctx, [[tail - 1, y - rise], [tail + 1, y - rise], [x + 2, y], [x - 2, y]], tint)
      if (depth > .5) marker(ctx, [x, y], 2.2, '#d6f4ff')
    }
    demo.stats({ Quads: quad.instanceCount, Vertices: quad.attributes.position.count })
    quad.dispose()
  })
}
