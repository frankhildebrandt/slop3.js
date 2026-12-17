import { atlas } from './atlas.js'
import { chart } from '../../examples/navigation-viewport.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, ring } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const zoomInput = demo.slider('Magnification', 0.4, 2.1, 1.25, 0.05)
  const xInput = demo.slider('Pivot X', 0, 420, 148)
  still(demo, [zoomInput, xInput], (ctx, zoom, x) => {
    fitDiagram(ctx)
    const points = chart(zoom, x).map(([u, v]): Point => [u - 210, v - 120])
    atlas(ctx, zoom, x - 210)
    grid(ctx)
    ctx.save()
    ctx.beginPath()
    ctx.rect(-242, -138, 484, 276)
    ctx.clip()
    trace(ctx, points, gem[4])
    points.forEach((p, i) => {
      marker(ctx, p, (14 + i * 2) * zoom, '#011c29')
      marker(ctx, p, (10 + i * 2) * zoom, gem[1])
    })
    ctx.restore()
    ring(ctx, [x - 210, 0], 24, '#0f2542', 7)
    ring(ctx, [x - 210, 0], 24, '#ffffff')
    demo.stats({ Pivot: x, Zoom: zoom })
  })
}
