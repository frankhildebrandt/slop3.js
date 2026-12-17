import { expect, test } from 'vitest'
import { AxisSweep } from '../src/physics/sweep.js'

test('a grounded sweep climbs a half step, hits a wall and leaves deep drops to gravity', () => {
  const feet: [number, number, number] = [0, 0, 0]
  const sweep = new AxisSweep(([x, y]) => x < 3 && (x < 1 || y >= .5), .51)
  expect(sweep.move(feet, 0, 1.5, true)).toBe(false)
  expect(feet[1]).toBeCloseTo(.5, 2)
  expect(sweep.stairRise).toBe(feet[1])
  expect(sweep.move(feet, 0, 3, true)).toBe(true)
  expect(feet[0]).toBeCloseTo(3, 2)
  sweep.move(feet, 0, -3)
  const height = feet[1]
  expect(sweep.settleStep(feet, .5)).toBe(false)
  expect(feet[1]).toBe(height)
  expect(() => sweep.move(feet, 2, Infinity)).toThrow(RangeError)
})
