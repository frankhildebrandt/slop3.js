import { expect, test } from 'vitest'
import { stripDistance } from '../src/geometry/strip-distance.js'

test('measure distance to a rotated rectangle, including the capped ends and altitude', () => {
  const axis = { east: 0, south: 1 }
  expect(stripDistance(-1, 0, 6, axis, 6, 1)).toBe(0)
  expect(stripDistance(0, -3, -10, axis, 6, 1)).toBe(5)
  expect(stripDistance(4, 0, 10, axis, 6, 1)).toBe(5)
  expect(stripDistance(-5, 3, 0, axis, 6, 1)).toBe(5)
})

test('project on perpendicular axes without changing the height component', () => {
  const axis = { east: .6, south: .8 }
  expect(stripDistance(3, -9, 4, axis, 7, 0)).toBeCloseTo(9)
  expect(stripDistance(-4, 0, 3, axis, 7, 1)).toBeCloseTo(4)
})
