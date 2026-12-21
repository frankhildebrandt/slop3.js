import { expect, test } from 'vitest'
import { splitSheet } from '../examples/geometry-torn-edge.js'
import { tornEdge } from '../src/geometry/torn-edge.js'

test('torn edges are bounded, pinned at both ends and deterministic per seed', () => {
  const first = tornEdge(128, 45)
  expect(first).toHaveLength(129)
  expect(first[0]).toBe(0)
  expect(first[128]).toBe(0)
  expect(first.every(d => d >= -1 && d <= 1)).toBe(true)
  expect(tornEdge(128, 45)).toEqual(first)
  expect(tornEdge(128, 46)).not.toEqual(first)
  expect(tornEdge(128, 45, 1)).not.toEqual(first)
})

test('the two contours meet exactly on each row and preserve winding', () => {
  const { left, right } = splitSheet(42, .17)
  expect(left.slice(1, -1)).toEqual(right.slice(1, -1).reverse())
})

test('validate the segment count, integer seed and mixing fraction', () => {
  for (const args of [[1, 0], [3.5, 0], [12, .5], [12, NaN], [8, 4, Infinity], [8, 4, -.1]] as const) {
    expect(() => tornEdge(args[0], args[1], args[2])).toThrow(RangeError)
  }
})
