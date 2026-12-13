import { expect, test } from 'vitest'
import { causticsWgsl } from '../src/webgpu/caustics.js'
import { parallaxWgsl } from '../src/webgpu/parallax.js'
import { sunLensWgsl } from '../src/webgpu/sun-shafts.js'
import { rainbowBandWgsl, skyOpticsWgsl } from '../src/webgpu/sky-optics.js'
import { cloudNoise, cloudDensityWgsl, cloudMarchWgsl } from '../src/webgpu/volumetric-clouds.js'
import { flameNoiseWgsl, flameWgsl, glowWgsl, plumeWgsl, sootWgsl } from '../src/webgpu/flame-smoke.js'
import { oceanWaves, swellSampler, whitecapsWgsl } from '../src/webgpu/ocean-waves.js'
import { skyNoiseWgsl, starfieldWgsl } from '../src/webgpu/starfield.js'
import { auroraWgsl, skyNoiseWgsl as auroraNoise } from '../src/webgpu/aurora.js'
import { moonWgsl, skyNoiseWgsl as moonNoise } from '../src/webgpu/moon.js'

test('underwater light exposes the RGB shader with a configurable fade distance and rejects a degenerate interval', () => {
  expect(causticsWgsl()).toContain('fn underwaterLight(')
  expect(causticsWgsl({ fadeEnd: 8 })).not.toBe(causticsWgsl())
  for (const fadeEnd of [1, 0, NaN, Infinity]) expect(() => causticsWgsl({ fadeEnd })).toThrow(RangeError)
})

test('parallax mapping accepts padded tiles and rejects out-of-bounds atlas reads', () => {
  const atlas = { size: 1024, tile: 128, gutter: 8 }
  expect(parallaxWgsl(atlas)).toContain('fn blockRelief(')
  for (const invalid of [{ size: 0 }, { tile: 0 }, { size: 140 }, { gutter: 2 }, { tile: 1.25 }]) {
    expect(() => parallaxWgsl({ ...atlas, ...invalid })).toThrow(RangeError)
  }
})

test('the lens effect supports a flare or radial shafts independently and can omit both', () => {
  const both = sunLensWgsl()
  const flare = sunLensWgsl({ shafts: false })
  const shafts = sunLensWgsl({ flare: false })
  const neither = sunLensWgsl({ shafts: false, flare: false })
  expect(new Set([both, flare, shafts, neither]).size).toBe(4)
  expect(neither).not.toContain('textureLoad(')
  expect(both).toContain('fn sunLens(')
})

test('optical rings require ordered angles and a halo inside the forward hemisphere', () => {
  expect(rainbowBandWgsl).toContain('fn rainbowBand(')
  expect(skyOpticsWgsl()).toContain('fn weatherSky(')
  expect(() => skyOpticsWgsl({ primary: [42, 40] })).toThrow(RangeError)
  expect(() => skyOpticsWgsl({ secondary: [41, 55] })).toThrow(RangeError)
  expect(() => skyOpticsWgsl({ halo: NaN })).toThrow(RangeError)
  expect(() => skyOpticsWgsl({ halo: 90 })).toThrow(RangeError)
  expect(() => skyOpticsWgsl({ halo: 1e-51 })).toThrow(RangeError)
  expect(() => skyOpticsWgsl({ halo: 89.99999999 })).toThrow(RangeError)
})

test('cloud noise fills a repeatable 64³ R8 texture in x-major order using the supplied noise field', () => {
  const bytes = cloudNoise((x, y, z) => (x + 2 * y + 3 * z) / 256)
  expect(bytes.length).toBe(64 ** 3)
  expect([bytes[1], bytes[64], bytes[4096], bytes[4096 + 64 + 1]]).toEqual([1, 2, 3, 6])
  expect(cloudDensityWgsl).toContain('fn cloudField(')
  expect(cloudMarchWgsl()).toContain('fn cloudMarch(')
})

test('compositing clouds over a single-pass sky can keep the background instead of discarding it', () => {
  expect(cloudMarchWgsl()).toContain('discard;')
  expect(cloudMarchWgsl({ discardEmpty: false })).not.toContain('discard;')
})

test('fire and smoke stages can share one noise library without duplicate WGSL entry points', () => {
  const source = [flameNoiseWgsl, flameWgsl, glowWgsl, plumeWgsl, sootWgsl].join('\n')
  const names = Array.from(source.matchAll(/fn (\w+)\(/g), match => match[1])
  expect(names).toEqual(expect.arrayContaining(['torchFlame', 'torchGlow', 'plume', 'soot']))
  expect(new Set(names).size).toBe(names.length)
})

test('ocean waves couple the vertex height and fragment slope to the same cross wind', () => {
  const settings = { mainFrequency: .5, crossFrequency: .8, crossHeight: .25, crossDirection: [0, 1] } as const
  const waves = oceanWaves(settings)
  const sample = swellSampler(settings)
  expect(waves.phases).toContain('fn seaCrest(')
  expect(waves.ripples).toContain('fn waterRings(')
  expect(waves.slope).toContain('fn waveSlope(')
  expect(whitecapsWgsl).toContain('fn windCrests(')
  expect(sample(0, 0).height).toBeCloseTo(0)
  expect(sample(Math.PI, 0).height).toBeCloseTo(.8)
  expect(sample(0, Math.PI / 1.6).height).toBeCloseTo(.2)
  expect(sample(Math.PI, Math.PI / 1.6).height).toBeCloseTo(1)
})

test('the CPU swell matches the surface gradient even with wind, offsets and an oblique secondary wave', () => {
  const sample = swellSampler()
  const at = (x: number, z: number) => sample(x, z, { direction: [.6, .8], phase: [1, 4], swell: 3 }, [-64, 19])
  const dt = .0001
  expect(at(3, 6).x).toBeCloseTo((at(3 + dt, 6).height - at(3 - dt, 6).height) / (2 * dt), 6)
  expect(at(3, 6).z).toBeCloseTo((at(3, 6 + dt).height - at(3, 6 - dt).height) / (2 * dt), 6)
  expect(() => oceanWaves({ crossDirection: [2, 2] })).toThrow(RangeError)
  expect(() => swellSampler({ crossHeight: -1 })).toThrow(RangeError)
  expect(() => oceanWaves({ mainFrequency: NaN })).toThrow(RangeError)
  expect(() => oceanWaves({ mainFrequency: 1e-70 })).toThrow(RangeError)
  expect(() => swellSampler({ crossFrequency: 1e-50 })).toThrow(RangeError)
})

test('stars, a galactic band and moving meteors compose into a single shader library', () => {
  const shader = skyNoiseWgsl + starfieldWgsl
  for (const name of ['skyStars', 'starField', 'galaxy', 'meteor']) {
    expect(shader.split('fn ' + name + '(')).toHaveLength(2)
  }
})

test('the aurora and star field share one noise source when composed together', () => {
  expect(auroraNoise).toBe(skyNoiseWgsl)
  const source = [...new Set([auroraNoise, auroraWgsl, skyNoiseWgsl, starfieldWgsl])].join('\n')
  expect(source.split('fn skyNoise(')).toHaveLength(2)
  expect(source).toContain('fn aurora(')
})

test('the lunar shader uses the same relief field and exposes a separate direction for close-ups', () => {
  expect(moonNoise).toBe(skyNoiseWgsl)
  expect(moonWgsl).toContain('fn lunarDisk(')
  expect(moonWgsl).toContain('fn moonLight(')
})
