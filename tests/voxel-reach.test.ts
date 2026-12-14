import { expect, test } from 'vitest'
import { CellReach } from '../src/voxel/reach.js'

test('reuse a room flood across queries, accounting for detours and the faces of a solid target', () => {
  const wall = (x: number, y: number) => x !== 1 || y === 1
  const room = new CellReach([0, 0, 0], 5, wall)
  expect(room.reaches([2, 0, 0], 3)).toBe(false)
  expect(room.reaches([2, 0, 0], 4)).toBe(true)
  expect(room.reaches([2, 0, 0], 3)).toBe(false)
  expect(room.reaches([1, 0, 0], 1)).toBe(true)
  expect(room.reaches([0, 0, 0], 0)).toBe(true)
})

test('never expand a closed origin or cross a partition, including when a later search uses a longer path', () => {
  expect(new CellReach([0, 0, 0], 1, () => false).reaches([0, 0, 0])).toBe(false)
  const room = new CellReach([-3, 1, 3], 8, x => x !== -2)
  expect(room.reaches([-1, 1, 3])).toBe(false)
  expect(room.reaches([-2, 1, 3], 1)).toBe(true)
  expect(room.reaches([-3, 1, -5])).toBe(true)
  expect(room.reaches([-3, 1, -6])).toBe(false)
})

test('reject invalid search bounds and non-cell positions before indexing scratch memory', () => {
  const open = () => true
  for (const radius of [-1, 1.5, 255]) expect(() => new CellReach([0, 0, 0], radius, open)).toThrow(RangeError)
  expect(() => new CellReach([.5, 1, 3], 1, open)).toThrow(RangeError)
  const room = new CellReach([0, 0, 0], 2, open)
  expect(() => room.reaches([0, 0, 0], 3)).toThrow(RangeError)
  expect(() => room.reaches([0, .5, 0])).toThrow(RangeError)
})
