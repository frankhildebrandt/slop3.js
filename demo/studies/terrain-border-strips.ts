import { coast } from '../../examples/terrain-border-strips.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, tile } from '../core/light-drawing.js'
import { gem } from './blocks.js'

export default function preview(demo: DemoContext) {
  const east = demo.slider('Eye X', -7, 7, -2)
  const radius = demo.slider('Radius', 5, 12, 10)
  still(demo, [east, radius], (ctx, east, radius) => {
    fitDiagram(ctx)
    const water = coast(east, radius)
    const scale = 13
    for (const [i, rect] of water.entries()) {
      if (!rect) continue
      const { x, z, width, depth } = rect
      ctx.fillStyle = gem[[2, 1, 5, 6][i]]
      ctx.fillRect((x - width / 2) * scale + 1, (z - depth / 2) * scale + 1, width * scale - 2, depth * scale - 2)
    }
    for (const x of [-2, 2]) for (const z of [-2, 2]) tile(ctx, [x * scale, z * scale], 49, gem[0])
    glow(ctx, [east * scale, 0], 22, gem[4])
    demo.stats({ Strips: water.filter(Boolean).length, Radius: radius })
  })
}
