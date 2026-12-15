import { expect, test } from 'vitest'
import { mosaic } from '../demo/gpu/effects/koi/model.js'

test('streams each mosaic panel with its neighbours while keeping shared borders and reveal groups', () => {
  const data = mosaic()
  expect(data.instances.length).toBe(data.panels * 8 * 8 * 8)
  expect(data.transfers).toBeLessThan(data.panels * 2)
  expect(data.instances.every(Number.isFinite)).toBe(true)
  expect(data.instances.filter((_,i) => i % 8 === 7 && data.instances[i] > 0).length).toBeGreaterThan(1200)
  expect(data.instances[2]).toBe(data.instances[64 * 8 + 2])
  expect(data.instances[2]).not.toBe(data.instances[128 * 8 + 2])
})
