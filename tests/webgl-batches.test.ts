import { expect, test, vi } from 'vitest'
import { GlMeshBatches } from '../src/webgl/batches.js'

function fixture(multi = false) {
  const draw = vi.fn(), many = vi.fn(), write = vi.fn(), remove = vi.fn()
  const gl = {
    TRIANGLES: 4, UNSIGNED_INT: 5125, ARRAY_BUFFER: 1, ELEMENT_ARRAY_BUFFER: 2,
    createVertexArray: () => ({}), createBuffer: () => ({}), bindBuffer() {}, bindVertexArray() {}, bufferData() {},
    bufferSubData: write, deleteBuffer: remove, deleteVertexArray: remove,
    drawElements: draw, getExtension: () => multi ? { multiDrawElementsWEBGL: many } : null,
  } as unknown as WebGL2RenderingContext
  const batches = new GlMeshBatches(gl, { vertexStride: 4, vertices: 9, indices: 9, attributes() {} })
  const upload = () => batches.upload(new Float32Array(3), new Uint32Array([0, 2, 1]))
  return { batches, upload, write, draw, many, remove }
}

test('rebase immutable indices once and merge adjacent visible meshes in either backend', () => {
  for (const multi of [true, false]) {
    const { upload, batches, draw, write, many } = fixture(multi)
    const a = upload(), b = upload(), c = upload()
    expect(write.mock.calls[3]).toEqual([2, 12, new Uint32Array([3, 5, 4])])
    expect(batches.draw([a, b, c])).toEqual({ calls: 1, triangles: 3 })
    expect(draw).toHaveBeenCalledWith(4, 9, 5125, 0)
    draw.mockClear()
    expect(batches.draw([c, a])).toEqual({ calls: multi ? 1 : 2, triangles: 2 })
    if (multi) {
      const args = many.mock.calls[0]
      expect([...args[1].subarray(0, 2)]).toEqual([3, 3])
      expect([...args[4].subarray(0, 2)]).toEqual([24, 0])
      expect(args[6]).toBe(2)
    } else expect(draw.mock.calls).toEqual([[4, 3, 5125, 24], [4, 3, 5125, 0]])
    expect(write).toHaveBeenCalledTimes(6)
  }
})

test('reclaim storage after overflow, failed uploads and removals, never alias old handles', () => {
  const { batches, upload, draw, remove } = fixture()
  expect(() => batches.upload(new Uint32Array(3), new Uint32Array([0, 1, 3]))).toThrow(/Index/)
  const a = upload(), b = upload(), c = upload()
  expect(upload).toThrow(/capacity/)
  batches.remove(b)
  const d = upload()
  expect(() => batches.draw([a, b])).toThrow(/mesh/)
  expect(draw).not.toHaveBeenCalled()
  expect(batches.draw([a, d, c])).toEqual({ calls: 1, triangles: 3 })
  expect(batches.draw([])).toEqual({ calls: 0, triangles: 0 })
  batches.dispose()
  batches.dispose()
  expect(remove).toHaveBeenCalledTimes(3)
  expect(upload).toThrow(/disposed/)
})
