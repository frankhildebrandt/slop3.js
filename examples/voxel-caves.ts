import { caveTube } from 'slop3.js/voxel/caves'
import { VoxelBrush } from 'slop3.js/voxel/brush'

export function tunnel(bend: number, width: number) {
  const mask = new Uint8Array(64 * 32)
  class Slice extends VoxelBrush {
    protected paint(x: number, _y: number, z: number) { mask[z * 64 + x] = 1 }
  }
  const brush = new Slice([0, 0, 0], [63, 0, 31])
  for (const part of caveTube([3, 0, 16], [60, 0, 16], 42, bend, width)) part.stamp(brush, () => 4)
  return mask
}
