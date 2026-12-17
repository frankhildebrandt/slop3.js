import { expect, test } from 'vitest'
import { steadyLeg, cruiseSpeed, travel } from '../src/animation/cruise.js'

test('cruise legs meet the adjoining segment at a bounded speed', () => {
  expect(steadyLeg(1, 100, 10)).toBe(15)
  expect(steadyLeg(40, 100, 10)).toBe(30)
  expect(cruiseSpeed(12, 100, 10, 5)).toBe(30)
  expect(travel(.5, 0, 2)).toBe(.25)
  expect(travel(.5, 2, 0)).toBe(.75)
  expect((travel(1, 0, 2) - travel(.9999, 0, 2)) / .0001).toBeCloseTo(2)
})
