import { lightWalk } from '../../examples/lighting-field-plan.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const end = demo.slider('Eye X', 0, 32, 25)
  const step = demo.slider('Chunk side', 2, 8, 5)
  still(demo, [end, step], (ctx, end, step) => {
    fitDiagram(ctx)
    const builds = lightWalk(end, step)
    const x = (v: number) => (v - 16) * 10
    for (let i = 0; i <= 32; i++) marker(ctx, [x(i), 115], 3, gem[0])
    for (const [i, build] of builds.entries()) {
      const y = 88 - i * 202 / Math.max(1, builds.length - 1)
      const start = x(build.origin[0])
      stroke(ctx, [[start, y], [start + 160, y]], 10, gem[0])
      stroke(ctx, [[x(build.x), y], [x(build.x) + step * 10, y]], 9, i % 2 ? gem[2] : gem[1])
      marker(ctx, [x(build.x), y], 5, '#ffffff')
    }
    glow(ctx, [x(end), 115], 24, gem[4])
    label(ctx, [0, 150], 'Camera path', gem[4])
    demo.stats({ Rebuilds: builds.length, Reused: end + 1 - builds.length })
  })
}
