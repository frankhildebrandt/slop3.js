import { expect, test } from 'vitest'
import { scatterPatches } from '../src/voxel/scatter.js'

test('pack the best local site into the spare channels of two adjacent texels', () => {
  const data = new Float32Array([11, .5, 0, 0, 24, 1, 0, 0, 5, .1, 0, 0, 1, 0, 0, 0])
  const result = scatterPatches({ data, size: 2, x: -2, z: 0 }, {
    grid: 1, spacing: 2, jitter: 1, lift: .5, offsets: [[0, 0], [1, 0]],
    random: () => .25, chance: q => q,
  })
  expect(result).toEqual({ x: -1, z: 0, active: 1 })
  expect([...data.slice(0, 8)]).toEqual([11, .5, -0.5, 24.5, 24, 1, .5, 1])
})

test('clear hidden sites on rebuild and refuse undersized maps before writing', () => {
  const field = { data: new Float32Array(16), size: 2, x: 0, z: 0 }
  field.data[7] = 1
  const layout = { grid: 1, spacing: 1, jitter: 0, lift: 0, offsets: [[0, 0]] as const,
    random: () => .5, chance: () => 1 }
  expect(scatterPatches(field, layout).active).toBe(0)
  expect(field.data[7]).toBe(0)
  const previous = field.data.slice()
  expect(() => scatterPatches(field, { ...layout, grid: 2 })).toThrow(RangeError)
  expect(() => scatterPatches(field, { ...layout, jitter: 2 })).toThrow(RangeError)
  expect(() => scatterPatches({ ...field, size: 4 }, layout)).toThrow(RangeError)
  expect(field.data).toEqual(previous)
})
