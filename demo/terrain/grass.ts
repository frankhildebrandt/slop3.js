import { grassStride } from 'slop3.js/terrain/grass'
import { meadow } from '../../examples/terrain-grass.js'
import type { DemoContext } from '../context.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { still } from '../still.js'
import { turf } from '../studies/glen.js'
import { oval, wash, type Pen } from '../studies/paint.js'

function blade(ctx: Pen, row: Float32Array) {
  const [px, , z, height, angle, half] = row
  const x = (px - 3) * 90, y = 81 + z * 36
  const w = half * 175, h = height * 455, bend = Math.cos(angle) * 28
  oval(ctx, [x + 3, y], w * 2.4, 2.2, '#0f2c2777')
  ctx.beginPath()
  ctx.moveTo(x - w, y)
  ctx.quadraticCurveTo(x - w + bend * .08, y - h * .71, x + bend, y - h)
  ctx.quadraticCurveTo(x + w * 1.4 + bend * .08, y - h * .71, x + w, y)
  ctx.fillStyle = wash(ctx, y - h, y, z > .56 ? '#c1df64' : '#ffeb89', '#65ad47', '#0b6050', '#12383a')
  ctx.fill()
  ctx.lineWidth = .65
  ctx.strokeStyle = '#124036'
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x - w * .5, y)
  ctx.quadraticCurveTo(x + bend * .08 - w * .8, y - h * .71, x + bend, y - h)
  ctx.strokeStyle = '#e0ed7a99'
  ctx.stroke()
  marker(ctx, [x, y], 2.3, '#ffe095')
}

export default function grass(demo: DemoContext) {
  const count = demo.slider('Blades per cell', 2, 40, 24), vigor = demo.slider('Vigor', 0, 1, .67, .01)
  still(demo, [count, vigor], (ctx, n, strength) => {
    fitDiagram(ctx)
    const rows = meadow(n, strength)
    turf(ctx, 6, 90, 99)
    const blades = Array.from({ length: rows.length / grassStride }, (_, i) =>
      rows.subarray(i * grassStride, (i + 1) * grassStride))
    for (const row of blades.sort((a, b) => a[2] - b[2])) blade(ctx, row)
    demo.stats({ Blades: rows.length / grassStride, Floats: rows.length })
  })
}
