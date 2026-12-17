import { expect, test } from 'vitest'
import { LiquidPressure } from '../src/voxel/pressure.js'

import { CellLattice } from '../src/voxel/lattice.js'

test('connected pressure balances unequal surfaces without inventing or losing liquid', () => {
  const grid = new CellLattice(7, 3)
  const left = grid.index(1, 0, 1), right = grid.index(2, 0, 1)
  const water = new Map([[left, 12], [right, 4]])
  const pressure = new LiquidPressure(grid, 16, (x, y, z) => water.get(grid.index(x, y, z)) ?? -1)
  pressure.equalize([left], water)
  expect(water.get(left)).toBe(8)
  expect(water.get(right)).toBe(8)
  expect(water.size).toBe(2)
})
