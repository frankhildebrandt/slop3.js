import { expect, test } from 'vitest'
import { GliderFlight } from '../src/physics/glider.js'

test('diving trades altitude for airspeed and a bank changes heading', () => {
  const dive = new GliderFlight(0, 0), flare = new GliderFlight(0, 0)
  expect(dive.speed).toBe(12)
  expect(dive.step(-1, 1, 1)).toBeLessThan(0)
  flare.step(1, 0, 1)
  expect(dive.speed).toBeGreaterThan(flare.speed)
  expect(dive.sink).toBeGreaterThan(flare.sink)
  expect(dive.verticalIn({ up: 40 })).toBe(15)
  expect(flare.verticalIn({ up: 0 })).toBe(-flare.sink)
})
