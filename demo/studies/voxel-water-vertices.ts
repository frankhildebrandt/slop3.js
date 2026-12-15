import { current } from '../../examples/voxel-water-vertices.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { glow } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, block, project } from './blocks.js'

export default function preview(demo: DemoContext) {
  const level = demo.slider('Downstream', 0.05, 1, 0.4, 0.01)
  still(demo, [level], (ctx, level) => {
    const vertex = current(level)
    const at = project(ctx, 4, 53, 66)
    for (let z = 0; z < 4; z++) for (let x = 0; x < 4; x++) {
      const h = x < 2 ? 1 : level
      const a = x === 2 ? vertex.height : h, b = x === 1 ? vertex.height : h
      block(ctx, at, x, 0, z, x < 2 ? gem[2] : gem[6], 1, [a,b,a,b])
    }
    const p = at(2, vertex.height, 2), end = at(2 + vertex.flow[0] * 2, vertex.height, 2)
    stroke(ctx, [p,end], 5, '#123961')
    glow(ctx, p, 22, '#fffacd')
    marker(ctx, end, 6, gem[4])
    demo.stats({ Depth: vertex.depth.toFixed(2), Current: vertex.flow[0].toFixed(2), Splash: vertex.flow[2] })
  })
}
