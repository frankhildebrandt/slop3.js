import { expect, test } from 'vitest'
import { VoxelLightField } from '../src/lighting/voxel-field.js'
import { CoverageMask, coverageBand } from '../src/voxel/coverage.js'

const tones = [new Uint32Array([0, 11, 12, 13, 14]), new Uint32Array([0, 21, 22, 23, 24])]
const origin = [-5, 0, 7] as const
const sources = [{ cell: [-5, 1, 7], tone: 0 }, { cell: [-1, 1, 7], tone: 1 }] as const

test('light spreads in X, Y and Z and resolves equal levels by palette order', () => {
  const field = new VoxelLightField(5, 2, 3, tones)
  const view = new Uint32Array(field.pixels.buffer)
  for (const list of [sources, [...sources].reverse()]) {
    field.rebuild(() => true, origin, list)
    expect([...view.slice(5, 10)]).toEqual([14, 13, 12, 23, 24])
    expect(view[0]).toEqual(13)
    expect(view[25]).toEqual(12)
    expect(view[27]).toEqual(0)
  }
  field.rebuild(() => true, origin, [])
  expect(view.every(n => !n)).toBe(true)
})

test('solid sources illuminate neighbors but solid planes block light', () => {
  const field = new VoxelLightField(4, 3, 2, tones)
  field.rebuild(x => x !== -5 && x !== -3, origin, [sources[0]])
  expect([...new Uint32Array(field.pixels.buffer).slice(4, 8)]).toEqual([0, 13, 0, 0])
})

test('validate palette size, cell indices and replaceable volume storage', () => {
  expect(() => new VoxelLightField(0, 2, 3, tones)).toThrow(RangeError)
  expect(() => new VoxelLightField(1, 1, 1, [new Uint32Array(257)])).toThrow(RangeError)
  const field = new VoxelLightField(1, 1, 1, tones)
  expect(() => { field.pixels = new Uint8Array(5).subarray(1) }).toThrow(RangeError)
  expect(() => { field.pixels = new Uint8Array(3) }).toThrow(RangeError)
  const valid = new Uint8Array(12)
  field.pixels = valid.subarray(4, 8)
  const rebuild = (tone: number, x = -5) => field.rebuild(() => true, origin, [{ cell: [x, 0, 7], tone }])
  expect(() => rebuild(2)).toThrow(RangeError)
  expect(() => rebuild(0, .5)).toThrow(RangeError)
  rebuild(1)
  expect([...new Uint32Array(valid.buffer)]).toEqual([0, 24, 0])
  structuredClone(valid, { transfer: [valid.buffer] })
  expect(() => rebuild(1)).toThrow(RangeError)
})

test('coverage is centered between columns and saturates at the given radius', () => {
  const grid = new CoverageMask(6, 1, 2)
  expect(grid.update()).toBe(true)
  expect(grid.update()).toBe(false)
  for (let x = 0; x < 3; x++) expect(grid.set(x, 0, true)).toBe(true)
  expect(grid.set(2, 0, true)).toBe(false)
  expect(grid.isBorder(0, 0)).toBe(false)
  expect(grid.isBorder(2, 0)).toBe(true)
  expect(grid.covers(1, 0, 2, 1)).toBe(true)
  expect(grid.covers(2, 0, 2, 1)).toBe(false)
  expect(grid.update()).toBe(true)
  expect([...grid.edge]).toEqual([255, 223, 159, 96, 32, 0])
})

test('moving coverage erases the old region and matches a whole-grid rebuild', () => {
  const grid = new CoverageMask(40, 21)
  const all = new Uint8Array(grid.mask.length)
  for (let x = 0; x <= 40; x++) {
    grid.set(x - 1, 20 - (x - 1) % 21, false)
    grid.set(x, 20 - x % 21, true)
    grid.update()
    coverageBand(grid.mask, all, 40, 21)
    expect(grid.edge).toEqual(all)
  }
  expect(grid.active.size).toEqual(0)
})

test('coverage validates shape, band and overlapping buffers', () => {
  expect(new CoverageMask(0).update()).toBe(false)
  expect(() => new CoverageMask(.5)).toThrow(RangeError)
  expect(() => new CoverageMask(3, 2, 255)).toThrow(RangeError)
  const bytes = new Uint8Array(6)
  expect(() => coverageBand(bytes, new Uint8Array(5), 3, 2)).toThrow(RangeError)
  expect(() => coverageBand(bytes.subarray(0, 4), bytes.subarray(2), 2)).toThrow(RangeError)
})

test('the distance encoding matches the nearest opposite cell for asymmetric masks', () => {
  for (const [w, h, band] of [[1, 8, 2], [12, 1, 1], [25, 13, 9], [9, 21, 4]]) {
    const grid = new CoverageMask(w, h, band)
    for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) {
      grid.set(x, z, x * x + z * z < (w + h) * 2 || x % 11 + z % 7 < 3)
    }
    grid.update()
    for (const [i, color] of grid.mask.entries()) {
      let distance = Infinity
      for (const [j, other] of grid.mask.entries()) {
        if (color !== other) distance = Math.min(distance, Math.abs(i%w - j%w) + Math.abs(Math.floor(i/w) - Math.floor(j/w)))
      }
      const fraction = Math.min(1, (distance - .5) / band)
      expect(grid.edge[i]).toBe(Math.round((.5 + (color ? .5 : -.5) * fraction) * 255))
    }
  }
})

test('a worker can reuse its flood queues after changing origin and replacing the buffer', () => {
  const field = new VoxelLightField(7, 3, 5, tones)
  for (let round = 0; round < 12; round++) {
    const x = round - 7, z = round % 5
    field.pixels = new Uint8Array(7 * 3 * 5 * 4)
    field.rebuild(() => true, [x, 20, -12], [{ cell: [0, 21, z - 12], tone: round % 2 }])
    const colors = new Uint32Array(field.pixels.buffer)
    for (let i = 0; i < colors.length; i++) {
      const distance = Math.abs(x + i % 7) + Math.abs(Math.floor(i / 7) % 3 - 1) + Math.abs(Math.floor(i / 21) - z)
      const expected = x > 0 || x < -6 ? 0 : tones[round % 2][Math.max(0, 4 - distance)]
      expect(colors[i]).toEqual(expected)
    }
  }
})
