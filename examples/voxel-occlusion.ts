import { SectionOcclusion } from 'slop3.js/voxel/occlusion'

export function chamber(side: number, gap: number) {
  const section = new SectionOcclusion(side, new Uint8Array([0, 1]))
  const cells = new Uint16Array(side ** 3).fill(1)
  return section.classify(cells, 0, 0, (x, y, z) => Number([x >= 0, x < side, z >= 0, z < side, y < side, y >= 0][gap]))!
}
