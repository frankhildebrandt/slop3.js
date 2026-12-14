import { expect, test } from 'vitest'
import { canopy } from '../src/geometry/canopy.js'

const crown = [[.5, 2], [1, 1]] as const
const trunk = [[0, .5], [.75, .25]] as const

test('leave the stem open and close the crown with outward facing caps and flat sides', () => {
  const { positions, colors } = canopy({ crown, trunk, sides: 4 }, (y, leaves) => [leaves ? 0 : 1, y, 0])
  expect(positions).toHaveLength(60 * 3)
  expect(colors.length).toBe(positions.length)
  expect([...positions.slice(0, 9)]).toEqual([-.5, 0, -.5, -.5, 0, .5, -.25, .75, .25])
  expect([...colors.slice(0, 9)]).toEqual([1, 0, 0, 1, 0, 0, 1, .75, 0])
  expect([...colors.slice(-3)]).toEqual([0, 1, 0])
  const normalY = (i: number) => {
    const [x, , z, u, , v, p, , q] = positions.slice(i, i + 9)
    return (v - z) * (p - x) - (u - x) * (q - z)
  }
  expect(normalY(24 * 3)).toBeLessThan(0)
  expect(normalY(positions.length - 9)).toBeGreaterThan(0)
})

test('octagonal shoulders and four drooping fronds keep the authored heights and span', () => {
  const { positions } = canopy({
    sides: 8, crown: [[.5, 2], [.5, 1], [1, 1]],
    fronds: { base: [.9, .4], middle: [1, 2], tip: [.75, 4], halfWidth: .6 },
  }, () => [0, 1, 0])
  expect(positions.length / 3).toBe(2 * 6 * 8 + 2 * 6 * 3 + 4 * 6)
  expect(positions[0]).toBeCloseTo(-.92)
  expect([...positions.slice(-72 + 6, -72 + 9)]).toEqual([-4, .75, 0])
  expect([...positions.slice(-12, -9)]).toEqual([0, .75, 4])
})

test('reject missing, inverted or non-finite bands before filling geometry', () => {
  for (const invalid of [[], [[0, 1]], [[1, 1], [.75, 2]], [[.5, -1], [1, 2]], [[NaN, 2], [1, 1]]] as const) {
    expect(() => canopy({ crown: invalid, sides: 4 }, () => [0, 0, 0])).toThrow(RangeError)
  }
})
