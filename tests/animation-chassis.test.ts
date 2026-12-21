import { expect, test } from 'vitest'
import { chassisPose } from '../src/animation/chassis.js'

test('a level track moves all four corners equally', () => {
  expect(chassisPose(2, 4, [7, 7, 7, 7])).toEqual({ height: 7, pitch: 0, roll: 0, twist: 0 })
})

test('cross-axle articulation leaves the body level', () => {
  expect(chassisPose(2, 4, [2, -2, -2, 2])).toEqual({ height: 0, pitch: 0, roll: 0, twist: 2 })
})

test('recover every contact under simultaneous pitch, roll, heave and twist', () => {
  const wheels = [3, 5, 6, 12] as const
  const { height, pitch, roll, twist } = chassisPose(6, 8, wheels)
  expect(pitch).toBeGreaterThan(0)
  expect(roll).toBeGreaterThan(0)
  for (const [i, wheel] of wheels.entries()) {
    const x = i % 2 ? 3 : -3
    const z = i < 2 ? 4 : -4
    const plane = height + x * Math.tan(roll) / Math.cos(pitch) - z * Math.tan(pitch)
    expect(plane + (i === 0 || i === 3 ? twist : -twist)).toBeCloseTo(wheel, 10)
  }
})

test('rejects invalid geometry and missing ground data', () => {
  for (const size of [0, -1, Infinity, NaN]) {
    expect(() => chassisPose(size, 3, [0, 0, 0, 0])).toThrow(RangeError)
    expect(() => chassisPose(2, size, [0, 0, 0, 0])).toThrow(RangeError)
  }
  expect(() => chassisPose(2, 3, [0, NaN, 0, 0])).toThrow(RangeError)
  expect(() => chassisPose(2, 3, [0, 0, 0, Infinity])).toThrow(RangeError)
})
