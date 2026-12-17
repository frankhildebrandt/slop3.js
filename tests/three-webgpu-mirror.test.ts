import { expect, test } from 'vitest'
import { WebGPUMirror } from '../src/three/webgpu-mirror.js'

import { Plane, Vector3 } from 'three/webgpu'
import { vec3, vec2, bool } from 'three/tsl'

test('invalidate sampled textures on actual size changes, including an unused one-pixel target', () => {
  const mirror = new WebGPUMirror(new Plane(new Vector3(0, 1, 0), 0), { moving: .1, still: .2, maxWait: 1 })
  const color = mirror.project(vec3(0), vec3(1), vec2(0), bool(true))
  expect(color.isNode).toBe(true)
  let releases = 0
  mirror.texture.addEventListener('dispose', () => { releases++ })
  mirror.setSize(256, 128)
  mirror.setSize(256, 128)
  mirror.setSize(1, 1)
  expect(releases).toBe(2)
  mirror.dispose()
})
