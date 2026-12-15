import { expect, test } from 'vitest'
import { neighborAt, neighborhood } from '../src/voxel/neighborhood.js'

test('wrap local coordinates into cardinal and diagonal columns with X fastest', () => {
  const n = Array.from({ length: 8 }, (_, i) => new Uint16Array(8).fill(i + 1))
  const center = new Uint16Array(8)
  center[7] = 22
  const read = neighborhood(2, center, n, (data, x, y, z) => data?.[x + 2 * z + 4 * y] ?? 0)
  expect(read(1, 1, 1)).toBe(22)
  expect([[-1, 0], [2, 0], [0, -1], [0, 2], [-1, -1], [2, -1], [-1, 2], [2, 2]]
    .map(([x, z]) => read(x, 0, z))).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  expect(neighborAt(2, center, n, -2, -2)).toBe(n[4])
  expect(neighborAt(2, center, n, -3, 2)).toBeUndefined()
})

test('clip before direct indexing, with independent outside and vertical sentinels', () => {
  const center = { data: new Uint16Array(8).fill(1) }
  const read = neighborhood(2, center, [], (c, x, y, z) => c ? y : 10 * x + z, {
    minX: -2, minZ: -2, maxX: 1, maxZ: 2, minY: -5, maxY: 2, below: 3, above: 4,
    outside: y => y + 100,
  })
  expect(read(0, 1, 1)).toBe(1)
  expect(read(1, 1, 1)).toBe(101)
  expect(read(-1, 0, -1)).toBe(11)
  expect(read(0, 2, 0)).toBe(4)
  expect(read(0, -5, 0)).toBe(-5)
  expect(read(0, -6, 0)).toBe(3)
  expect(read(0, -6, 2)).toBe(94)
})
