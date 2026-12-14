import { brickwork } from '../../examples/voxel-greedy.js'
import type { DemoContext } from '../context.js'
import { fitDiagram } from '../core/light-drawing.js'
import { still } from '../still.js'

export default function greedy(demo: DemoContext) {
  const band = demo.slider('Band width', 1, 16, 9), gap = demo.slider('Door radius', 0, 5, 2)
  const merge = demo.toggle('Merge faces', true)
  still(demo, [band, gap, () => Number(merge())], (ctx, stripe, radius, joined) => {
    fitDiagram(ctx)
    const quads = brickwork(stripe, radius)
    const tile = (x: number, y: number, w: number, h: number) =>
      ctx.fillRect((x - 8) * 32 + 1, (5 - y - h) * 32 + 1, 32 * w - 2, 32 * h - 2)
    for (const q of quads) {
      const [x0, y0] = q.points[0], [x1, y1] = q.points[2]
      ctx.fillStyle = ['#41d4c8', '#ffb765', '#5491de'][q.tile]
      if (joined) tile(x0, y0, x1 - x0, y1 - y0)
      else for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) tile(x, y, 1, 1)
    }
    const cells = 160 - radius * 12
    demo.stats({ 'Input faces': cells, 'Drawn quads': joined ? quads.length : cells })
  })
}
