import { expect, test } from 'vitest'
import { mountainSpine } from '../src/terrain/ridge.js'

test('trace one connected inland route without crossing a straight coastal inlet', () => {
  const shape = { width: 256, depth: 128, scale: 1, inlandDistance: (x: number) => Math.abs(x) - 5 }
  const ridge = mountainSpine(shape, [-70, 30], 9)
  expect(ridge.length).toBeGreaterThan(2)
  expect(ridge.every(([x]) => x < -5)).toBe(true)
  expect(mountainSpine({ ...shape, inlandDistance: () => 0 }, [8, 2], 0)).toEqual([[8, 2]])
})
