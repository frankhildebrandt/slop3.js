import { expect, test } from 'vitest'
import { SkyCache } from '../src/lighting/sky-cache.js'

test('traces horizontal profiles once and caches zero diffuse light per signed layer', () => {
  let reads = 0, caves = 0
  const sky = new SkyCache({
    size: 2, border: 1,
    profile: (x, z) => { reads++; return x + z },
    direct: (roof, y) => y > roof ? 1 : 0,
    diffuse: (profile, x, _, z) => { caves++; return profile(x + 1, z) - 1 },
  })
  expect(sky.exposure(0, 1, 0)).toBe(1)
  expect(caves).toBe(0)
  expect(sky.exposure(0, -.5, 0)).toBe(0)
  expect(sky.exposure(0, -.1, 0)).toBe(0)
  expect(sky.exposure(0, -1.1, 0)).toBe(0)
  expect([reads, caves]).toEqual([2,2])
})

test('averages only wet sources under a corner and isolates the next layer', () => {
  let visits = 0
  const sky = new SkyCache({
    size: 1, border: 1, profile: x => x, direct: x => x ? .5 : 1,
    wet: (x, y, z) => { visits++; return y === -1 && (!x || !z) },
  })
  expect(sky.waterCorner(0, 0, 0)).toBe(2.5 / 3)
  expect(sky.waterCorner(0, -.25, 0)).toBe(2.5 / 3)
  expect(sky.waterCorner(0, .25, 0)).toBe(0)
  expect(visits).toBe(8)
})

test('bypasses the cache beyond the halo without wrapping onto another row', () => {
  const sky = new SkyCache({ size: 1, border: 0, profile: x => x, direct: x => Number(x === 0) })
  expect(sky.exposure(1, 0, -1)).toBe(0)
  expect(sky.exposure(0, 0, 0)).toBe(1)
  expect(() => sky.waterCorner(-1, 0, 0)).toThrow(RangeError)
})
