import { expect, test } from 'vitest'
import { smooth, mix, angleDifference, wrapAngle, smoothstep } from '../src/animation/interpolation.js'

test('clamp only the eased parameter and allow linear extrapolation', () => {
  expect([-.5, 0, .25, 1, 2].map(smooth)).toEqual([0, 0, .15625, 1, 1])
  expect(mix(4, -2, 1.5)).toBe(-5)
})

test('take the shorter arc around a turn and support reversed ramp edges', () => {
  expect(angleDifference(Math.PI - .2, -Math.PI + .1)).toBeCloseTo(.3)
  expect(wrapAngle(2 * Math.PI + .12)).toBeCloseTo(.12)
  expect(smoothstep(4, 0, 3)).toBe(.15625)
})
