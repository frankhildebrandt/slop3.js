import { expect, test } from 'vitest'
import { sunMistWgsl } from '../src/webgpu/volumetric-light.js'
import { mirrorRayWgsl } from '../src/webgpu/screen-reflections.js'
import { temporalWgsl } from '../src/webgpu/temporal-resolve.js'
import { adaptWgsl } from '../src/webgpu/auto-exposure.js'
import { heatHazeWgsl } from '../src/webgpu/heat-haze.js'
import { motionBlurWgsl } from '../src/webgpu/motion-blur.js'
import { depthOfFieldWgsl } from '../src/webgpu/depth-of-field.js'
import { surfaceLightWgsl } from '../src/webgpu/screen-light.js'
import { combineLightWgsl } from '../src/webgpu/bilateral-upsample.js'

test('post effects can be combined without resource declarations or duplicate entry points', () => {
  const sources = [sunMistWgsl, mirrorRayWgsl, temporalWgsl, adaptWgsl, heatHazeWgsl(), motionBlurWgsl(),
    depthOfFieldWgsl(), surfaceLightWgsl(), combineLightWgsl]
  const wgsl = sources.join('\n')
  const names = Array.from(wgsl.matchAll(/fn (\w+)\(/g), match => match[1])
  expect(new Set(names)).toEqual(new Set(['sunMist', 'mirrorRay', 'temporal', 'adapt', 'adaptScaled', 'heatHaze', 'heatHazeScaled', 'motionBlur',
    'depthOfField', 'surfaceLight', 'combineLight']))
  expect(names).toHaveLength(11)
  expect(wgsl).not.toMatch(/@binding|@group|@fragment|@vertex/)
})

test('gather, bounce and contact shadows specialize independently at pipeline creation', () => {
  const minimal = { occlusion: false, bounce: 'off', contacts: false } as const
  expect(surfaceLightWgsl(minimal)).not.toContain('for (')
  const occlusion = surfaceLightWgsl({ ...minimal, occlusion: true, samples: 16 })
  expect(occlusion).toContain('i < 16')
  expect(occlusion).not.toContain('textureLoad(scene')
  const bounce = surfaceLightWgsl({ ...minimal, bounce: 'strong' })
  expect(bounce).toContain('textureLoad(scene')
  expect(bounce).not.toContain('attenuation *=')
  const contacts = surfaceLightWgsl({ ...minimal, contacts: true })
  expect(contacts).toContain('dot(normal, sun)')
  expect(contacts).not.toContain('occlusion')
  for (const samples of [0, .25, 65, NaN]) expect(() => surfaceLightWgsl({ samples })).toThrow(RangeError)
})

test('depth of field changes the sampling disk without requiring a motion pass', () => {
  expect(depthOfFieldWgsl('cinematic')).toContain('12.0')
  expect(depthOfFieldWgsl('subtle')).toContain('5.0')
  expect(depthOfFieldWgsl()).not.toContain('reprojection')
  expect(motionBlurWgsl()).not.toContain('texture_depth')
  expect(heatHazeWgsl()).not.toContain('reprojection')
})

test('normalized color buffers can restore the luminance used for metering and heat', () => {
  expect(adaptWgsl).toContain('return adaptScaled(scene, previous, elapsed, valid, 1.0)')
  expect(heatHazeWgsl()).toContain('return heatHazeScaled(scene, linearSampler, z, at, clock, 1.0)')
  expect(heatHazeWgsl('inline')).not.toContain('radianceScale')
})

test('temporal effects support history reset and never own their input textures', () => {
  expect(temporalWgsl).toContain('return current')
  expect(temporalWgsl).toContain('mean - spread, mean + spread')
  expect(adaptWgsl).toContain('select(goal,')
  expect(adaptWgsl).toContain('exp(-elapsed * speed)')
  expect(adaptWgsl + temporalWgsl).not.toContain('textureStore')
})

test('inline lens stages reuse a single depth lookup and update the same UV and color', () => {
  const heat = heatHazeWgsl('inline')
  const motion = motionBlurWgsl('inline')
  const focus = depthOfFieldWgsl('cinematic', 'inline')
  expect(heat).toContain('p +=')
  expect(motion).toContain('color = sum / 14.0')
  expect(focus).toContain('color = sum / weight')
  expect(heat + motion + focus).not.toMatch(/\bfn |\breturn |let size = |let d = |\baperture\b/)
})
