import { expect, test } from 'vitest'
import { lightPalette } from '../src/lighting/palette.js'

test('native RGBA words start dark and use the shared distance scale, including for dimmer short emitters', () => {
  const palette = lightPalette([1, .5, .25], 2, { range: 4, power: 2, alpha: .6 })
  expect(palette).toBeInstanceOf(Uint32Array)
  expect([...new Uint8Array(palette.buffer)]).toEqual([0, 0, 0, 0, 16, 8, 4, 153, 64, 32, 16, 153])
})

test('full intensity preserves linear RGB and refuses values that would wrap a byte', () => {
  const palette = lightPalette([0, .5, 1], 255)
  expect([...new Uint8Array(palette.buffer).slice(-4)]).toEqual([0, 128, 255, 255])
  for (const levels of [0, 3.5, 256]) expect(() => lightPalette([0, 0, 1], levels)).toThrow(RangeError)
  expect(() => lightPalette([1.1, 0, 0], 4)).toThrow(RangeError)
  expect(() => lightPalette([0, 0, 0], 4, { range: 3 })).toThrow(RangeError)
  expect(() => lightPalette([0, 0, 0], 4, { power: -1 })).toThrow(RangeError)
  expect(() => lightPalette([0, 0, 0], 4, { alpha: NaN })).toThrow(RangeError)
})
