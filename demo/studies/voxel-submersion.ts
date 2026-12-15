import { waterline } from '../../examples/voxel-submersion.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const eye = demo.slider('Eye Y', 0, 7, 1.5, 0.1)
  const tide = demo.slider('Tide', 7.1, 11.9, 9.5, 0.1)
  still(demo, [eye, tide], (ctx, eye, tide) => {
    fitDiagram(ctx)
    const top = waterline(eye, tide)
    const y = (v: number) => 144 - v * 24
    for (let row = 0; row < 12; row++) {
      ctx.fillStyle = gem[0]
      ctx.fillRect(-137, y(row + 1), 274, 22)
      ctx.fillStyle = row === Math.floor(top) ? gem[1] : gem[2]
      ctx.fillRect(-137, y(row), 274, -Math.max(0, Math.min(22, 24 * (top - row))))
      label(ctx, [-165, y(row) - 12], String(row), '#b4cdea', 13)
    }
    stroke(ctx, [[0, y(eye)], [0, y(top)]], 3, '#fcf4c6')
    stroke(ctx, [[-152, y(top)], [152, y(top)]], 2, '#ecfffd')
    glow(ctx, [0, y(eye)], 30, '#ff972d')
    label(ctx, [184, y(top)], top.toFixed(1), gem[1])
    demo.stats({ Surface: top.toFixed(1), Depth: (top - eye).toFixed(1) })
  })
}
