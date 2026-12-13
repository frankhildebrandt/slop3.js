import { expect, test } from 'vitest'
import { bakeMaterial, imageLayer, layer, materialStrips, transform, type Sampler } from '../src/materials.js'
import { addGrain, fbm, ramp, warp } from '../src/materials/patterns.js'

const stone: Sampler = (u, v, i) => ({
  color: [u * 255, v * 255, i], height: v * .65 + u * .35, roughness: .25, metalness: .5, occlusion: .75,
  alpha: .6, emission: .25, emissionTint: [200, 80, 16],
})
const maps = ['color', 'normal', 'orm', 'height', 'roughness', 'alpha', 'occlusion', 'metalness', 'emissive', 'emission'] as const

test('one sample yields all selected PBR channels at the center of each texel', () => {
  let samples = 0
  const result = bakeMaterial((...args) => {
    samples++
    return stone(...args)
  }, { width: 2, height: 1, maps })
  expect(samples).toBe(2)
  expect([...result.color]).toEqual([64, 128, 0, 153, 191, 128, 1, 153])
  expect([...result.orm]).toEqual([191, 64, 128, 255, 191, 64, 128, 255])
  expect([...result.emissive]).toEqual([50, 20, 4, 255, 50, 20, 4, 255])
  expect([...result.normal]).toEqual([128, 128, 255, 255, 128, 128, 255, 255])
  expect([result.occlusion[0], result.roughness[0], result.metalness[0], result.alpha[0], result.emission[0]])
    .toEqual([191, 64, 128, 153, 64])
  expect(Object.keys(bakeMaterial(stone, { width: 2, maps: ['height'] }))).toEqual(['height'])
})

test('each strip uses global coordinates and wraps the neighboring rows for normals', () => {
  for (const [width, height, rows] of [[7, 13, 4], [5, 9, 1], [1, 3, 2], [3, 1, 4], [128, 67, 9]]) {
    const options = { width, height, maps, normalStrength: 9 }
    const expected = bakeMaterial(stone, options)
    const combined = bakeMaterial(stone, options)
    for (const key of maps) combined[key].fill(0)
    let count = 0
    for (const strip of materialStrips(stone, options, rows)) {
      expect(strip.y).toBe(count)
      count += strip.rows
      for (const key of maps) combined[key].set(strip.maps[key], strip.y * expected[key].length / height)
    }
    expect(count).toBe(height)
    for (const key of maps) expect(Buffer.from(combined[key]).equals(Buffer.from(expected[key]))).toBe(true)
  }
})

test('normal signs and strength are stable across resolutions and wrap both ends', () => {
  const at = (width: number, normalY: 'up' | 'down') => {
    const image = bakeMaterial(stone, { width, maps: ['normal'], normalStrength: 32, normalY })
    expect(image.normal[0]).toBeGreaterThan(128)
    expect(image.normal[1] > 128).toBe(normalY === 'down')
    return [...image.normal.slice(4 * width + 4, 4 * width + 7)]
  }
  const [x, y, z] = at(8, 'up')
  expect(x).toBeLessThan(128)
  expect(y).toBeGreaterThan(128)
  expect(at(16, 'up')).toEqual([x, y, z])
  expect(at(16, 'down')).toEqual([x, 255 - y, z])
})

test('masked layers preserve straight alpha, emissive color and physical channels', () => {
  const base: Sampler = () => ({ color: [0, 0, 255], height: 0, roughness: 1, alpha: 0 })
  expect(layer(base, stone, 0)(.5, .5, 1)).toEqual(base(0, 0, 0))
  const result = layer(base, stone, () => .5)(.5, .5, 1)
  expect(result).toEqual({ ...stone(.5, .5, 1), alpha: .3 })
  const transformed = transform(stone, { rotation: Math.PI / 2, offset: [.1, 0], scale: [2, 1] })(.75, .5, 1)
  expect(transformed.color[0]).toBeCloseTo(153)
  expect(transformed.color[1]).toBeCloseTo(255)
})

test('periodic distortion and fractal noise repeat for negative UVs and grain affects one channel', () => {
  const field = (u: number) => fbm(...warp(u, .3, 5, 24, .2), 7, 99)
  expect(field(-.125)).toBeCloseTo(field(.875), 12)
  expect(ramp([[1, 2, 3], [5, 6, 7], [8, 9, 10]], .25)).toEqual([3, 4, 5])
  const image = new Uint8Array(4 * 8 ** 2).fill(128)
  addGrain(image, 8, 2, 4, 3, 17, 120)
  expect(image.some(byte => byte !== 128)).toBe(true)
  expect(image.every((byte, i) => i % 4 === 2 || byte === 128)).toBe(true)
})

test('empty, malformed and duplicate image requests fail early', () => {
  expect(() => bakeMaterial(stone, { width: 0, maps })).toThrow(RangeError)
  expect(() => bakeMaterial(stone, { width: 1, maps: [] })).toThrow(RangeError)
  expect(() => bakeMaterial(stone, { width: 1, maps: ['color', 'color'] })).toThrow(RangeError)
  expect(() => materialStrips(stone, { width: 1, maps }, 0).next()).toThrow(RangeError)
  expect(() => addGrain(new Uint8Array(4), 1, 0, 2, 1, 1, 1)).toThrow(RangeError)
  expect(() => fbm(1, 1, 1, 1, Infinity)).toThrow(RangeError)
})

test('image layers filter in premultiplied alpha and can either repeat or stop at a decal edge', () => {
  const image = { width: 2, height: 1, data: new Uint8Array([240, 0, 0, 255, 0, 0, 255, 0]) }
  const repeat = imageLayer(image, { roughness: .35 })
  expect(repeat(.5, .5, 0)).toMatchObject({ color: [240, 0, 0], alpha: .5, roughness: .35 })
  expect(repeat(-.75, .5, 0).alpha).toBe(1)
  expect(imageLayer(image, {}, 'decal')(-.75, .5, 0).alpha).toBe(0)
  expect(() => imageLayer({ ...image, height: 2 })).toThrow(RangeError)
})
