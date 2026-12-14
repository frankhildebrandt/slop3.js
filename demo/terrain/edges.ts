import { ridgeLine } from '../../examples/terrain-edges.js'
import { glow } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { polygon, ruler } from './drawing.js'

export default function edges(demo: DemoContext) {
  const cursor = demo.slider('Crossing', 0, 12, 7.5, .1), interval = demo.slider('Step', 1, 4, 2)
  const heights = Int16Array.of(3, 8, 5, 6, 11, 14, 9, 8, 13, 9, 6, 7, 2)
  still(demo, [cursor, interval], (ctx, x, step) => {
    const at = ruler(ctx)
    const used = Int32Array.from(heights, (_, i) => i % step ? -1 : i)
    const read = ridgeLine(heights, used, 12)
    const samples = Array.from(heights, (y, i) => at(i, y))
    const profile = samples.filter((_, i) => used[i] >= 0)
    polygon(ctx, [at(0, 0), ...profile, at(12, 0)], '#13798970')
    ctx.setLineDash([6, 5])
    stroke(ctx, samples, 2, '#99aee2')
    ctx.setLineDash([])
    stroke(ctx, profile, 3, '#4ce9eb')
    samples.forEach((p, i) => marker(ctx, p, used[i] >= 0 ? 6 : 3, used[i] >= 0 ? '#aefff2' : '#b5c2e2'))
    const h = read(x)
    stroke(ctx, [at(x, 0), at(x, h)], 2, '#ffc474')
    glow(ctx, at(x, h), 26, '#ffae40')
    demo.stats({ Height: h.toFixed(2), Retained: profile.length + ' / 13' })
  })
}
