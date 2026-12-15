import { cavern } from '../../examples/voxel-layers.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { gem, block, project, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const tunnel = demo.slider('Tunnel depth', 1, 11, 8)
  const depth = demo.slider('Seabed', 1, 39, 13)
  still(demo, [tunnel, depth], (ctx, tunnel, depth) => {
    const visible = cavern(tunnel, depth)
    const at = project(ctx, 3, 43, -94)
    for (let i = 12; i >= 0; i--) {
      const select = visible.includes(-i)
      const y = -.415 * i
      ctx.globalAlpha = select ? 1 : .22
      for (let z = 0; z < 3; z++) for (let x = 0; x < 3; x++) {
        if (i === tunnel && x === 1) continue
        block(ctx, at, x, y, z, select ? i === tunnel ? gem[4] : i > depth / 4 ? gem[5] : gem[6] : gem[0], .34)
      }
      ctx.globalAlpha = 1
      label(ctx, [170, -101 - y * 43], String(-i), select ? '#ecf9ff' : '#6984aa', 13)
    }
    demo.stats({ Selected: visible.length, Deferred: 13 - visible.length })
  })
}
