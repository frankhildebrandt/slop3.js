import { assemble } from '../../examples/render-publication.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { gem, block, project } from './blocks.js'

export default function preview(demo: DemoContext) {
  const ready = demo.slider('Ready', 0, 100, 68)
  const batch = demo.slider('Batch size', 1, 20, 9)
  still(demo, [ready, batch], (ctx, ready, batch) => {
    const visible = assemble(100, ready, batch)
    const at = project(ctx, 10, 24)
    for (let z = 0; z < 10; z++) for (let x = 0; x < 10; x++) {
      const i = x + z * 10, live = i < visible.length
      const ink = live ? gem[1 + Math.floor(i / batch) % 3] : i < ready ? gem[4] : gem[0]
      block(ctx, at, x, 0, z, ink, live ? 1.5 + Math.cos(i * 2.3) : .2)
    }
    demo.stats({ Published: visible.length, Waiting: ready - visible.length, Absent: 100 - ready })
  })
}
