import { CellLattice } from 'slop3.js/voxel/lattice'

export function locate(x: number, y: number) {
  const volume = new CellLattice(8, 6, [-4, -2, -3])
  const index = volume.index(x, y, 0)
  return { index, point: volume.coordinates(index) }
}
