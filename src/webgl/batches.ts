import { RangePool, type Span } from '../ranges/range-pool.js'
import { rebase } from '../ranges/rebase.js'

export interface GlBatchOptions {
  vertexStride: number
  vertices: number
  indices: number
  /** Define the vertex layout once while the VAO and vertex buffer are bound. */
  attributes(gl: WebGL2RenderingContext): void
}

export interface GlMeshHandle {
  readonly vertexCount: number
  readonly indexCount: number
}

/** One fixed-size store for opaque, interleaved triangle meshes. Upload once, select any order per frame. */
export class GlMeshBatches {
  private readonly vertexSpace
  private readonly indexSpace
  private readonly stride
  private readonly multi
  private readonly vao
  private readonly vertices
  private readonly indices
  private readonly live = new Map<GlMeshHandle, { vertices: Span, indices: Span }>()
  private counts = new Int32Array(0)
  private offsets = new Int32Array(0)
  private disposed = false

  constructor(private readonly gl: WebGL2RenderingContext, options: GlBatchOptions) {
    const { vertexStride, vertices, indices, attributes } = options
    if (!Number.isInteger(vertexStride) || vertexStride < 1 || vertexStride > 255 ||
      indices > 0x1fffffff || vertices * vertexStride > 0x7fffffff) throw new RangeError('Invalid WebGL batch size.')
    this.vertexSpace = new RangePool(vertices)
    this.indexSpace = new RangePool(indices)
    this.stride = vertexStride
    this.multi = gl.getExtension('WEBGL_multi_draw')
    this.vao = gl.createVertexArray()
    this.vertices = gl.createBuffer()
    this.indices = gl.createBuffer()
    try {
      if (!this.vao || !this.vertices || !this.indices) throw new Error('Cannot allocate mesh buffers.')
      gl.bindVertexArray(this.vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vertices)
      gl.bufferData(gl.ARRAY_BUFFER, vertices * vertexStride, gl.STATIC_DRAW)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indices)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices * 4, gl.STATIC_DRAW)
      attributes(gl)
    } catch (error) {
      this.dispose()
      throw error
    } finally {
      gl.bindVertexArray(null)
    }
  }

  /** Retain the returned handle until removal. Each index addresses a local vertex. */
  upload(data: ArrayBufferView<ArrayBuffer>, source: Uint32Array<ArrayBuffer>): GlMeshHandle {
    if (this.disposed) throw new Error('Batch disposed.')
    const count = data.byteLength / this.stride
    if (!Number.isInteger(count) || !count || !source.length || source.length % 3) throw new RangeError('Invalid mesh size.')
    const vertices = this.vertexSpace.take(count)
    if (!vertices) throw new RangeError('Vertex capacity exceeded.')
    const indices = this.indexSpace.take(source.length)
    try {
      if (!indices) throw new RangeError('Index capacity exceeded.')
      const rebased = rebase(source, vertices)
      const gl = this.gl
      gl.bindVertexArray(this.vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vertices)
      gl.bufferSubData(gl.ARRAY_BUFFER, vertices.start * this.stride, data)
      gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, indices.start * 4, rebased)
      const handle = Object.freeze({ vertexCount: count, indexCount: source.length })
      this.live.set(handle, { vertices, indices })
      return handle
    } catch (error) {
      this.vertexSpace.release(vertices)
      if (indices) this.indexSpace.release(indices)
      throw error
    } finally {
      this.gl.bindVertexArray(null)
    }
  }

  /** Submit adjacent ranges together. Sparse ranges use multi-draw where supported. */
  draw(visible: readonly GlMeshHandle[]) {
    if (this.disposed) throw new Error('Batch disposed.')
    if (!visible.length) return { calls: 0, triangles: 0 }
    if (visible.length > this.counts.length) {
      const capacity = Math.max(visible.length, this.counts.length * 2)
      this.counts = new Int32Array(capacity)
      this.offsets = new Int32Array(capacity)
    }
    const { gl, counts, offsets } = this
    let runs = 0, length = 0, end = -1
    for (const handle of visible) {
      const range = this.live.get(handle)?.indices
      if (!range) throw new RangeError('Unknown or removed mesh.')
      if (range.start === end) counts[runs - 1] += range.count
      else {
        counts[runs] = range.count
        offsets[runs++] = range.start * 4
      }
      end = range.start + range.count
      length += range.count
    }
    gl.bindVertexArray(this.vao)
    try {
      if (runs > 1 && this.multi) {
        this.multi.multiDrawElementsWEBGL(gl.TRIANGLES, counts, 0, gl.UNSIGNED_INT, offsets, 0, runs)
        return { calls: 1, triangles: length / 3 }
      }
      for (let i = 0; i < runs; i++) gl.drawElements(gl.TRIANGLES, counts[i], gl.UNSIGNED_INT, offsets[i])
      return { calls: runs, triangles: length / 3 }
    } finally {
      gl.bindVertexArray(null)
    }
  }

  remove(handle: GlMeshHandle) {
    const allocation = this.live.get(handle)
    if (!allocation) return
    this.vertexSpace.release(allocation.vertices)
    this.indexSpace.release(allocation.indices)
    this.live.delete(handle)
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    this.live.clear()
    this.gl.deleteVertexArray(this.vao)
    this.gl.deleteBuffer(this.vertices)
    this.gl.deleteBuffer(this.indices)
  }
}
