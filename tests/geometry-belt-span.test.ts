import { expect, test } from 'vitest'
import { beltDrive } from '../examples/geometry-belt-span.js'
import { beltSpan, type Pulley } from '../src/geometry/belt-span.js'

test('both contact radii are perpendicular to the belt on offset unequal pulleys', () => {
  const { driver, guide, top, bottom } = beltDrive(34, 60)
  expect(top.from[1]).toBeLessThan(bottom.from[1])
  for (const { from, to, length, angle } of [top, bottom]) {
    const dx = to[0] - from[0], dy = to[1] - from[1]
    expect(length).toBeCloseTo(Math.hypot(dx, dy))
    expect(angle).toBeCloseTo(Math.atan2(dy, dx))
    for (const [[x, y, r], [px, py]] of [[driver, from], [guide, to]] as const) {
      expect(Math.hypot(px - x, py - y)).toBeCloseTo(r)
      expect((px - x) * dx + (py - y) * dy).toBeCloseTo(0)
    }
  }
})

test('reversing the axes and side preserves the same physical span', () => {
  const a: Pulley = [0, 0, 2], b: Pulley = [0, 8, 2]
  const top = beltSpan(a, b)
  expect(top.from).toEqual([-2, 0])
  expect(top.to).toEqual([-2, 8])
  expect(top.length).toBe(8)
  expect(beltSpan(b, a, -1).to).toEqual(top.from)
})

test('reject nested, concentric, non-finite and degenerate pulleys', () => {
  for (const wheel of [[1, 0, 1], [1, 0, 2], [0, 0, 3], [99, 0, 0], [9, Infinity, 4], [3, 5, NaN]] as const) {
    expect(() => beltSpan([0, 0, 3], wheel)).toThrow(RangeError)
  }
})
