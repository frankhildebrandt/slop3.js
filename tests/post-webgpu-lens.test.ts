import { expect, test } from 'vitest'
import { optics, wetLens } from '../src/post/webgpu-lens.js'

import { DepthTexture, Texture } from 'three/webgpu'
import { float, mat4, sampler, texture, uv, vec2, vec3 } from 'three/tsl'

test('a wet lens and depth-sensitive optics can share a color texture', () => {
  const scene = texture(new Texture()), depth = texture(new DepthTexture(8, 8))
  expect(wetLens(scene, 1, float(1), vec3(.5)).isNode).toBe(true)
  const lens = optics({ heatHaze: 'on', motionBlur: 'off', depthOfField: 'subtle' })
  expect(lens(scene, sampler(scene), depth, uv(), vec2(.1, 100), mat4(), float(0), float(1)).isNode).toBe(true)
})
