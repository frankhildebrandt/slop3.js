import { expect, test } from 'vitest'
import { Drift } from '../src/animation/drift.js'

test('accumulate velocity in seconds without jumps on pauses or seeks', () => {
  const wind = new Drift(.25)
  wind.update(9, 10, 5)
  wind.update(9.125, -4, 8)
  wind.update(25, 6, -8)
  wind.update(5, 2, 30)
  expect([wind.east, wind.south]).toEqual([1, -1])
  wind.update(5.25, 0, 2)
  expect(wind.south).toBe(-.5)
})

test('keep independent clocks and require a finite positive step', () => {
  const tide = new Drift(1)
  tide.update(0, 1, 1)
  const air = new Drift()
  air.update(100, 10, -10)
  air.update(102, 10, -10)
  expect([air.east, air.south, tide.east]).toEqual([1, -1, 0])
  for (const n of [NaN, -1, Infinity, 0]) expect(() => new Drift(n)).toThrow(RangeError)
})
