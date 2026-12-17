import { LiquidPressure } from 'slop3.js/voxel/pressure'
import { CellLattice } from 'slop3.js/voxel/lattice'

export function pools(left: number, right: number) {
  const grid = new CellLattice(5, 3)
  const a = grid.index(1, 0, 1), b = grid.index(2, 0, 1)
  const water = new Map([[a, left], [b, right]])
  const pressure = new LiquidPressure(grid, 64, (x, y, z) => water.get(grid.index(x, y, z)) ?? -1)
  pressure.equalize([a], water)
  return [water.get(a)!, water.get(b)!]
}
