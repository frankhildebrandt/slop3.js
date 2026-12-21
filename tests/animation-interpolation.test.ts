import { expect, test } from 'vitest'
import { smooth, mix, angleDifference, wrapAngle, smoothstep, smoothWindow } from '../src/animation/interpolation.js'

test('clamp only the eased parameter and allow linear extrapolation', () => {
  expect([-.5, 0, .25, 1, 2].map(smooth)).toEqual([0, 0, .15625, 1, 1])
  expect(mix(4, -2, 1.5)).toBe(-5)
})

test('take the shorter arc around a turn and support reversed ramp edges', () => {
  expect(angleDifference(Math.PI - .2, -Math.PI + .1)).toBeCloseTo(.3)
  expect(wrapAngle(2 * Math.PI + .12)).toBeCloseTo(.12)
  expect(smoothstep(4, 0, 3)).toBe(.15625)
})

test('smooth windows give a plateau or a single peak, with a clamped fade on each side', () => {
  const values = [-1, 0, .25, 1, 2, 3, 3.75, 4, 5].map(t => smoothWindow(0, 1, 3, 4, t))
  expect(values).toEqual([0, 0, .15625, 1, 1, 1, .15625, 0, 0])
  expect(smoothWindow(1, 2, 2, 3, 2)).toBe(1)
  expect(() => smoothWindow(0, 0, 2, 3, 0)).toThrow(RangeError)
  expect(() => smoothWindow(0, 2, 1, 3, 0)).toThrow(RangeError)
})
