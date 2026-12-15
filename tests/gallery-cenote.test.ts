import { expect, test } from 'vitest'
import { springs } from '../demo/gpu/effects/cenote/model.js'

test('cascades descend through shared water corners, exposed limestone and open basins', () => {
  const { vertices, pools, falls, stone } = springs()
  expect(vertices.length % 24).toBe(0)
  expect(pools).toBeGreaterThan(360)
  expect(falls).toBeGreaterThan(24)
  expect(stone).toBeGreaterThan(400)
  expect(vertices.every(Number.isFinite)).toBe(true)
  const levels = new Set<number>()
  for (let i = 0; i < vertices.length; i += 8) if (vertices[i+3] === 1) levels.add(Math.round(vertices[i+1]))
  expect(levels.size).toBeGreaterThanOrEqual(4)
})
