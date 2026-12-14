import { aperture } from '../../examples/geometry-clip.js'
import type { DemoContext } from '../context.js'
import { path } from '../drawing.js'
import { belowStats, still } from '../still.js'

/** Keep the radial color channel continuous across every cut edge. */
export default function clip(demo: DemoContext) {
  const radius = demo.slider('Opening', 10, 141, 78)
  const angle = demo.slider('Rotation', 0, 60, 17)
  const tiles = demo.slider('Petals', 6, 32, 16)
  still(demo, [radius, angle, tiles], (ctx, r, turn, n) => {
    belowStats(ctx)
    const ring = (i: number, size: number) => {
      const a = i * 2 * Math.PI / n
      return [size * Math.cos(a), size * Math.sin(a), 0, size / 186]
    }
    let count = 0
    const light = ctx.createRadialGradient(0, 0, 8, 0, 0, 188)
    light.addColorStop(0, '#ffd08c')
    light.addColorStop(1, '#f2666800')
    ctx.fillStyle = light
    ctx.fillRect(-190, -190, 380, 380)
    for (let i = 0; i < n; i++) {
      const a = ring(i, 166), b = ring(i + 1, 166)
      for (const point of [a, b]) {
        const face = [[0, 0, 0, 0], point, ring(i + .5, 186)]
        for (const loop of aperture(face, r, turn * Math.PI / 180)) {
          const shade = loop.reduce((sum, p) => sum + p[3], 0) / loop.length
          path(ctx, loop.map(([x, y]) => [x, y]))
          ctx.closePath()
          ctx.fillStyle = `hsl(${(point === a ? 197 : 229) + i % 2 * 12} 85% ${22 + 49 * shade}%)`
          ctx.fill()
          ctx.strokeStyle = '#ffe3aa'
          ctx.lineWidth = 1.35
          ctx.stroke()
          count++
        }
      }
    }
    demo.stats({ Planes: 6, Fragments: count, Opening: 2 * r })
  })
}
