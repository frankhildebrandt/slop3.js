import { expect, test } from 'vitest'
import { surfaceMap, sampleSurface, belowSurface } from '../src/terrain/surface-map.js'

const grid = { side: 5, rows: 3, step: 2, offsetY: 1, heights: Int16Array.of(
  -11, 33, 9, 33, 19,
  33, 33, 33, 33, 33,
  289, 33, 309, 33, 329,
) }
const paint = (i: number, rgba: Uint8Array, start: number) => rgba.set([i, 200 - i, 30], start)

test('encode shared endpoints, full 16-bit elevations and opaque RGBA at a coarser spacing', () => {
  const map = surfaceMap(grid, { base: -10, stride: 2, paint })
  expect([map.side, map.rows, map.spacing]).toEqual([3, 2, 4])
  expect([...map.elevation]).toEqual([0, 0, 20, 0, 30, 0, 44, 1, 64, 1, 84, 1])
  expect([...map.albedo.slice(-4)]).toEqual([14, 186, 30, 255])
})

test('interpolate height and color to the last texel and include the rim in a submerged test', () => {
  const map = structuredClone(surfaceMap(grid, { base: -10, stride: 2, paint }))
  expect(sampleSurface(map, 2, 2)).toEqual([150, 6, 194, 30])
  expect(sampleSurface(map, 8, 4)).toEqual([330, 14, 186, 30])
  expect(belowSurface(map, 0, 0, 4, 310)).toBe(true)
  expect(belowSurface(map, 4, 0, 4, 310)).toBe(false)
})

test('keep downsampling aligned to both ends and prevent wrapping packed heights or rows', () => {
  expect(() => surfaceMap(grid, { base: 0, paint })).toThrow(RangeError)
  expect(() => surfaceMap(grid, { base: -65536, paint })).toThrow(RangeError)
  expect(() => surfaceMap(grid, { base: -10, stride: 3, paint })).toThrow(RangeError)
  const map = surfaceMap(grid, { base: -10, stride: 2, paint })
  expect(() => sampleSurface(map, 8.1, 0)).toThrow(RangeError)
  expect(() => belowSurface(map, 0, 1, 4, 300)).toThrow(RangeError)
})
