import { expect, test } from 'vitest'
import { Travel, cruiseSeconds } from '../src/animation/travel.js'

test('a 72 m run accelerates for three seconds, cruises for three and stops at nine', () => {
  const run = new Travel(72, { speed: 12, acceleration: 4 })
  expect(run.duration).toBe(9)
  expect([-5, 0, 1, 3, 4, 6, 8, 9, 12].map(t => run.at(t))).toEqual([0, 0, 2, 18, 30, 54, 70, 72, 72])
})

test('short journeys lower the peak speed to fill the requested minimum time', () => {
  const run = new Travel(16, { speed: 30, acceleration: 4, minimumDuration: 8 })
  expect(run.duration).toBe(8)
  expect([2, 4, 6].map(t => run.at(t))).toEqual([2, 8, 14])
  for (const length of [0, -1, Infinity, NaN]) expect(() => new Travel(length, { speed: 1, acceleration: 2 })).toThrow(RangeError)
})

test('a timed ramp integrates speed relative to cruise including both stops', () => {
  expect([-1, 0, 1, 2, 5, 8, 9, 10, 12].map(t => cruiseSeconds(t, 10, 2)))
    .toEqual([0, 0, .25, 1, 4, 7, 7.75, 8, 8])
  expect(cruiseSeconds(1, 6, 0)).toBe(1)
  expect(() => cruiseSeconds(2, 10, 6)).toThrow(RangeError)
})
