import { AtlasMeshBuilder } from 'slop3.js/voxel/atlas-mesh'
import type { VoxelQuad } from 'slop3.js/voxel/greedy'

export function sunlit(quads: VoxelQuad[], light: number) {
  const rgb = Uint8Array.of(240, 140, 63, 67, 197, 180, 255, 217, 132, 78, 89, 174)
  const builder = new AtlasMeshBuilder(rgb, 2)
  for (const quad of quads) {
    const [x, y] = quad.normal
    builder.quad(quad, light * (.7 + y * .3 + x * .16))
  }
  return builder.pack()
}
