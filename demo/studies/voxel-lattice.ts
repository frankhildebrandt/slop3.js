import { locate } from '../../examples/voxel-lattice.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { glow } from '../core/light-drawing.js'
import { project, block, gem } from './blocks.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('Column', -4, 3, 1)
  const yInput = demo.slider('Layer', -2, 3, 1)
  still(demo, [xInput, yInput], (ctx, x, y) => {
    const { index, point } = locate(x, y)
    const at = project(ctx, 7, 29, 42)
    for (let layer = -2; layer <= y; layer++) {
      for (let i = -4; i < 4; i++) for (let j = -3; j < 3; j++) {
        const picked = i === point[0] && layer === point[1] && j === point[2]
        block(ctx, at, i + 4, layer, j + 4, picked ? gem[4] : layer < y ? '#24436a' : gem[2], .84)
      }
    }
    glow(ctx, at(x + 4.5, y + 1, 4.5), 28, gem[4])
    demo.stats({ Index: index, Coordinates: point.join(', ') })
  })
}
