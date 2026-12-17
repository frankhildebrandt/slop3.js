import { expect, test } from 'vitest'
import { ThermalField } from '../src/physics/thermals.js'

test('lift drifts downwind and disappears over water or above the ceiling', () => {
  let water = -5
  const field = new ThermalField(123, -10, 500, () => ({ height: 0, water, heat: 1 }))
  const wind = { east: 1, south: 0 }
  const warm = field.lift([105, 50, 37], 0, { east: 0, south: 0 }, 1)
  expect(warm).toBeGreaterThan(0)
  expect(field.lift([126, 50, 37], 0, wind, 1)).toBeCloseTo(warm)
  expect(field.lift([126, 500, 37], 0, wind, 1)).toBe(0)
  water = 1
  expect(field.lift([126, 50, 37], 0, wind, 1)).toBe(0)
})
