import { expect, test } from 'vitest'
import { blend, paintSurface, pixel, writeAtlasTile } from '../src/materials.js'

function atlas() {
  const channel = () => new Uint8ClampedArray(4 * 5 * 4)
  return { width: 4, color: channel(), normal: channel(), emissive: channel() }
}

test('atlas tiles repeat into padding and pack the normal, matte finish, relief and light', () => {
  const surface = paintSurface((_u, _v, i) => ({
    color: [i, i, i], roughness: .5, height: .25, emission: .4,
  }), 2, 3)
  const target = atlas()
  writeAtlasTile(surface, target, { x: 0, y: 0, gutter: 1, reliefFloor: 128, emissionTint: [255, 100, 0] })
  expect(pixel(-1, -1, 2, 3)).toBe(5)
  expect([...target.color.slice(0, 4)]).toEqual([5, 5, 5, 255])
  expect([...target.color.slice(-4)]).toEqual([0, 0, 0, 255])
  expect([...target.normal.slice(0, 4)]).toEqual([128, 128, 128, 160])
  expect([...target.emissive.slice(0, 4)]).toEqual([102, 40, 0, 255])
  expect(() => writeAtlasTile(surface, target, { x: 1, y: 0, gutter: 1 })).toThrow(RangeError)
})

test('partially transparent tiles keep flat relief and color dabs preserve uncovered pixels', () => {
  const tile = paintSurface(() => ({ color: [1, 2, 3], alpha: 0, height: 1, roughness: .9 }), 2)
  blend(tile, 0, [0, 0, 0], 0, 0)
  expect(tile.heights[0]).toBe(1)
  blend(tile, 0, [7, 9, 12], .25, .5)
  expect([...tile.colors.slice(0, 4)]).toEqual([7, 9, 12, 128])
  expect(tile.heights[0]).toBe(.25)
  const target = atlas()
  writeAtlasTile(tile, target, { x: 0, y: 0 })
  expect(target.normal[3]).toBe(255)
})
