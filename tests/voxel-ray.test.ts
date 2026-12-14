import { expect, test } from 'vitest'
import { firstVoxel } from '../src/voxel/ray.js'

test('a corner crossing skips the two cells grazed by a diagonal and reports the first entry axis', () => {
  const seen: string[] = []
  const hit = firstVoxel([.5, .5, 2], [3, 3, 0], 4, (x, y, z) => {
    seen.push([x, y, z].join(','))
    return x !== 0 || y !== 0
  })
  expect(seen).toEqual(['0,0,2', '1,1,2'])
  expect(hit?.cell).toEqual([1, 1, 2])
  expect(hit?.axis).toBe(0)
  expect(hit?.distance).toBeCloseTo(Math.SQRT1_2)
})

test('negative rays start on the inward side of a boundary and include the exact end point', () => {
  const cast = (reach: number) => firstVoxel([0, .2, .1], [-4, 0, 0], reach, x => x === -3)
  expect(cast(1.99)).toBeUndefined()
  expect(cast(2)).toEqual({ cell: [-3, 0, 0], axis: 0, distance: 2 })
  expect(firstVoxel([1, 1, 1], [0, 0, -1], 0, () => true)?.cell).toEqual([1, 1, 0])
  expect(firstVoxel([.1, .2, .3], [1, 0, 0], 1, () => true)?.axis).toBe(-1)
  expect(firstVoxel([1, 2, 3], [0, 0, 0], 5, () => true)).toBeUndefined()
})

test('reject unbounded or invalid traces before sampling', () => {
  for (const r of [-1, NaN, Infinity]) {
    expect(() => firstVoxel([0, 0, 0], [1, 0, 0], r, () => true)).toThrow(RangeError)
  }
  expect(() => firstVoxel([0, NaN, 0], [1, 0, 0], 1, () => true)).toThrow(RangeError)
  expect(() => firstVoxel([1, 2, 3], [Infinity, 0, 0], 1, () => true)).toThrow(RangeError)
})
