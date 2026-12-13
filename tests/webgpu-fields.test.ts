import { expect, test } from 'vitest'
import { bladeWgsl } from '../src/webgpu/wind-grass.js'
import { swarmGlowWgsl } from '../src/webgpu/firefly-light.js'
import { weatherParticleWgsl, weatherShapeWgsl } from '../src/webgpu/weather-particles.js'
import { groundMistWgsl } from '../src/webgpu/ground-mist.js'
import { terrainVisibilityWgsl } from '../src/webgpu/terrain-shadows.js'
import { aerialTransmissionWgsl } from '../src/webgpu/aerial-perspective.js'
import { fireColorWgsl, fireMotionWgsl } from '../src/webgpu/fire-particles.js'

test('blade cover and the fog floor are indexed in the same grid as the particles', () => {
  const grid = 48
  expect(bladeWgsl(grid)).toContain('/ 48.')
  expect(groundMistWgsl({ grid, ceiling: 90, waterline: -4.5 })).toContain('/ 48.')
  expect(groundMistWgsl({ grid, ceiling: 90, waterline: -4.5 })).toContain('point.y - -4.5')
  for (const n of [0, -8, 2.5, Infinity, 2 ** 32]) expect(() => bladeWgsl(n)).toThrow(RangeError)
  expect(() => groundMistWgsl({ grid, ceiling: 40, waterline: 40 })).toThrow(RangeError)
})

test('moving motes and local light read the same two adjacent texels per habitat cell', () => {
  const layout = { range: 13, grid: 32 }
  expect(weatherParticleWgsl(layout)).toContain('vec3f(26., 23., 26.)')
  expect(weatherParticleWgsl(layout)).toContain('patchIndex % 32u')
  expect(swarmGlowWgsl(layout)).toContain('index % 32')
  expect(swarmGlowWgsl(layout)).toContain('vec3f(13., 11.5, 13.)')
  for (const bad of [{ grid: 31 }, { grid: 8, range: 3 }, { range: 17 }, { range: NaN }, { range: 0 }]) {
    expect(() => swarmGlowWgsl({ ...layout, ...bad })).toThrow(RangeError)
    expect(() => weatherParticleWgsl({ ...layout, ...bad })).toThrow(RangeError)
  }
})

test('weather quads and fire sprites expose distinct motion and shape functions', () => {
  const source = weatherParticleWgsl({ grid: 40, range: 16, waterline: 1 }) + weatherShapeWgsl + fireColorWgsl + fireMotionWgsl
  for (const name of ['weatherParticle', 'weatherShape', 'fireMotion', 'fireColor']) {
    expect(source.split('fn ' + name + '(')).toHaveLength(2)
  }
  expect(source).toContain('index / 64u')
  expect(source).not.toContain('@group')
})

test('height decoding and distance haze follow the supplied world origin', () => {
  expect(terrainVisibilityWgsl(-50)).toContain('+ (-50.)')
  expect(aerialTransmissionWgsl(23)).toContain('vec2f(33.)')
  expect(aerialTransmissionWgsl(23)).toContain('vec2f(110.)')
  for (const n of [Infinity, -Infinity, NaN, 1e50]) {
    expect(() => terrainVisibilityWgsl(n)).toThrow(RangeError)
    expect(() => aerialTransmissionWgsl(n)).toThrow(RangeError)
  }
})
