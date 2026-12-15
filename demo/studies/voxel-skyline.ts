import { skyline } from '../../examples/voxel-skyline.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const height = demo.slider('Eye height', 0, 47, 14)
  const cliff = demo.slider('West ridge', 1, 12, 9)
  still(demo, [height, cliff], (ctx, height, cliff) => {
    const { surface, depth } = skyline(height, cliff)
    fitDiagram(ctx)
    for (let y = 0; y < 12; y++) {
      const top = 120 - y * 24
      ctx.fillStyle = gem[0]
      if (y < cliff) ctx.fillRect(-204, top, 171, 22)
      ctx.fillStyle = surface.includes(y) ? gem[1] : '#405389'
      ctx.fillRect(-28, top, 152, 22)
      label(ctx, [150, top + 11], String(y), '#d5faff', 13)
    }
    const line = 141 - height * 6
    stroke(ctx, [[-233, line], [222, line]], 2, gem[4])
    glow(ctx, [215,line], 23, '#ffb13e')
    demo.stats({ First: surface.length, Later: depth.length })
  })
}
