import { expect, test } from 'vitest'
import { bakeMaterial, transform, type Sampler } from '../src/materials.js'
import { materialChain, type MaterialModifier, type TextureSource } from '../src/materials/modifiers.js'
import { warp } from '../src/materials/patterns.js'

const noise = { type: 'noise', period: 4, seed: -13, octaves: 5, gain: .65 } as const
const cells = { type: 'cells', period: 6, seed: 7 } as const
const wave = { type: 'wave', period: 1 } as const
const distortion = { type: 'warp', period: 3, seed: 11, strength: .12 } as const
const palette = { type: 'ramp', stops: [
  { at: .125, color: [0, 40, 120] }, { at: .375, color: [80, 80, 80] }, { at: .875, color: [240, 0, 40] },
] } as const
const base: Sampler = (u, v, i) => ({
  color: [u, v, i], height: u, roughness: .25, metalness: .75, alpha: .6, emission: .2,
  emissionTint: [64, 128, 255], occlusion: .5,
})

test('built-in sources and warped coordinates repeat in both directions', () => {
  for (const source of [noise, cells, wave]) {
    const sample = materialChain(source, [distortion])
    const { height, color } = sample(.31, -.27, 0)
    expect(color).toEqual([height * 255, height * 255, height * 255])
    expect(sample(-.69, -.27, 1).height).toBeCloseTo(height, 10)
    expect(sample(.31, .73, 2).height).toBeCloseTo(height, 10)
  }
})

test('mapping and warp resample the preceding steps while preserving the texel index', () => {
  const mapping = { type: 'mapping', scale: [2, 3], offset: [.1, .2], rotation: Math.PI / 3 } as const
  const sample = materialChain(base, [mapping, distortion])
  const xy = warp(.33, .46, distortion.period, distortion.seed, distortion.strength)
  expect(sample(.33, .46, 7)).toEqual(transform(base, mapping)(...xy, 7))
})

test('a ramp captures the current height, interpolates unequal stops and extends both ends', () => {
  const invert = { type: 'levels', low: 1, high: 0 } as const
  const before = materialChain(base, [palette, invert])
  const after = materialChain(base, [invert, palette])
  expect(before(.25, 0, 0)).toEqual({ ...base(.25, 0, 0), color: [40, 60, 100], height: .75 })
  expect(after(.25, 0, 0).color).toEqual([200, 20, 50])
  expect(before(0, 0, 0).color).toEqual(palette.stops[0].color)
  expect(before(1, 0, 0).color).toEqual(palette.stops[2].color)
  expect(materialChain(base, [{ ...invert, enabled: false }])).toBe(base)
})

test('mix and levels only change height, equal levels form an inclusive threshold', () => {
  const original = Object.freeze(base(.5, .3, 7))
  const mix = materialChain(() => original, [{ type: 'mix', source: wave, amount: .5 }])
  expect(mix(.25, 0, 1)).toEqual({ ...original, height: .75 })
  const step = materialChain(mix, [{ type: 'levels', low: .75, high: .75 }])
  expect(step(.25, 0, 1).height).toBe(1)
  expect(step(.75, 0, 1).height).toBe(0)
})

test('the surface modifies only roughness, metalness and clamped relief', () => {
  const sample = materialChain(base, [{ type: 'surface', roughness: .4, metalness: 0, relief: 2 }])
  expect(sample(.25, .1, 2)).toEqual({ ...base(.25, .1, 2), roughness: .4, metalness: 0, height: .5 })
  expect(sample(.75, .1, 2).height).toBe(1)
})

test('editing a nested recipe cannot change an already compiled sampler or its baked maps', () => {
  const source = { ...noise }, other = { ...cells }
  const offset: [number, number] = [0, 0]
  const color: [number, number, number] = [0, 0, 0]
  const modifiers: MaterialModifier[] = [
    { type: 'mix', source: other, amount: .5 },
    { type: 'mapping', scale: [1, 1], offset, rotation: 0 },
    { type: 'ramp', stops: [{ at: 0, color }, { at: 1, color: [255, 255, 255] }] },
  ]
  const bake = (sample: Sampler) => bakeMaterial(sample, { width: 12, maps: ['color', 'height', 'normal', 'orm'] })
  const sample = materialChain(source, modifiers)
  const initial = bake(sample)
  expect(bake(materialChain(source, modifiers))).toEqual(initial)
  source.seed++
  other.seed++
  offset[1] = .5
  color[0] = 200
  expect(bake(sample)).toEqual(initial)
  expect(bake(materialChain(source, modifiers)).height).not.toEqual(initial.height)
})

test('invalid settings fail when compiling the chain, before the first texel', () => {
  const sources: TextureSource[] = [
    { ...noise, octaves: 25 }, { ...noise, gain: NaN }, { ...cells, seed: .1 }, { ...wave, period: 0 },
  ]
  for (const source of sources) expect(() => materialChain(source, [])).toThrow(RangeError)
  const modifiers: MaterialModifier[] = [
    { ...distortion, period: 1.5 }, { ...distortion, strength: Infinity },
    { type: 'mapping', scale: [NaN, 1], offset: [0, 0], rotation: 0 },
    { type: 'mix', source: wave, amount: 1.2 }, { type: 'levels', low: NaN, high: 1 },
    { type: 'ramp', stops: [] }, { type: 'ramp', stops: [palette.stops[1], palette.stops[1]] },
    { type: 'ramp', stops: [palette.stops[0], { at: 1, color: [0, -1, 0] }] },
    { type: 'surface', roughness: 1, metalness: 0, relief: -1 },
  ]
  for (const modifier of modifiers) expect(() => materialChain(base, [modifier])).toThrow(RangeError)
})
