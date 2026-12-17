import { LiquidFlow } from 'slop3.js/voxel/liquid'
import { CellLattice } from 'slop3.js/voxel/lattice'

export function cascade(steps: number, volume: number) {
  const grid = new CellLattice(7, 1)
  const cells = new Int16Array(35)
  cells[grid.index(3, 4, 0)] = volume
  const flow = new LiquidFlow({
    index: (x, y, z) => grid.index(x, y, z),
    coordinates: id => grid.coordinates(id),
    compare: (a, b) => a - b,
    passable: (x, y, z) => z === 0 && x >= 0 && x < 7 && y >= 0 && y < 5,
    read: (x, y, z) => cells[grid.index(x, y, z)],
    write(x, y, z, water, falling) {
      const index = grid.index(x, y, z)
      const next = falling ? -1 : water
      if (cells[index] === next) return false
      cells[index] = next
      flow.wake(x, y, z)
      return true
    },
  }, 64, .1)
  flow.wake(3, 4, 0)
  for (let i = 0; i < steps; i++) flow.advance(.1)
  return Array.from(cells, value => value < 0 ? 64 : value)
}
