import { VoxelEdits } from 'slop3.js/voxel/edits'

export function pathTiles(size: number, row: number) {
  const tiles = new VoxelEdits(size, i => [i % 24, 0, Math.floor(i / 24)])
  for (let i = 0; i < 24 * 12; i++) tiles.set(i, 1)
  const dirty = new Set<string>()
  for (let x = 3; x < 21; x++) {
    for (const key of tiles.set(x + row * 24)) dirty.add(key)
  }
  return { tiles, dirty }
}
