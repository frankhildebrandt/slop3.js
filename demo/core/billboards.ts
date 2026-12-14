import { plume } from '../../examples/geometry-billboards.js'
import type { DemoContext } from '../context.js'
import { path } from '../drawing.js'
import { belowStats, still } from '../still.js'
import { marker } from './route-drawing.js'

export default function billboards(demo: DemoContext) {
  const density = demo.slider('Puffs', 3, 34, 19), clock = demo.slider('Phase', 0, 100, 32)
  const shift = demo.slider('Jitter', 0, 100, 70)
  still(demo, [density, clock, shift], (ctx, count, time, jitter) => {
    belowStats(ctx)
    const { corners, phases, indices } = plume(count, jitter / 100)
    for (let i = 0; i < indices.length; i += 6) {
      const slot = indices[i] * 2
      const t = (time / 100 + phases[slot]) % 1, seed = phases[slot + 1]
      const x = 326 * t - 172 + (seed - .5) * 120 + 40 * Math.sin(t * 10)
      const y = 138 - t * 277, size = 12 + t * 33
      const hue = 172 + seed * 85
      const bloom = ctx.createRadialGradient(x, y, 0, x, y, size)
      bloom.addColorStop(0, 'white')
      bloom.addColorStop(.38, 'hsl(' + hue + ' 98% 64% / .73)')
      bloom.addColorStop(1, 'transparent')
      ctx.fillStyle = bloom
      ctx.fillRect(x - size, y - size, size * 2, size * 2)
      for (let j = i; j < i + 6; j += 3) {
        path(ctx, Array.from(indices.subarray(j, j + 3), v => [x + size * corners[2 * v], y + size * corners[2 * v + 1]]))
        ctx.closePath()
        ctx.strokeStyle = '#b0f4ff83'
        ctx.lineWidth = 1.35
        ctx.stroke()
      }
      marker(ctx, [x, y], 3, 'white')
    }
    demo.stats({ Quads: count, Vertices: corners.length / 2, Indices: indices.length })
  })
}
