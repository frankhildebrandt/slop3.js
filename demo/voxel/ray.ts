import { beam } from '../../examples/voxel-ray.js'
import type { DemoContext } from '../context.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { still } from '../still.js'
import { maze, open, point } from './maze.js'

export default function rayDemo(demo: DemoContext) {
  const angle = demo.slider('Bearing °', -21, 21, -4), range = demo.slider('Range', 2, 16, 14)
  still(demo, [angle, range], (ctx, degrees, reach) => {
    fitDiagram(ctx)
    const seen = new Set<number>()
    const radians = degrees * Math.PI / 180
    const { hit, end } = beam(2.5, 5.5, radians, reach, (x, z) => {
      seen.add(z * 19 + x)
      return !open(x, z)
    })
    maze(ctx, (x, z) => seen.has(z * 19 + x) ? '#197484' : '#0c1c37')
    const start = point(2.5, 5.5), stop = point(...end)
    if (hit) {
      const limit = point(2.5 + reach * Math.cos(radians), 5.5 + reach * Math.sin(radians))
      ctx.setLineDash([6, 8])
      stroke(ctx, [stop, limit], 3, '#ffdb90')
      ctx.setLineDash([])
      ring(ctx, limit, 9, '#ffdb90')
    }
    stroke(ctx, [start, stop], 13, '#3bdddc33')
    stroke(ctx, [start, stop], 3, '#acfffa')
    glow(ctx, start, 42, '#20d7e9')
    ring(ctx, start, 12, '#5afded')
    glow(ctx, stop, 48, hit ? '#ff994a' : '#29cdff')
    if (hit) ring(ctx, point(hit.cell[0] + .5, hit.cell[2] + .5), 17, '#ffd479')
    demo.stats({ Cells: seen.size, Distance: (hit?.distance ?? reach).toFixed(2), Face: hit ? 'XYZ'[hit.axis] : 'Miss' })
  })
}
