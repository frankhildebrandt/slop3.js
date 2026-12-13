import { expect, test } from 'vitest'
import { emissiveTilesWgsl } from '../src/webgpu/emissive-tiles.js'
import { weatherCoatWgsl } from '../src/webgpu/surface-weather.js'
import { tileTintWgsl, atlasTilesWgsl } from '../src/webgpu/atlas-tiles.js'
import { surfaceGrainWgsl } from '../src/webgpu/surface-detail.js'

const flow = [.25, 0, .25] as const
const flicker = [0, .5, .125] as const
const grid = 32, waterline = .75

test('only the specified emissive tile is excluded from accumulating water', () => {
  const emissive = emissiveTilesWgsl({ flow, flicker })
  expect(emissive).toContain('vec2f(0.25, 0)) / 0.25')
  expect(emissive).toContain('vec2f(0, 0.5)) / 0.125')
  expect(weatherCoatWgsl({ grid, waterline, exclude: flow })).toContain('vec2f(0.25, 0)) / 0.25')
  expect(weatherCoatWgsl({ grid, waterline })).not.toContain('let skipped')
  for (const tile of [[0, 0, 0], [.75, 0, .5], [0, -1, .1], [NaN, 0, 1]] as const) {
    expect(() => emissiveTilesWgsl({ flow, flicker: tile })).toThrow(RangeError)
    expect(() => weatherCoatWgsl({ grid, waterline, exclude: tile })).toThrow(RangeError)
  }
})

test('emission tiles may touch but cannot shadow each other', () => {
  expect(() => emissiveTilesWgsl({ flow, flicker: flow })).toThrow(RangeError)
  expect(() => emissiveTilesWgsl({ flow, flicker: [.45, .2, .2] })).toThrow(RangeError)
  expect(() => emissiveTilesWgsl({ flow, flicker: [.5, 0, .25] })).not.toThrow()
  expect(() => emissiveTilesWgsl({ flow, flicker: [.25, .25, .25] })).not.toThrow()
  expect(() => emissiveTilesWgsl({ flow: [.1, 0, .2], flicker: [.3, 0, .2] })).not.toThrow()
})

const atlas = { columns: 3, tile: 64, gutter: 4 }

test('tile gradients use the padded stride before wrapping local texture coordinates', () => {
  const wgsl = tileTintWgsl + atlasTilesWgsl(atlas)
  expect(wgsl).toContain('fn rockColor(')
  expect(wgsl).toContain('vec2f(cell) * 72.')
  expect(wgsl).toContain('dx * ' + 64 / 216)
  expect(wgsl.indexOf('dpdx(uv)')).toBeLessThan(wgsl.indexOf('fract(uv.x)'))
  for (const invalid of [{ columns: 0 }, { tile: 2.3 }, { gutter: -1 }, { tile: 65536 }]) {
    expect(() => atlasTilesWgsl({ ...atlas, ...invalid })).toThrow(RangeError)
    expect(() => surfaceGrainWgsl({ ...atlas, ...invalid })).toThrow(RangeError)
  }
})

test('detail lookup reserves slot zero and addresses only slots representable in one byte', () => {
  const standard = surfaceGrainWgsl(atlas)
  expect(standard).toContain('slot >= 16')
  expect(standard).toContain('dx * ' + 1 / (4 * (1 + 2 / 32)))
  const wide = surfaceGrainWgsl({ ...atlas, slots: 8, padding: .125 })
  expect(wide).toContain('slot >= 64')
  expect(wide).toContain('dx * 0.1')
  for (const bad of [{ slots: 1 }, { slots: 17 }, { padding: 0 }, { padding: NaN }, { padding: .51 }]) {
    expect(() => surfaceGrainWgsl({ ...atlas, ...bad })).toThrow(RangeError)
  }
})
