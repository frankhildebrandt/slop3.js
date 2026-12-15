import { expect, test } from 'vitest'
import { columnWindow } from '../src/voxel/column-window.js'

test('indexes each overlapping column once and resolves signed coordinates in local XZ', () => {
  const queries: string[] = []
  const sample = columnWindow(3, { x: -4, z: 2, width: 5, depth: 2 }, (x, z) => {
    queries.push(x + ',' + z)
    return 10 * z + x
  }, (column, x, y, z) => [column, x, y, z])
  expect(queries).toEqual(['-2,0', '-1,0', '0,0', '-2,1', '-1,1', '0,1'])
  expect(sample(-4, -5, 2)).toEqual([-2, 2, -5, 2])
  expect(sample(0, 20, 3)).toEqual([10, 0, 20, 0])
  expect(queries).toHaveLength(6)
})

test('cannot wrap a missing column around to the next row or read a partially covered tile outside the field', () => {
  const read = columnWindow(4, { x: -1, z: 0, width: 7 }, (x, z) => x === 0 ? undefined : z, c => c ?? -1)
  expect(read(-1, 0, 4)).toBe(1)
  expect(read(0, 0, 0)).toBe(-1)
  expect(read(8, 0, 0)).toBe(-1)
  expect(read(6, 0, 0)).toBe(-1)
  expect(read(-1, 0, 7)).toBe(-1)
  expect(() => columnWindow(0, { x: 0, z: 0, width: 2 }, () => 1, Number)).toThrow(RangeError)
})
