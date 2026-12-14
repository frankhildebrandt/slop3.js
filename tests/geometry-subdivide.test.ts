import { expect, test } from 'vitest'
import { subdivideTriangle } from '../src/geometry/subdivide.js'

const a = [0, 0, 0, 2], b = [4, 0, 0, 4], c = [2, 1, 9, 7]
test('bisect the longest projected span, retaining winding and sharing the interpolated seam', () => {
  const halves = subdivideTriangle([a, b, c], 2, { axes: 'xy' })
  expect(halves).toEqual([[a, [2, 0, 0, 3], c], [[2, 0, 0, 3], b, c]])
  expect(subdivideTriangle([a, b, c], 2).length).toBeGreaterThan(2)
})

test('limit the cost of small targets and reject mismatched channels', () => {
  expect(subdivideTriangle([a, b, c], .0001, { maxDepth: 2 })).toHaveLength(4)
  expect(subdivideTriangle([a, b, c], 1, { maxDepth: 0 })).toEqual([[a, b, c]])
  expect(() => subdivideTriangle([a, b, c], 0)).toThrow(RangeError)
  expect(() => subdivideTriangle([a, b, c], 1, { maxDepth: -1 })).toThrow(RangeError)
  expect(() => subdivideTriangle([a, b, c.slice(1)], 1)).toThrow(RangeError)
})
