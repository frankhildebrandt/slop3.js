import { expect, test } from 'vitest'
import { HdrRepair } from '../src/post/hdr-repair.js'

import { Texture, WebGLRenderTarget, type WebGLRenderer } from 'three'
import { ScreenPainter } from '../src/three/screen-pass.js'
import { vi } from 'vitest'

test('sample a separate source and repair nonfinite neighbors before applying bloom', () => {
  const view = new HdrRepair()
  const draw = vi.spyOn(ScreenPainter.prototype, 'draw').mockImplementation(() => {})
  const target = new WebGLRenderTarget()
  const source = new Texture()
  try {
    view.render({} as WebGLRenderer, source, target)
    const [, shader, output] = draw.mock.calls[0]
    expect(shader.uniforms.tColor.value).toBe(source)
    expect(output).toBe(target)
    expect(shader.fragmentShader).toContain('isinf')
    expect(shader.fragmentShader).toContain('isnan')
    expect(() => view.render({} as WebGLRenderer, target.texture, target)).toThrow()
  } finally { draw.mockRestore(); view.dispose(); target.dispose(); source.dispose() }
})
