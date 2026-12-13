import { expect, test } from 'vitest'
import { heightFilter, type HeightFilter } from '../src/materials/height-filters.js'

const bevel = { type: 'bevel', radius: .125 } as const
const directional = { type: 'directionalBlur', radius: .125, angle: 0 } as const
const slope = { type: 'slopeBlur', radius: .125, strength: 2 } as const
const curvature = { type: 'curvature', radius: .125, strength: 1, mode: 'both' } as const
const step = (u: number) => Number(u >= .5)
const wave = (u: number, v: number) => .5 + .25 * Math.sin(2 * Math.PI * u) + .25 * Math.cos(2 * Math.PI * v)

test('bevel rounds both sides of a step and leaves distant plateaus untouched', () => {
  const rounded = heightFilter(bevel, step)
  expect(rounded(.25, 0)).toBe(0)
  expect(rounded(.75, 0)).toBe(1)
  const low = rounded(.45, 0), high = rounded(.55, 0)
  expect(low).toBeGreaterThan(0)
  expect(low).toBeLessThan(high)
  expect(high + low).toBeCloseTo(1)
  expect(rounded(.49, 0)).toBeCloseTo(.5)
})

test('directional blur follows its angle and preserves a linear ramp', () => {
  const alongU = heightFilter(directional, u => u * u)
  const alongV = heightFilter({ ...directional, angle: Math.PI / 2 }, u => u * u)
  expect(alongU(.5, .5)).toBeGreaterThan(.25)
  expect(alongV(.5, .5)).toBeCloseTo(.25)
  expect(heightFilter(directional, u => u)(.4, .5)).toBeCloseTo(.4)
})

test('slope blur follows the downhill gradient with travel bounded by the radius', () => {
  const ramp = (u: number) => u
  expect(heightFilter(slope, ramp)(.5, .5)).toBeCloseTo(.5 - slope.radius / 4)
  expect(heightFilter(slope, (_, v) => 1 - v)(.5, .5)).toBeCloseTo(.5 - slope.radius / 4)
  expect(heightFilter({ ...slope, strength: 100 }, ramp)(.5, .5)).toBeCloseTo(.5 - slope.radius / 2)
  expect(heightFilter(slope, () => .7)(.5, .5)).toBe(.7)
})

test('curvature separates convex edges from cavities, rejecting flat and sloping planes', () => {
  const edges = heightFilter({ ...curvature, mode: 'edges' }, step)
  const cavities = heightFilter({ ...curvature, mode: 'cavities' }, step)
  const both = heightFilter(curvature, step)
  expect([edges(.55, 0), cavities(.55, 0), both(.55, 0)]).toEqual([.25, 0, .25])
  expect([edges(.45, 0), cavities(.45, 0), both(.45, 0)]).toEqual([0, .25, .25])
  expect(both(.75, 0)).toBe(0)
  expect(heightFilter(curvature, u => u)(.5, .5)).toBe(0)
  expect(heightFilter({ ...curvature, strength: 8 }, step)(.55, 0)).toBe(1)
})

test('zero radius or strength leaves input unchanged for blur and yields zero curvature', () => {
  for (const filter of [bevel, directional, slope]) {
    expect(heightFilter({ ...filter, radius: 0 }, wave)(.2, .7)).toBe(wave(.2, .7))
  }
  expect(heightFilter({ ...slope, strength: 0 }, wave)(.2, .7)).toBe(wave(.2, .7))
  expect(heightFilter({ ...curvature, radius: 0 }, wave)(.2, .7)).toBe(0)
  expect(heightFilter({ ...curvature, strength: 0 }, wave)(.2, .7)).toBe(0)
})

test.each([bevel, directional, slope, curvature])('$type snapshots its parameters and preserves repeat seams', filter => {
  const settings: HeightFilter = { ...filter }
  const read = heightFilter(settings, wave)
  const before = read(.1, -.25)
  settings.radius = 0
  expect(read(.1, -.25)).toBe(before)
  expect(read(1.1, .75)).toBeCloseTo(before, 12)
})

test('invalid settings fail at construction even with zero radius', () => {
  const invalid: HeightFilter[] = [
    { ...bevel, radius: -1 }, { ...slope, radius: NaN }, { ...curvature, radius: 1.01 },
    { ...directional, radius: 0, angle: Infinity }, { ...slope, radius: 0, strength: -1 },
    { ...curvature, strength: Infinity }, { ...curvature, mode: 'invalid' as 'both' },
  ]
  for (const filter of invalid) expect(() => heightFilter(filter, wave)).toThrow(RangeError)
})
