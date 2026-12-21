import { expect, test } from 'vitest'
import { pages } from '../examples/animation-paper-flight.js'
import { paperFlight } from '../src/animation/paper-flight.js'

test('all pages lift from a common origin, disappear at the seam and travel with the wind', () => {
  const start = paperFlight(0, 7, 10)
  expect(start.point(0, 0)).toEqual([0, 0, 0])
  expect(start.opacity).toBe(0)
  expect(paperFlight(1, 7).opacity).toBe(0)
  expect(paperFlight(.5, 7).opacity).toBe(1)
  expect(paperFlight(.8, 7, 5).x - paperFlight(.8, 7).x).toBeCloseTo(5)
})

test('bending and three rotations preserve the width of every horizontal strip', () => {
  const poses = pages(2.2, 6)
  for (const [i, pose] of poses.entries()) {
    if (i) expect(pose.z).toBeGreaterThanOrEqual(poses[i - 1].z)
    for (const y of [-.5, 0, .5]) {
      const left = pose.point(-.35, y), right = pose.point(.35, y)
      expect(Math.hypot(...left.map((n, k) => n - right[k]))).toBeCloseTo(.7)
    }
  }
  expect(pages(2.2, 6).map(p => p.point(.2, .4))).toEqual(poses.map(p => p.point(.2, .4)))
})

test('reject invalid flight parameters', () => {
  expect(() => paperFlight(1.1, 1)).toThrow(RangeError)
  expect(() => paperFlight(0, Infinity)).toThrow(RangeError)
  expect(() => paperFlight(.3, 0, NaN)).toThrow(RangeError)
})
