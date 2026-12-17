import { VoxelBrush } from 'slop3.js/voxel/brush'

export function stamp(width: number, height: number) {
  const cells = new Uint8Array(24 * 16)
  class Brush extends VoxelBrush {
    protected paint(x: number, y: number, _z: number, id: number) { cells[y * 24 + x] = id }
  }
  const brush = new Brush([0, 0, 0], [23, 15, 0])
  brush.fill([12 - width, 0, 0], [11 + width, height, 0], 1)
  brush.fill([10, 0, 0], [13, Math.floor(height / 2), 0], 0)
  return cells
}
