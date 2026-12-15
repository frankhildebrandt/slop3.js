import { skylineLayers } from 'slop3.js/voxel/skyline'

export function skyline(height: number, cliff: number) {
  const layers = Array.from({ length: 12 }, (_, i) => i)
  const column = new Uint16Array(12 * 64).fill(1)
  const west = new Uint16Array(cliff * 64).fill(1)
  return skylineLayers(4, 0, column, [west], layers, height, 1)
}
