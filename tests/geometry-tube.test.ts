import { expect, test } from 'vitest'
import { tube } from '../src/geometry/tube.js'

test('a textured tube closes both ends and keeps a full UV interval at the coincident seam', () => {
  const data = tube([[0, 0, 0, 2, 1], [0, 1, 0, 1, 1], [0, 4, 0, .5, 1]], 4)
  expect(data.positions).toHaveLength(45)
  expect(data.positions.slice(3, 6)).toEqual([2, 0, 0])
  expect(data.uvs.slice(8, 12)).toEqual([1, 0, 0, .25])
  expect(data.seams).toEqual([0, 4, 5, 9, 10, 14])
  expect(data.indices).toHaveLength(60)
  expect(data.indices.slice(0, 6)).toEqual([0, 5, 6, 0, 6, 1])
  expect(data.indices.slice(-6)).toEqual([0, 2, 3, 10, 13, 12])
})

test('appended horizontal tubes reuse the arrays and offset caps, walls and seams', () => {
  const out = tube([[0, 0, 0, 1, 1], [0, 0, 1, 1, 1]], 3)
  const next = tube([[0, 0, 0, 1, 1], [3, 0, 0, 0, 0]], 4, out)
  expect(next).toBe(out)
  expect(out.seams).toEqual([0, 3, 4, 7, 8, 12, 13, 17])
  expect(Math.min(...out.indices.slice(24))).toBe(8)
  expect(Math.max(...out.indices)).toBe(17)
  expect(out.positions.slice(27, 30)).toEqual([0, 0, 1])
})

test('a malformed ring does not partially append geometry', () => {
  const out = tube([[0, 0, 0, 1, 1], [0, 1, 0, 1, 1]])
  const original = structuredClone(out)
  for (const radius of [-1, Infinity, NaN]) {
    expect(() => tube([[0, 0, 0, 1, 1], [1, 0, 0, radius, 1]], 5, out)).toThrow(RangeError)
  }
  expect(() => tube([[0, 0, 0, 1, 1], [0, 0, 0, 1, 1]], 5, out)).toThrow(RangeError)
  expect(() => tube([], 8, out)).toThrow(RangeError)
  expect(out).toEqual(original)
})
