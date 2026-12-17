import { expect, test } from 'vitest'
import { IslandShape } from '../src/terrain/islands.js'

test('stretch a seeded coastline, preserve the landward sign and project archipelago centers', () => {
  const shape = new IslandShape(89, 512, 'archipelago', 256)
  expect(shape.inlandDistance(0, 0)).toBeGreaterThan(0)
  expect(shape.inlandDistance(280, 0)).toBeLessThan(0)
  expect(shape.islets()).toHaveLength(3)
  for (const [x, z] of shape.islets()) {
    expect(shape.inlandDistance(x, z)).toBeGreaterThan(0)
    expect(shape.offshoreShelf(x, z)).toBeCloseTo(1)
  }
  expect(new IslandShape(89, 512, 'archipelago', 256).point(.2, .4)).toEqual(shape.point(.2, .4))
  expect(() => new IslandShape(1, 0)).toThrow(RangeError)
})
