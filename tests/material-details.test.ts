import { expect, test } from 'vitest'
import { detailField, type DetailField } from '../src/materials/detail-fields.js'
import { hashAt } from '../src/materials/patterns.js'

const cracks = { type: 'cracks', period: 6, seed: 23, width: .065, jaggedness: .5 } as const
const scratches = { type: 'scratches', period: 14, seed: 38, length: .95, width: .075, angle: -.35, spread: .13 } as const
const scatter = { type: 'scatter', period: 17, seed: 26, radius: .28, variation: .65, density: .72 } as const
const grain = { type: 'grain', period: 144, seed: -5 } as const

function tile(mask: ReturnType<typeof detailField>, du = 0, dv = 0) {
  return Array.from({ length: 48 * 48 }, (_, i) => mask((i % 48 + .5) / 48 + du, (Math.floor(i / 48) + .5) / 48 + dv))
}

test.each([cracks, scratches, scatter, grain])('$type snapshots settings and repeats across both axes', config => {
  const recipe = { ...config }
  const mask = detailField(recipe)
  const original = tile(mask)
  expect(original.every(value => value >= 0 && value <= 1)).toBe(true)
  expect(Math.max(...original) - Math.min(...original)).toBeGreaterThan(.6)
  recipe.seed++
  recipe.period++
  expect(tile(mask)).toEqual(original)
  expect(tile(detailField({ ...config, seed: recipe.seed }))).not.toEqual(original)
  for (const period of [1, 3, config.period]) {
    const repeat = detailField({ ...config, period })
    const center = tile(repeat)
    for (const neighbor of [tile(repeat, -1, 0), tile(repeat, 0, 1)]) {
      const error = Math.max(...neighbor.map((value, i) => Math.abs(value - center[i])))
      expect(error).toBeLessThan(1e-10)
    }
  }
})

test('particle and stroke footprints cross the tile edge with a continuous profile', () => {
  const y = hashAt(0, 0, 1, 0)
  const dot = detailField({ ...scatter, period: 1, seed: 0, radius: .25, variation: 0, density: 1 })
  expect(dot(0, y)).toBe(1)
  expect(dot(.125, y)).toBeCloseTo(dot(.875, y))
  expect(dot(.25, y)).toBe(0)
  const stroke = { ...scratches, period: 1, seed: 0, angle: 0, spread: 0 }
  const horizontal = detailField(stroke)
  const vertical = detailField({ ...stroke, angle: Math.PI / 2 })
  expect(horizontal(.1, y)).toBeGreaterThan(.9)
  expect(horizontal(.1, y)).toBeCloseTo(horizontal(.9, y))
  expect(vertical(.1, y)).toBe(0)
  expect(vertical(0, y + .1)).toBeCloseTo(horizontal(.1, y))
})

test('zero width, length, radius or density suppresses the corresponding marks', () => {
  const empty: DetailField[] = [
    { ...cracks, width: 0 }, { ...scratches, length: 0 }, { ...scratches, width: 0 },
    { ...scatter, radius: 0 }, { ...scatter, density: 0 },
  ]
  for (const config of empty) expect(tile(detailField(config)).every(value => value === 0)).toBe(true)
})

test('invalid detail settings fail before sampling', () => {
  const invalid: DetailField[] = [
    { ...grain, period: 0 }, { ...grain, period: 2.5 }, { ...grain, seed: Infinity },
    { ...cracks, width: -1 }, { ...cracks, jaggedness: 1.1 }, { ...scratches, length: 2 },
    { ...scratches, spread: NaN }, { ...scratches, angle: Infinity }, { ...scatter, variation: -.1 },
    { ...scatter, density: 2 }, { ...scatter, radius: NaN },
  ]
  for (const config of invalid) expect(() => detailField(config)).toThrow(RangeError)
})
