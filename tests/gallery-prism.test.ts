import { expect, test } from 'vitest'
import { prismStack } from '../demo/gpu/effects/prism/model.js'

test('shares a fixed bar with its reflection and clips instances outside the visible range', () => {
  const { model, instances } = prismStack()
  expect(model.length).toBe(36 * 4)
  expect(instances.length).toBe(64 * 2 * 8)
  expect(instances.every(Number.isFinite)).toBe(true)
  for (let i = 0; i < instances.length; i += 16) {
    expect(instances[i+3]).toBe(1)
    expect(instances[i+11]).toBe(-1)
    expect(instances[i+1]).toBe(instances[i+9])
  }
})
