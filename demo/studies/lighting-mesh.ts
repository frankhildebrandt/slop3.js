import { terrace } from '../../examples/lighting-mesh.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { block, project } from './blocks.js'

export default function preview(demo: DemoContext) {
  const sun = demo.slider('Sunlight', 0, 1, 0.74, 0.01)
  still(demo, [sun], (ctx, sun) => {
    const values = terrace(sun)
    const at = project(ctx, 8, 30, 62)
    for (let z = 0; z < 8; z++) for (let x = 0; x < 8; x++) {
      const h = 1 + Math.floor((7 - x + 7 - z) / 3) * .75
      const intensity = values[(x + z) % 3] / 255
      const color = 'hsl(' + (199 - 38 * intensity) + ' 71% ' + (13 + (33 + h * 8) * intensity) + '%)'
      block(ctx, at, x, 0, z, color, h)
    }
    demo.stats({ 'Vertex 1': values[0], 'Vertex 2': values[1], 'Vertex 3': values[2] })
  })
}
