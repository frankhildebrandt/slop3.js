import { expect, test } from 'vitest'
import { offsetCurve, offsetPoint } from '../src/geometry/offset-curve.js'

test('a rising path keeps both rails level across the track, including at the ends', () => {
  const rows = offsetCurve(t => [3 * t, 2 * t, 4 * t], 2, .25)
  expect(rows).toHaveLength(3)
  expect(rows[0].at).toEqual([0, 0, 0])
  expect(rows[2].at).toEqual([3, 2, 4])
  expect(rows[0].normal[0]).toBeCloseTo(-.8)
  expect(rows[2].normal[2]).toBeCloseTo(.6)
  expect(offsetPoint(rows[1], 5, .2)[1]).toBe(1.2)
  expect(offsetPoint(rows[1], 5)[0]).toBe(-2.5)
  expect(offsetPoint(rows[1], -5)[2]).toBeCloseTo(-1)
})

test('the two offsets of a bend stay a constant distance apart without sampling past the ends', () => {
  const rows = offsetCurve(t => {
    expect(t).toBeGreaterThanOrEqual(0)
    expect(t).toBeLessThanOrEqual(1)
    return [t, 0, t * t]
  }, 8)
  for (const row of rows) {
    const a = offsetPoint(row, .7), b = offsetPoint(row, -.7)
    expect(Math.hypot(a[0] - b[0], a[2] - b[2])).toBeCloseTo(1.4)
  }
  expect(() => offsetCurve(t => [t, 0, 0], 2.5)).toThrow(RangeError)
  expect(() => offsetCurve(t => [t, 0, 0], 2, -1)).toThrow(RangeError)
  expect(() => offsetCurve(t => [0, t, 0], 2)).toThrow(RangeError)
})

test('a curve callback may reuse a single scratch tuple for every sample', () => {
  const scratch: [number, number, number] = [0, 0, 0]
  const sections = offsetCurve(t => {
    scratch[0] = t * 6
    return scratch
  }, 2)
  expect(sections.map(section => offsetPoint(section, 2))).toEqual([[0, 0, 2], [3, 0, 2], [6, 0, 2]])
})
