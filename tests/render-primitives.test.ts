import { expect, test } from 'vitest'
import { eclipseWgsl } from '../src/webgpu/solar-eclipse.js'
import { sunDogsWgsl } from '../src/webgpu/sun-dogs.js'
import { skyVeilsWgsl, skyNoiseWgsl, skyCellsWgsl } from '../src/webgpu/sky-veils.js'
import { horizonHazeWgsl } from '../src/webgpu/horizon-haze.js'
import { coastDepthWgsl } from '../src/webgpu/coast-depth.js'
import { oceanGridWgsl, swellVisibility } from '../src/webgpu/ocean-grid.js'
import { pointLightsWgsl } from '../src/webgpu/point-lights.js'
import { lightVolumeWgsl } from '../src/webgpu/light-volume.js'
import { shadowFilterWgsl } from '../src/webgpu/shadow-filter.js'
import { terrainBlendWgsl } from '../src/webgpu/terrain-blend.js'
import { tangentNormalWgsl } from '../src/webgpu/tangent-normal.js'
import { recolorWgsl } from '../src/webgpu/color-remap.js'
import { markingsWgsl } from '../src/webgpu/face-markings.js'
import { probeGlossWgsl } from '../src/webgpu/probe-gloss.js'
import { starfieldWgsl } from '../src/webgpu/starfield.js'

const fade = { near: [1, 3], far: [5, 7] } as const

test('ocean grid literals and the CPU envelope share the same distances', () => {
  const shader = oceanGridWgsl(24, fade)
  expect(shader).toContain('round(pos.xz * 50.)')
  expect(shader).toContain('smoothstep(1., 3., distanceToEye)')
  expect(shader).toContain('smoothstep(5., 7., distanceToEye)')
  expect([0, 1, 2, 3, 4, 5, 6, 7, 8].map(d => swellVisibility(d, fade))).toEqual([0, 0, .5, 1, 1, 1, .5, 0, 0])
  expect(coastDepthWgsl(21.75)).toContain('min(abs(depth), 21.75)')
})

test('reject invalid dimensions and intervals that collapse when converted to f32', () => {
  for (const n of [NaN, 0, -2, Infinity, 1e-55]) {
    expect(() => coastDepthWgsl(n)).toThrow(RangeError)
    expect(() => terrainBlendWgsl({ columns: n, sectionSize: 8, base: 0 })).toThrow(RangeError)
    expect(() => oceanGridWgsl(n, fade)).toThrow(RangeError)
  }
  expect(() => oceanGridWgsl(25, { near: [1, 1 + 1e-12], far: [2, 3] })).toThrow(RangeError)
  expect(() => oceanGridWgsl(25, { near: [1, 3], far: [2, 3] })).toThrow(RangeError)
  expect(() => oceanGridWgsl(25, { near: [1, 2], far: [2, Infinity] })).toThrow(RangeError)
  expect(() => terrainBlendWgsl({ columns: 4, sectionSize: .5, base: 0 })).toThrow(RangeError)
  expect(() => terrainBlendWgsl({ columns: 4, sectionSize: 5, base: NaN })).toThrow(RangeError)
  const terrain = terrainBlendWgsl({ columns: 8, sectionSize: 7, base: -13.5 })
  expect(terrain).toContain('smoothstep(0., 14.,')
  expect(terrain).toContain('+ (-13.5)')
})

test('point lights bind only the selected array identifier', () => {
  for (const name of ['var', '__reserved', 'lights[i]', 'x; return', '']) {
    expect(() => pointLightsWgsl(name)).toThrow(RangeError)
  }
  expect(pointLightsWgsl('beacons').match(/beacons\[/g)).toHaveLength(3)
  expect(pointLightsWgsl('beacons')).not.toContain('lamps[')
})

test('sky effects share exactly one copy of the star cell kernel', () => {
  for (const stars of [starfieldWgsl, skyCellsWgsl]) {
    const code = skyNoiseWgsl + stars + skyVeilsWgsl
    expect(code.match(/fn skyStars\(/g)).toHaveLength(1)
    expect(code.match(/fn skyCloud\(/g)).toHaveLength(1)
    expect(code).toContain('fn skyVeil(')
  }
})

test('independent effects need no game uniforms, entry points or fixed resource slots', () => {
  const source = [eclipseWgsl, sunDogsWgsl, horizonHazeWgsl, skyVeilsWgsl, shadowFilterWgsl, lightVolumeWgsl,
    pointLightsWgsl(), tangentNormalWgsl, recolorWgsl, markingsWgsl, probeGlossWgsl, coastDepthWgsl(20),
    oceanGridWgsl(20, fade), terrainBlendWgsl({ columns: 8, sectionSize: 4, base: 0 })].join('\n')
  expect(source).not.toMatch(/\bframe\.|@group|@binding|@fragment|@vertex|undefined|\$\{/)
  const names = [...source.matchAll(/fn (\w+)\(/g)].map(m => m[1])
  expect(new Set(names).size).toBe(names.length)
  expect(names).toHaveLength(15)
})
