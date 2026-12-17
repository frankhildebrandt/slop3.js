import { expect, test } from 'vitest'
import { ExposureHealth, validHealth } from '../src/simulation/health.js'

test('carry grace across saves, apply only the exposed portion of a tick and respect a nonlethal floor', () => {
  const meter = new ExposureHealth(100, 4)
  expect(meter.tick(3, -20, true)).toBe(true)
  expect(meter.health).toBe(100)
  const copy = new ExposureHealth(100, 4, meter.snapshot())
  copy.tick(2, -20, true)
  expect(copy.snapshot()).toEqual({ health: 80, exposure: 4 })
  copy.tick(1, 10)
  expect(copy.snapshot()).toEqual({ health: 90, exposure: 0 })
  expect(copy.drain(1000, 5)).toBe(true)
  expect(copy.health).toBe(5)
  expect(copy.hurt(10)).toBe(false)
  expect(validHealth({ health: Infinity, exposure: 0 }, 100, 4)).toBe(false)
})
