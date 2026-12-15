import { columnWindow } from 'slop3.js/voxel/column-window'

export function slice(origin: number, side: number) {
  return columnWindow(side, { x: origin, z: -3, width: 12 },
    (x, z) => (x - z + 30) % 4,
    (column, x, y, z) => ({ column, x, y, z }))
}
