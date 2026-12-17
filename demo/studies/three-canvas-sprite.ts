import { caption } from '../../examples/three-canvas-sprite.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'

export default function preview(demo: DemoContext) {
  const width = demo.slider('Line width', 72, 222, 130)
  const scale = demo.slider('Pixel scale', .65, 1.65, 1.22, .01)
  const sheet = document.createElement('canvas')
  const label = sheet.getContext('2d')!
  still(demo, [width, scale], (ctx, max, size) => {
    fitDiagram(ctx)
    for (let i = 0; i < 23; i++) {
      glow(ctx, [239 * Math.cos(i * 6.46), 146 * Math.sin(i * 98.1)], 3 + i % 6, gem[2])
    }
    sheet.width = max + 22
    sheet.height = 112
    const { sprite, dispose } = caption(label, max, size)
    const { x, y } = sprite.scale
    ctx.translate(0, 55)
    stroke(ctx, [[0, 0], [0, 38]], 3, gem[5])
    glow(ctx, [0, 56], 38, gem[1])
    ctx.translate(-x * sprite.center.x, -y * (1 - sprite.center.y))
    ctx.fillStyle = '#17235d'
    ctx.strokeStyle = gem[1]
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(0, 0, x, y, 13)
    ctx.fill()
    ctx.stroke()
    ctx.drawImage(sheet, 0, 0, x, y)
    demo.stats({ Width: Math.round(x), Pivot: 'Bottom' })
    dispose()
  })
}
