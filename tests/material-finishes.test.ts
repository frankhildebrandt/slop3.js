import { createHash } from 'node:crypto'
import { expect, test } from 'vitest'
import { matteFinish, skinFinish, metalFinish, woodFinish, hairFinish, leatherFinish, clothFinish } from '../src/materials/finishes.js'

const digest = (pixels: Uint8ClampedArray) => createHash('sha256').update(pixels).digest('hex').slice(0, 16)

test.each([
  [matteFinish, 'ecd13b292695386c', '50dbfe164c08feb8', [6, 0.12, 0.82, 0]],
  [skinFinish, '6c70273d8bcdf6c1', '711e4843616cbe50', [4, 0.07, 0.6, 0]],
  [metalFinish, '823bc90e80117102', 'f3c67863ef228e67', [6, 0.3, 0.4, 0.34]],
  [woodFinish, '8cc7595420971642', '597438a579367cc7', [9, 0.55, 0.84, 0]],
  [hairFinish, '7291032b558284c9', '9ff09636e42fce1a', [9, 0.9, 0.5, 0]],
  [leatherFinish, 'beb0cd4eb98c89bd', 'cb26ee6de9686569', [8, 0.5, 0.7, 0]],
  [clothFinish, '37703d98f33cac0f', 'bdd3859107b1d84f', [14, 0.45, 0.9, 0]],
] as const)('%s preserves the source multiplier, tangent normals and surface response', (make, color, normal, response) => {
  const tile = make()
  expect([tile.width, tile.height]).toEqual([128, 128])
  expect(digest(tile.color)).toBe(color)
  expect(digest(tile.normal)).toBe(normal)
  expect([tile.density, tile.normalScale, tile.roughness, tile.metalness]).toEqual(response)
})

test('higher resolutions keep the repeat domain and allocate independent maps', () => {
  const a = clothFinish(), b = clothFinish(256)
  expect(b.normal.byteLength).toBe(4 * 256 * 256)
  expect(b.density).toBe(a.density)
  for (const i of [0, 13, 50, 99, 127]) {
    expect(b.color[4 * (2 * i * 256 + 2 * i)]).toBe(a.color[4 * (i * 128 + i)])
  }
  expect(() => woodFinish(0)).toThrow(RangeError)
})
