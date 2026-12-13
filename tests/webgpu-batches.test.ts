import { afterEach, expect, test, vi } from 'vitest'
import { step } from '../examples/voxel-surfaces.js'
import { MeshBatches, type BatchOptions, type MeshHandle } from '../src/webgpu/batches.js'

const vertices = new Float32Array([0, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1])
const indices = new Uint32Array([0, 1, 2])

function fixture(options: Partial<BatchOptions> = {}) {
  vi.stubGlobal('GPUBufferUsage', { COPY_DST: 8, STORAGE: 128 })
  vi.stubGlobal('GPUShaderStage', { VERTEX: 1 })
  const allocate = () => ({ destroy: vi.fn() })
  const createBuffer = vi.fn(allocate)
  const layout = {}
  const write = vi.fn((_buffer: GPUBuffer, _offset: number, data: Uint32Array | Float32Array,
    start = 0, length = data.length - start) => Array.from(data.subarray(start, start + length)))
  const device = {
    limits: { maxStorageBufferBindingSize: 1 << 27, maxBufferSize: 1 << 28, maxBindGroups: 4 },
    createBuffer, createBindGroupLayout: () => layout, createBindGroup: () => ({}), queue: { writeBuffer: write },
  } as unknown as GPUDevice
  const batches = new MeshBatches(device, {
    vertexStride: 16, verticesPerPage: 6, indicesPerPage: 6, meshesPerPage: 2, ...options,
  })
  const encoder = { setBindGroup: vi.fn(), draw: vi.fn() }
  const draw = (...handles: MeshHandle[]) => batches.draw(encoder as unknown as GPURenderPassEncoder, handles)
  const upload = () => batches.upload(vertices, indices)
  return { batches, allocate, createBuffer, layout, write, encoder, draw, upload }
}

afterEach(() => vi.unstubAllGlobals())

test('two meshes share a draw and only the visibility table changes between submitted views', () => {
  const { batches, layout, write, encoder, draw, upload } = fixture()
  expect(batches.layout).toBe(layout)
  expect(batches.wgsl).toContain('pullVertex')
  expect(draw()).toEqual({ calls: 0, triangles: 0 })
  expect(write).not.toHaveBeenCalled()
  const a = upload(), b = batches.upload(new Uint32Array(vertices.buffer), indices)
  expect(write.mock.calls.map(call => call[1])).toEqual([0, 0, 48, 12])
  expect(write.mock.results[3].value).toEqual([3, 4, 5])
  expect(indices).toEqual(new Uint32Array([0, 1, 2]))
  write.mockClear()
  expect(draw(a, b)).toEqual({ calls: 1, triangles: 2 })
  expect(encoder.draw).toHaveBeenCalledExactlyOnceWith(6)
  expect(encoder.setBindGroup.mock.calls[0][0]).toBe(0)
  expect(draw(b, a)).toEqual({ calls: 1, triangles: 2 })
  expect(write.mock.results.map(result => result.value)).toEqual([[1, 3, 0, 6, 0], [1, 3, 3, 6, (-3) >>> 0]])
})

test('page limits split draws and all three buffers are released exactly once per page', () => {
  const { batches, createBuffer, encoder, draw, upload } = fixture({ group: 2, meshesPerPage: 1 })
  const a = upload(), b = upload()
  expect(batches.wgsl).toContain('@group(2)')
  expect(draw(a, b)).toEqual({ calls: 2, triangles: 2 })
  expect(encoder.setBindGroup.mock.calls.map(call => call[0])).toEqual([2, 2])
  expect(draw(b)).toEqual({ calls: 1, triangles: 1 })
  expect(encoder.draw).toHaveBeenCalledTimes(3)
  batches.remove(a)
  batches.remove(a)
  const buffers = createBuffer.mock.results.map(result => result.value)
  expect(buffers).toHaveLength(6)
  for (const buffer of buffers.slice(0, 3)) expect(buffer.destroy).toHaveBeenCalledOnce()
  for (const buffer of buffers.slice(3)) expect(buffer.destroy).not.toHaveBeenCalled()
  batches.dispose()
  batches.dispose()
  for (const buffer of buffers) expect(buffer.destroy).toHaveBeenCalledOnce()
})

test('released ranges can be reused without reviving stale handles or submitting partial visibility lists', () => {
  const { batches, write, draw, upload, encoder } = fixture()
  const stale = upload(), b = upload()
  batches.remove(stale)
  write.mockClear()
  const replacement = upload()
  expect(write.mock.calls.map(call => call[1])).toEqual([0, 0])
  const foreign = fixture().upload()
  for (const invalid of [stale, foreign]) {
    expect(() => draw(b, invalid)).toThrow(RangeError)
    expect(draw(replacement)).toEqual({ calls: 1, triangles: 1 })
  }
  expect(encoder.draw.mock.calls).toEqual([[3], [3]])
})

test('invalid geometry and failed writes leave space for the next mesh', () => {
  const { batches, write, draw, upload } = fixture()
  const first = upload()
  expect(() => batches.upload(vertices.subarray(1), indices)).toThrow(RangeError)
  expect(() => batches.upload(vertices, indices.subarray(1))).toThrow(RangeError)
  expect(() => batches.upload(vertices, new Uint32Array([0, 1, 3]))).toThrow(RangeError)
  write.mockImplementationOnce(() => { throw new Error('upload failed') })
  expect(upload).toThrow('upload failed')
  expect(draw(first, upload())).toEqual({ calls: 1, triangles: 2 })
})

test('a mesh with too many indices spills to a new page without consuming the original vertex range', () => {
  const { batches, draw, upload } = fixture()
  const first = upload()
  const large = batches.upload(vertices, new Uint32Array([0, 1, 2, 2, 1, 0, 0, 2, 1]))
  const next = upload()
  expect(draw(first, next)).toEqual({ calls: 1, triangles: 2 })
  expect(draw(first, next, large)).toEqual({ calls: 2, triangles: 5 })
})

test('invalid layouts and oversized buffers fail before any GPU allocation', () => {
  expect(() => fixture({ vertexStride: 6 })).toThrow(RangeError)
  expect(() => fixture({ group: 4 })).toThrow(RangeError)
  const { createBuffer, upload } = fixture({ verticesPerPage: (1 << 27) / 16 + 1 })
  expect(upload).toThrow(RangeError)
  expect(createBuffer).not.toHaveBeenCalled()
})

test('a partial GPU allocation releases the buffers already created and allows retrying', () => {
  const { createBuffer, allocate, draw, upload } = fixture()
  const a = allocate(), b = allocate()
  createBuffer.mockReturnValueOnce(a).mockReturnValueOnce(b).mockImplementationOnce(() => {
    throw new Error('allocation failed')
  })
  expect(upload).toThrow('allocation failed')
  expect(a.destroy).toHaveBeenCalledOnce()
  expect(b.destroy).toHaveBeenCalledOnce()
  expect(draw(upload())).toEqual({ calls: 1, triangles: 1 })
})

test('the surface recipe uploads through vertex pulling as ten triangles', () => {
  const { vertices, indices, layout } = step()
  const { batches, draw } = fixture({ vertexStride: layout.byteStride, verticesPerPage: 20, indicesPerPage: 30 })
  expect(draw(batches.upload(vertices, indices))).toEqual({ calls: 1, triangles: 10 })
  batches.dispose()
})
