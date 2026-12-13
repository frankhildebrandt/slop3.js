import { cubeFaces, SurfaceBuffer } from 'slop3.js/voxel/surfaces'
import { VoxelVertices } from 'slop3.js/voxel/vertices'

/** Build a step with a different top tile and skip its hidden bottom. */
export function step() {
  const buffer = new SurfaceBuffer(cubeFaces, { tilesPerSide: 2, tileSize: 16, gutter: 1 })
  buffer.cuboid(0, 0, 0, [[0, 0, 0], [1, .5, 1]], ([, y]) => y < 0 ? undefined : y > 0 ? 1 : 0)
  const surface = buffer.pack()!
  const layout = new VoxelVertices(16)
  const vertices = layout.pack(surface, 0, 0, 0)
  return { vertices, indices: surface.indices, bounds: surface.bounds, layout }
}
