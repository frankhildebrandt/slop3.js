import { expect, test, vi } from 'vitest'
import { GlMultisample } from '../src/webgl/multisample.js'

function context(counts: number[] = [4, 2]) {
  const storage = vi.fn(), bind = vi.fn(), resolve = vi.fn(), remove = vi.fn()
  const gl = {
    FRAMEBUFFER: 1, drawingBufferWidth: 320, drawingBufferHeight: 200, FRAMEBUFFER_COMPLETE: 7,
    getInternalformatParameter: () => new Int32Array(counts), getContextAttributes: () => ({ antialias: false }),
    createRenderbuffer: () => ({}), createFramebuffer: () => ({}), bindRenderbuffer() {},
    renderbufferStorageMultisample: storage, bindFramebuffer: bind, framebufferRenderbuffer() {},
    checkFramebufferStatus: () => 7, blitFramebuffer: resolve, deleteRenderbuffer: remove, deleteFramebuffer: remove,
  }
  const surface = new GlMultisample(gl as unknown as WebGL2RenderingContext)
  return { surface, gl, storage, bind, resolve, remove }
}

test('reuse MSAA storage across draws, resolve once and release it when disabled', () => {
  const { surface, gl, storage, resolve, remove } = context()
  const paint = vi.fn()
  expect(surface.draw(8, paint)).toBe(4)
  expect(surface.draw(4, paint)).toBe(4)
  expect(storage).toHaveBeenCalledTimes(1)
  gl.drawingBufferWidth++
  expect(surface.draw(3, paint)).toBe(2)
  expect(storage).toHaveBeenCalledTimes(2)
  expect(surface.draw(1, paint)).toBe(1)
  expect(remove).toHaveBeenCalledTimes(2)
  expect(resolve).toHaveBeenCalledTimes(3)
  expect(paint).toHaveBeenCalledTimes(4)
  surface.dispose()
  expect(remove).toHaveBeenCalledTimes(2)
})

test('draw directly on hardware without MSAA and restore the default target after a failed draw', () => {
  const direct = context([])
  expect(direct.surface.draw(4, () => {})).toBe(1)
  expect(direct.storage).not.toHaveBeenCalled()
  const { surface, bind, resolve } = context()
  expect(() => surface.draw(4, () => { throw new Error('failed') })).toThrow('failed')
  expect(bind).toHaveBeenLastCalledWith(1, null)
  expect(resolve).not.toHaveBeenCalled()
})
