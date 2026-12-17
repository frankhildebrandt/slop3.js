import { expect, test } from 'vitest'
import { Bloom } from '../src/post/bloom.js'

import { vi } from 'vitest'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { postFrame } from './post-fixture.js'

test('reuse the highlight pass and release it when switching bloom off', () => {
  const { gl, input } = postFrame()
  const bloom = new Bloom()
  const draw = vi.spyOn(UnrealBloomPass.prototype, 'render').mockImplementation(() => {})
  const free = vi.spyOn(UnrealBloomPass.prototype, 'dispose')
  try {
    bloom.configure('subtle', 128, 64)
    bloom.render(gl, input)
    bloom.configure('strong', 256, 128)
    bloom.render(gl, input)
    expect(draw.mock.contexts[0]).toBe(draw.mock.contexts[1])
    expect(draw.mock.contexts[0]).toMatchObject({ threshold: 1.5, strength: .38 })
    bloom.configure('off', 128, 64)
    bloom.render(gl, input)
    expect(draw).toHaveBeenCalledTimes(2)
    expect(free).toHaveBeenCalledOnce()
  } finally { draw.mockRestore(); free.mockRestore() }
})
