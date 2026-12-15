import { rainRoof } from '../../examples/terrain-weather-grid.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { gem, block, project } from './blocks.js'

export default function preview(demo: DemoContext) {
  const east = demo.slider('Sample origin', -9, 9, 3)
  const line = demo.slider('Snow line', 0, 4, 2.2, 0.1)
  still(demo, [east, line], (ctx, east, line) => {
    const roof = rainRoof(east, line)
    const at = project(ctx, 10, 22, 40)
    for (let z = 0; z < 10; z++) for (let x = 0; x < 10; x++) {
      const i = x + z * 10
      const ink = roof.hot[i] ? gem[4] : roof.ceiling[i] > 2.8 ? '#e7fbff' : gem[6]
      block(ctx, at, x, 0, z, ink, .2 + roof.ceiling[i])
    }
    demo.stats({ Warm: roof.hot.filter(Boolean).length, Samples: 100 })
  })
}
