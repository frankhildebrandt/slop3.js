import { activeLayers } from '../../examples/three-section-view.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { gem, block, project, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const count = demo.slider('Registered layers', 0, 48, 33)
  still(demo, [count], (ctx, count) => {
    const live = activeLayers(count)
    const at = project(ctx, 8, 29, 47)
    for (let z = 0; z < 6; z++) for (let x = 0; x < 8; x++) {
      const id = x + z * 8, active = live.includes(id)
      const h = active ? .5 + (1 + Math.sin(id * 2.312)) * 1.24 : .15
      block(ctx, at, x, 0, z + 1, active ? gem[1 + (id % 4)] : gem[0], h)
      if (active) label(ctx, at(x + .5, h, z + 1.5), String(id), '#0f2a48', 12)
    }
    demo.stats({ Registered: count, Visible: live.length, Next: live.length })
  })
}
