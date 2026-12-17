import { expect, test } from 'vitest'
import { combineLight, localLight, sunLens } from '../src/post/webgpu-light.js'

import { DepthTexture, Texture } from 'three/webgpu'
import { float, mat4, texture, uv, vec2, vec3 } from 'three/tsl'

test('compose lighting, bilateral reconstruction and sun optics as separate TSL nodes', () => {
  const scene = texture(new Texture()), depth = texture(new DepthTexture(8, 8))
  const gather = localLight({ ambientOcclusion: 'high', indirectLight: 'strong', contactShadows: 'on' })
  expect(gather(scene, depth, uv(), mat4(), mat4(), vec3(1), float(1)).isNode).toBe(true)
  expect(combineLight(scene, scene, depth, uv(), vec2(.1, 200)).isNode).toBe(true)
  const shafts = sunLens({ lightShafts: 'on', lensFlare: 'off' })
  expect(shafts(scene, depth, uv(), vec2(.5), vec3(1)).isNode).toBe(true)
})
