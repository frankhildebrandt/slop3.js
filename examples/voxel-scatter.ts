import { scatterPatches } from 'slop3.js/voxel/scatter'

export function meadow(data: Float32Array, size: number, grid: number, jitter: number, density: number,
  random: (x: number, z: number, lane: number) => number) {
  const map = { data, size, x: 0, z: 0 }
  return scatterPatches(map, {
    grid, spacing: size / grid, jitter, lift: .4, random,
    offsets: [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]],
    chance: quality => quality * density,
  })
}
