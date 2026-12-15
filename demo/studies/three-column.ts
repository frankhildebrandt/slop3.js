import { tower } from '../../examples/three-column.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { stroke } from '../core/route-drawing.js'
import { gem, block, project, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const limit = demo.slider('Height limit', 0, 8, 5)
  still(demo, [limit], (ctx, limit) => {
    const column = tower(limit)
    const at = project(ctx, 2, 32, 128)
    for (const layer of column.children) {
      const y = layer.position.y
      ctx.globalAlpha = layer.visible ? 1 : .18
      for (let z = 0; z < 2; z++) for (let x = 0; x < 2; x++) {
        block(ctx, at, x, y, z, layer.visible ? gem[1 + y % 3] : gem[0], .87)
      }
      label(ctx, [112, 114 - y * 32], String(y))
    }
    ctx.globalAlpha = 1
    stroke(ctx, [[-154,128 - limit * 32],[154,128 - limit * 32]], 2, gem[4])
    demo.stats({ Visible: column.children.filter(l => l.visible).length, Attached: column.parent ? 'Yes' : 'No' })
  })
}
