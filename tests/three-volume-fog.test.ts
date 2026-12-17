import { expect, test } from 'vitest'
import { VolumetricFog } from '../src/three/volume-fog.js'

import { DepthTexture, DirectionalLight, Vector3 } from 'three'

test('keep a valid comparison sampler when realtime shadows are disabled and only release the fallback', () => {
  const fog = new VolumetricFog()
  let released = 0
  const fallback = fog.uniforms.volumeShadowMap.value
  fallback.addEventListener('dispose', () => released++)
  expect(fallback).toBeInstanceOf(DepthTexture)
  expect(fallback.compareFunction).toBeDefined()
  fog.update(200, 1)
  fog.light(new DirectionalLight(), new Vector3(1, 0, 0), .8)
  expect(fog.uniforms.volumeFogSteps.value).toBe(16)
  expect(fog.uniforms.volumeHasShadow.value).toBe(false)
  fog.dispose()
  expect(released).toBe(1)
})
