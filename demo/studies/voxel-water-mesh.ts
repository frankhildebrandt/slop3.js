import { spill } from '../../examples/voxel-water-mesh.js'
import type { DemoContext } from '../context.js'
import { wire } from './wire.js'
import { still } from '../still.js'

export default function preview(demo: DemoContext) {
  const height = demo.slider('Height', 0.1, 1, 0.66, 0.01)
  const angle = demo.slider('Orbit', 0, 360, 33)
  still(demo, [height, angle], (ctx, height, angle) => {
    const mesh = spill(height)
    wire(ctx, mesh, angle * Math.PI / 180, true)
    demo.stats({ Vertices: mesh.positions.length / 3, Triangles: mesh.indices.length / 3 })
  })
}
