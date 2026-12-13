import { RangePool, type Span } from '../ranges/range-pool.js'
import { VisibleRanges, bucketSize } from '../ranges/visible-ranges.js'

export interface Allocation {
  page: MeshPage
  vertices: Span
  indices: Span
}

function rebase(source: Uint32Array<ArrayBuffer>, vertices: Span) {
  const target = vertices.start ? new Uint32Array(source.length) : source
  for (let i = 0; i < source.length; i++) {
    if (source[i] >= vertices.count) throw new RangeError('Index outside the uploaded mesh.')
    if (vertices.start) target[i] = vertices.start + source[i]
  }
  return target
}

/** Each page owns one immutable geometry store and one replaceable visibility table. */
export class MeshPage {
  private readonly vertices
  private readonly indices
  private readonly ranges
  private readonly group
  private readonly vertexSpace
  private readonly indexSpace
  private readonly table
  private readonly visible: Span[] = []
  private count = 0
  private meshes = 0

  constructor(private readonly device: GPUDevice, layout: GPUBindGroupLayout, private readonly stride: number,
    vertexCount: number, indexCount: number, private readonly capacity: number) {
    const { maxBufferSize, maxStorageBufferBindingSize } = device.limits
    const limit = Math.min(maxBufferSize, maxStorageBufferBindingSize)
    const words = Math.ceil(indexCount / bucketSize) + 2 * capacity
    if (Math.max(vertexCount * stride, indexCount * 4, words * 4) > limit) {
      throw new RangeError('Mesh page exceeds WebGPU buffer limits.')
    }
    this.vertexSpace = new RangePool(vertexCount)
    this.indexSpace = new RangePool(indexCount)
    this.table = new VisibleRanges(indexCount, capacity)
    const buffers: GPUBuffer[] = []
    const allocate = (label: string, size: number) => {
      const buffer = device.createBuffer({ label, size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST })
      buffers.push(buffer)
      return buffer
    }
    try {
      this.vertices = allocate('Mesh vertices', vertexCount * stride)
      this.indices = allocate('Mesh indices', indexCount * 4)
      this.ranges = allocate('Mesh ranges', this.table.data.byteLength)
      this.group = device.createBindGroup({ layout, entries: buffers.map((buffer, binding) => ({ binding, resource: { buffer } })) })
    } catch (error) {
      for (const buffer of buffers) buffer.destroy()
      throw error
    }
  }

  get empty() { return this.meshes === 0 }

  reserve(count: number, length: number): Allocation | undefined {
    if (this.meshes === this.capacity) return
    const vertices = this.vertexSpace.take(count)
    if (!vertices) return
    const indices = this.indexSpace.take(length)
    if (!indices) {
      this.vertexSpace.release(vertices)
      return
    }
    this.meshes++
    return { page: this, vertices, indices }
  }

  write(slice: Allocation, data: GPUAllowSharedBufferSource, indices: Uint32Array<ArrayBuffer>) {
    const rebased = rebase(indices, slice.vertices)
    this.device.queue.writeBuffer(this.vertices, slice.vertices.start * this.stride, data)
    this.device.queue.writeBuffer(this.indices, slice.indices.start * 4, rebased)
  }

  release(slice: Allocation) {
    this.vertexSpace.release(slice.vertices)
    this.indexSpace.release(slice.indices)
    this.meshes--
  }

  append(indices: Span) {
    if (!this.table.fits(this.count + indices.count, this.visible.length + 1)) {
      throw new RangeError('Visible list exceeds a page. Submit each mesh only once.')
    }
    this.visible.push(indices)
    this.count += indices.count
  }

  draw(encoder: GPURenderPassEncoder, group: number) {
    if (!this.count) return 0
    const { table } = this
    table.start(this.visible)
    this.device.queue.writeBuffer(this.ranges, table.offset * 4, table.data, table.offset, table.length)
    encoder.setBindGroup(group, this.group)
    encoder.draw(this.count)
    return this.count
  }

  reset() {
    this.visible.length = this.count = 0
    this.table.begin()
  }

  dispose() {
    this.vertices.destroy()
    this.indices.destroy()
    this.ranges.destroy()
  }
}
