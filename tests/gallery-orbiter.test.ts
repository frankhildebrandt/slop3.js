import { expect, test } from 'vitest'
import { explorer } from '../demo/gpu/effects/orbiter/model.js'

test('reassembles a sealed suit, lit visor and thrusters without internal faces', () => {
  const { vertices, cells, packed } = explorer()
  expect(vertices.length % 48).toBe(0)
  expect(vertices.length / 48).toBeLessThan(cells * 3)
  expect(vertices.length).toBeGreaterThan(60000)
  expect(packed).toBeLessThan(40 ** 3 * 2)
  expect(vertices.every(Number.isFinite)).toBe(true)
  const colors = new Set(vertices.filter((_, i) => i % 8 === 3))
  for (const color of [1, 4, 6, 7]) expect(colors.has(color)).toBe(true)
})
