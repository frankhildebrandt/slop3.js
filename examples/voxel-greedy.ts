import { GreedyFaces, type VoxelQuad } from 'slop3.js/voxel/greedy'

export function brickwork(band: number, gap: number) {
  const faces = new GreedyFaces(16)
  for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) {
    if (y < 6 && x >= 8 - gap && x < 8 + gap) continue
    faces.add([x, y, 0], 2, 1, Math.floor((x + y * 2) / band) % 3)
  }
  const quads: VoxelQuad[] = []
  faces.flush(quad => quads.push(quad))
  return quads
}
