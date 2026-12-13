import { MeshPage, type Allocation } from './page.js'
import { pulling } from './pulling.js'

export interface BatchOptions {
  /** Byte stride of array<Vertex> in WGSL storage layout, including alignment padding. */
  vertexStride: number
  /** Storage bind group index in the application pipeline. Defaults to 0. */
  group?: number
  verticesPerPage?: number
  indicesPerPage?: number
  meshesPerPage?: number
}

/** Retain the original object. Its identity, not its counts, identifies the GPU allocation. */
export interface MeshHandle {
  readonly vertexCount: number
  readonly indexCount: number
}

function capacity(value: number) {
  if (!Number.isSafeInteger(value) || value < 1) throw new RangeError('Expected a positive integer page capacity.')
  return value
}

/** Batch immutable opaque triangle lists by GPU page, without a scene graph or per-frame index copies. */
export class MeshBatches {
  readonly layout: GPUBindGroupLayout
  /** Include after your WGSL struct Vertex. Call pullVertex with @builtin(vertex_index). */
  readonly wgsl: string
  private readonly stride
  private readonly group
  private readonly vertices
  private readonly indices
  private readonly meshes
  private readonly pages = new Set<MeshPage>()
  private readonly live = new Map<MeshHandle, Allocation>()

  constructor(private readonly device: GPUDevice, options: BatchOptions) {
    this.stride = capacity(options.vertexStride)
    if (this.stride % 4) throw new RangeError('Vertex stride must be a multiple of four bytes.')
    this.group = options.group ?? 0
    if (!Number.isInteger(this.group) || this.group < 0 || this.group >= device.limits.maxBindGroups) {
      throw new RangeError('Invalid WebGPU bind group index.')
    }
    this.vertices = capacity(options.verticesPerPage ?? 65536)
    this.indices = capacity(options.indicesPerPage ?? this.vertices * 3)
    this.meshes = capacity(options.meshesPerPage ?? 1024)
    this.layout = device.createBindGroupLayout({ entries: [0, 1, 2].map(binding =>
      ({ binding, visibility: GPUShaderStage.VERTEX, buffer: { type: 'read-only-storage' as const } })) })
    this.wgsl = pulling(this.group)
  }

  /** Upload packed vertices and zero-based local triangle indices once. Inputs remain caller-owned. */
  upload(vertices: Float32Array<ArrayBuffer> | Uint32Array<ArrayBuffer>, indices: Uint32Array<ArrayBuffer>): MeshHandle {
    const count = vertices.byteLength / this.stride
    if (!Number.isInteger(count) || !count || !indices.length || indices.length % 3) {
      throw new RangeError('Expected complete vertex records and indexed triangles.')
    }
    const slice = this.reserve(count, indices.length)
    try {
      slice.page.write(slice, vertices, indices)
    } catch (error) {
      this.release(slice)
      throw error
    }
    const handle = Object.freeze({ vertexCount: count, indexCount: indices.length })
    this.live.set(handle, slice)
    return handle
  }

  private reserve(count: number, length: number) {
    for (const page of this.pages) {
      const slice = page.reserve(count, length)
      if (slice) return slice
    }
    const page = new MeshPage(this.device, this.layout, this.stride, Math.max(count, this.vertices),
      Math.max(length, this.indices), this.meshes)
    this.pages.add(page)
    return page.reserve(count, length)!
  }

  /**
   * Set your pipeline first. Order is preserved within each page only. Submit the command buffer
   * before the next draw, removal or disposal because each page reuses its visibility table.
   */
  draw(encoder: GPURenderPassEncoder, visible: readonly MeshHandle[]) {
    let calls = 0, triangles = 0
    try {
      for (const handle of visible) {
        const slice = this.live.get(handle)
        if (!slice) throw new RangeError('Unknown or removed mesh handle.')
        slice.page.append(slice.indices)
      }
      for (const page of this.pages) {
        const count = page.draw(encoder, this.group)
        if (count) {
          calls++
          triangles += count / 3
        }
      }
      return { calls, triangles }
    } finally {
      for (const page of this.pages) page.reset()
    }
  }

  private release(slice: Allocation) {
    const { page } = slice
    page.release(slice)
    if (!page.empty) return
    this.pages.delete(page)
    page.dispose()
  }

  /** Free this mesh and reclaim the page if its last mesh was removed. */
  remove(handle: MeshHandle) {
    const slice = this.live.get(handle)
    if (!slice) return
    this.live.delete(handle)
    this.release(slice)
  }

  /** Destroy all owned buffers. The device, render pass and pipeline belong to the caller. */
  dispose() {
    this.live.clear()
    for (const page of this.pages) page.dispose()
    this.pages.clear()
  }
}
