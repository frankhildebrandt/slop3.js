import { expect, test } from 'vitest'
import { DisplacementSearch } from '../src/voxel/displacement.js'

test('a short local search reaches a deep column surface or refuses a sealed edit atomically', () => {
  const shaft = { index: (_x: number, y: number) => y, volume: (_x: number, y: number) => y < 9 ? 16 : 1,
    passable: (x: number, y: number, z: number) => !x && !z && y >= 0 && y <= 9 }
  const plan = new DisplacementSearch(shaft, 16, 10, 2)
  expect(plan.makeRoom([0, 0, 0], 15)).toEqual([{ cell: [0, 9, 0], level: 16 }])
  expect(plan.makeRoom([0, 0, 0], 16)).toBeNull()
  expect(plan.makeRoom([0, 0, 0], 0)).toEqual([])
})
