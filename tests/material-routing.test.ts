import { expect, test } from 'vitest'
import { bakeMaterial, type Sample, type Sampler } from '../src/materials.js'
import { materialChain, type BlendMode, type MaterialModifier } from '../src/materials/modifiers.js'

const base: Sampler = (u, v) => ({ height: u, color: [255, 0, 0], roughness: v, emission: .2 })
const source = { type: 'constant', value: .75 } as const
const modes: Record<BlendMode, number> = {
  normal: .75, multiply: .1875, screen: .8125, overlay: .375, min: .25, max: .75, add: 1, subtract: 0,
}

test.each(Object.entries(modes))('%s blends before mix amount, opacity and mask', (mode, expected) => {
  const node: MaterialModifier = {
    type: 'mix', source, amount: .5, opacity: .5, mask: { source: 'roughness' }, blend: mode as BlendMode,
  }
  const sample = materialChain(base, [node])
  expect(sample(.25, .5, 0).height).toBeCloseTo(.25 + (expected - .25) / 8)
  expect(sample(.25, 0, 1)).toEqual(base(.25, 0, 1))
})

test('an inverted threshold reads the incoming height and limits the change to roughness', () => {
  const sample = materialChain(base, [{
    type: 'route', input: 'color', channel: 'roughness', low: 1, high: 0,
    mask: { source: 'height', low: .75, high: .25 },
  }])
  expect(sample(0, .3, 0).roughness).toBeCloseTo(1 - .2126)
  expect(sample(.5, .3, 0).roughness).toBeCloseTo((.3 + 1 - .2126) / 2)
  expect(sample(1, .3, 0)).toEqual(base(1, .3, 0))
})

test('a procedural mask is snapshotted and can limit a whole surface or a UV transformation', () => {
  const mask = { source: { type: 'gradient' as const, axis: 'u' as 'u' | 'v' } }
  const surface = materialChain(base, [{ type: 'surface', metalness: 1, roughness: .5, relief: .5, mask }])
  const mirror = materialChain(base, [{ type: 'mirror', axis: 'both', mask }])
  mask.source.axis = 'v'
  expect(surface(.25, .4, 0).metalness).toBe(.25)
  expect(mirror(.25, .4, 0).height).toBe(.3125)
  expect(mirror(.25, .4, 0).roughness).toBeCloseTo(.5)
})

test('UV routing preserves unrelated channels and blends implicit baker defaults when explicitly selected', () => {
  const mirror = materialChain(base, [{ type: 'mirror', axis: 'both', channel: 'height' }])
  expect(mirror(.2, .4, 0)).toEqual({ ...base(.2, .4, 0), height: .4 })
  for (const channel of ['alpha', 'occlusion'] as const) {
    const cut = materialChain(base, [{ type: 'mirror', axis: 'u', channel, blend: 'subtract' }])
    expect(cut(.3, .4, 0)[channel]).toBe(0)
  }
})

test('HSV hue uses radians, channel writes optionally tint the existing sRGB color', () => {
  const green = materialChain(base, [{ type: 'colorAdjust', hue: 2 * Math.PI / 3, saturation: 1, brightness: 0 }])
  expect(green(.2, .1, 0).color).toEqual([0, 255, 0])
  const shaded = materialChain(green, [{ type: 'mix', source, channel: 'color', amount: 1, blend: 'multiply' }])
  expect(shaded(.2, .1, 0).color).toEqual([0, 191.25, 0])
})

test('polar maps U to radius and hard terraces include both endpoints', () => {
  const polar = materialChain(base, [{ type: 'polar', scale: 1, turns: 1, rotation: Math.PI }])
  expect(polar(.75, .5, 0).height).toBe(.5)
  expect(polar(.75, .5, 0).roughness).toBe(.5)
  const stepped = materialChain(base, [{ type: 'terrace', steps: 3, softness: 0 }])
  expect([0, .21, .42, .83, 1].map(u => stepped(u, .1, 0).height)).toEqual([0, 0, .5, 1, 1])
})

test('filters use a single lazy wrapped input plane per stage with full-image indices', () => {
  let count = 0
  const sample = materialChain((u, v, i) => {
    count++
    expect(i).toBe(Math.floor(u * 8) + Math.floor(v * 8) * 8)
    return base(u, v, i)
  }, [
    { type: 'bevel', radius: .07 },
    { type: 'directionalBlur', radius: .18, angle: .2 },
    { type: 'curvature', radius: .1, strength: 5, mode: 'edges', channel: 'roughness' },
  ], { resolution: 8 })
  expect(count).toBe(0)
  const { height, roughness } = bakeMaterial(sample, { width: 8, maps: ['height', 'roughness'] })
  expect(count).toBe(4 * 64)
  expect(height[0]).toBeGreaterThan(16)
  expect(new Set(roughness).size).toBeGreaterThan(1)
  sample(.0625, .0625, 0)
  expect(count).toBe(4 * 64 + 1)
})

test('emission and cutouts bake from routed channels without clobbering color or height', () => {
  const sample = materialChain(base, [
    { type: 'route', channel: 'emission', low: 1, high: 0 },
    { type: 'levels', channel: 'alpha', low: .5, high: .5 },
  ])
  const maps = bakeMaterial(sample, { width: 2, height: 1, maps: ['emissive', 'alpha', 'height', 'color'] })
  expect([...maps.height]).toEqual([64, 191])
  expect([...maps.alpha]).toEqual([0, 255])
  expect([...maps.emissive]).toEqual([191, 0, 0, 255, 64, 0, 0, 255])
  expect([...maps.color]).toEqual([255, 0, 0, 0, 255, 0, 0, 255])
})

test('invalid routing, masks and filters fail before sampling', () => {
  const bad = [
    { type: 'levels', low: 0, high: 1, blend: 'toString' },
    { type: 'levels', low: 0, high: 1, channel: 'toString' },
    { type: 'mix', source, amount: 1, mask: { source: 'other' } },
    { type: 'mirror', axis: 'z' }, { type: 'terrace', steps: 1, softness: .1 },
    { type: 'route', channel: 'roughness', low: 0, high: 1, opacity: 2 },
    { type: 'colorAdjust', hue: 1, saturation: -1, brightness: 0 },
  ]
  const noRead = (): Sample => { throw new Error('unexpected sample') }
  for (const node of bad) expect(() => materialChain(noRead, [node as MaterialModifier])).toThrow(RangeError)
  expect(() => materialChain(noRead, [], { resolution: 0 })).toThrow(RangeError)
})
