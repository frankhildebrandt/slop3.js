import { expect, test } from 'vitest'
import { pathClear, orientedOverlap } from '../src/physics/obstacles.js'

test('rotated obstacles use all four separating axes and route samples include endpoints', () => {
  const box = (yaw: number, x: number, y: number, z: number) =>
    orientedOverlap([0, 0, 0], yaw, 1, 3, 0, 2, [x, y, z], [[x - .3, y, z - .3], [x + .3, y + 1, z + .3]])
  expect(box(0, 2, 0, 0)).toBe(false)
  expect(box(Math.PI / 2, 2, 0, 0)).toBe(true)
  expect(box(Math.PI / 4, 2, 0, -2)).toBe(false)
  expect(box(Math.PI / 4, 2, 0, 2)).toBe(true)
  expect(box(0, 0, 2, 0)).toBe(false)
  expect(pathClear([[0, 0, 0], [1, 0, 0], [1, 0, 1]], .25, ([, , z]) => z !== .75)).toBe(false)
  expect(() => pathClear([], 0, () => true)).toThrow(RangeError)
})
