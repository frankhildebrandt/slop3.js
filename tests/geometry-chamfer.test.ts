import { expect, test } from 'vitest'
import { chamferedPrism } from '../src/geometry/chamfer.js'

test('produce eight flat sides, a narrow foot and two closed caps without a renderer', () => {
  const points = chamferedPrism({ halfWidth: 2, halfDepth: 1, bottom: 3, height: 2, bevel: .25, taper: .5 })
  expect(points).toHaveLength(8 * 4 * 9)
  expect(points.slice(0, 9)).toEqual([-.875, 3, -.5, -1, 3, -.375, -2, 5, -.75])
  expect(points.slice(18, 27)).toEqual([0, 5, 0, -1.75, 5, -1, -2, 5, -.75])
  expect(points.slice(27, 36)).toEqual([0, 3, 0, -1, 3, -.375, -.875, 3, -.5])
})

test('without a cut, the four rectangular walls have no zero-area faces', () => {
  const shape = { halfWidth: 2, halfDepth: 1, height: 1, bevel: 0 }
  const positions = chamferedPrism(shape)
  expect(positions.length).toBe(4 * 4 * 9)
  expect(positions.slice(0, 3)).toEqual([-2, 0, -1])
  for (const bevel of [-1, 1, 3, NaN]) expect(() => chamferedPrism({ ...shape, bevel })).toThrow(RangeError)
  expect(() => chamferedPrism({ ...shape, taper: 0 })).toThrow(RangeError)
})
