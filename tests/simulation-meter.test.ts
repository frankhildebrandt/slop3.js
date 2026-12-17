import { expect, test } from 'vitest'
import { DepletingMeter } from '../src/simulation/meter.js'

test('carry partial empty periods across frames and stop charging after refilling', () => {
  const meter = new DepletingMeter(100, 40, 4)
  expect(meter.drain(.1)).toBe(false)
  expect(meter.drain(20, 2)).toBe(true)
  expect(meter.value).toBe(0)
  expect(meter.emptyTicks(3)).toBe(0)
  expect(meter.emptyTicks(9.1)).toBe(3)
  meter.fill(120)
  expect(meter.value).toBe(100)
  expect(meter.emptyTicks(5)).toBe(0)
  expect(() => new DepletingMeter(0, 40, 4)).toThrow()
})
