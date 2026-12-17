import { expect, test } from 'vitest'
import { resolveTemporal, adaptExposure } from '../src/post/webgpu-temporal.js'

import { Texture } from 'three/webgpu'
import { float, mat4, texture } from 'three/tsl'
import { FullscreenPasses } from '../src/three/fullscreen-passes.js'
import { vi } from 'vitest'

test('history and output always use distinct textures at the right size', () => {
  const passes = new FullscreenPasses(128, 64)
  const targets = vi.spyOn(passes, 'buffer')
  const color = resolveTemporal(passes, texture(new Texture()), float(1), mat4(), float(0))
  const exposure = adaptExposure(passes, color, float(.1), float(0))
  expect(exposure.isNode).toBe(true)
  const buffers = targets.mock.results.map(call => call.value)
  expect(buffers.map(buffer => buffer.width)).toEqual([128, 128, 1, 1])
  expect(new Set(buffers.map(buffer => buffer.texture))).toHaveLength(4)
  passes.dispose()
})
