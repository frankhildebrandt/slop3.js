import { windTrail } from '../../examples/animation-drift.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const speed = demo.slider('Wind', 1, 10, 8)
  const gust = demo.slider('Crosswind', 0, 20, 13)
  still(demo, [speed, gust], (ctx, speed, gust) => {
    fitDiagram(ctx)
    const trail = windTrail(speed, gust)
    for (let lane = -2; lane <= 2; lane++) {
      const path: Point[] = trail.map(([x, z]) => [-238 + x * 12, lane * 40 + z * 9])
      stroke(ctx, path, 12, gem[0] + '50')
      stroke(ctx, path, 2, gem[lane + 4])
      path.forEach((p, i) => { if (!(i % 8)) marker(ctx, p, 2 + i / 22, gem[lane + 4]) })
      glow(ctx, path.at(-1)!, 27, gem[lane + 4])
    }
    demo.stats({ East: trail.at(-1)![0].toFixed(1), South: trail.at(-1)![1].toFixed(1) })
  })
}
