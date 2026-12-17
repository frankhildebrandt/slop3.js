import { expect, test } from 'vitest'
import { AmbientOcclusion, occlusionScale } from '../src/three/depth-occlusion.js'

import { DepthTexture, PerspectiveCamera, Scene } from 'three'

test('cap the trace density on supersampled buffers and keep the off state allocation free', () => {
  expect(occlusionScale('medium', 1)).toBe(.5)
  expect(occlusionScale('high', 2)).toBe(.5)
  expect(occlusionScale('ultra', 10)).toBe(.25)
  const effect = new AmbientOcclusion()
  effect.configure('off', new Scene(), new PerspectiveCamera(), new DepthTexture(10, 10), 10, 10)
  expect(effect.texture).toBeNull()
  effect.dispose()
})
