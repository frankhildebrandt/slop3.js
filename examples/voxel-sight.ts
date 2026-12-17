import { clearSight } from 'slop3.js/voxel/sight'

export function visible(height: number, aperture: number) {
  return clearSight([.5, 1.5, .5], [10.5, height, .5], 32,
    (x, y) => x === 5 && y !== aperture)
}
