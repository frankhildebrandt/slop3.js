import { expect, test } from 'vitest'
import { boxUvs } from '../src/geometry.js'

test('box UVs keep model scale and offsets across X, Y and Z facing triangles', () => {
  const positions = new Float64Array([
    1, 2, 3, 1, 2, 8, 1, 4, 3,
    1, 2, 3, 5, 2, 3, 1, 2, 8,
    1, 2, 3, 5, 2, 3, 1, 4, 3,
  ])
  expect(boxUvs(positions)).toEqual(new Float32Array([
    3, 2, 8, 2, 3, 4,
    1, 3, 5, 3, 1, 8,
    1, 2, 5, 2, 1, 4,
  ]))
})

test('equal normal components prefer X over Y and Y over Z', () => {
  expect([...boxUvs([1, 2, 3, 2, 1, 3, 1, 2, 4])]).toEqual([3, 2, 3, 1, 4, 2])
  expect([...boxUvs([1, 2, 3, 2, 2, 3, 1, 3, 2])]).toEqual([1, 3, 2, 3, 1, 2])
  expect(boxUvs([])).toHaveLength(0)
  expect(() => boxUvs([0, 1, 2])).toThrow(RangeError)
})
