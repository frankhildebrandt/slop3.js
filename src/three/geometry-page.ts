import { BufferAttribute, BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, Mesh } from 'three'
import type { Material } from 'three'
import { PulledGeometry } from './pulled-geometry.js'
import { IndexLayout, RangePool, type Span } from '../ranges.js'

export type VertexLayout = Readonly<Record<string, number>>
export type IndexMode = number | 'pull'
export interface Slice { page: GeometryPage, vertices: Span, indices: Span }

/** Own the fixed-size vertex and index storage for one page. One slot per vertex selects its transform. */
export class GeometryPage {
  readonly geometry: BufferGeometry
  readonly mesh: Mesh<BufferGeometry, Material>
  readonly vertices: InterleavedBuffer
  readonly source?: GPUBuffer
  private readonly vertexSpace
  private readonly indexSpace
  private readonly fields
  private readonly layouts: IndexLayout[] = []
  private readonly cameras = new WeakMap<object, IndexLayout>()
  private nextView = 0

  constructor(private readonly device: GPUDevice, layout: VertexLayout, vertexCount: number, indexCount: number,
    material: Material, mode: IndexMode, maxRanges: number) {
    this.vertexSpace = new RangePool(vertexCount)
    this.indexSpace = new RangePool(indexCount)
    this.fields = Object.entries(layout)
    const stride = this.fields.reduce((size, [, width]) => size + width, 1)
    this.vertices = new InterleavedBuffer(new Float32Array(vertexCount * stride), stride)
    if (mode === 'pull') {
      this.geometry = new PulledGeometry(this.vertices, indexCount, maxRanges, layout)
    } else {
      this.geometry = new BufferGeometry()
      this.layouts = Array.from({ length: mode }, (_, i) => new IndexLayout(i * indexCount, indexCount))
      this.geometry.setIndex(new BufferAttribute(new Uint32Array(indexCount * mode), 1))
      this.source = device.createBuffer({ size: indexCount * 4, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC })
    }
    let offset = 0
    for (const [name, width] of [...this.fields, ['batchSlot', 1] as const]) {
      if (mode !== 'pull' || name !== 'position') {
        this.geometry.setAttribute(name, new InterleavedBufferAttribute(this.vertices, width, offset))
      }
      offset += width
    }
    this.mesh = new Mesh(this.geometry, material)
  }

  get empty() { return this.vertexSpace.empty }

  /** Extra cameras share a layout and validate against the last pass that actually used it. */
  begin(camera: object) {
    if (this.geometry instanceof PulledGeometry) {
      this.geometry.ranges.begin()
      return this.geometry.ranges
    }
    let layout = this.cameras.get(camera)
    if (!layout) {
      layout = this.layouts[this.nextView++ % this.layouts.length]
      this.cameras.set(camera, layout)
    }
    layout.begin()
    return layout
  }

  /** Convert packed attributes only on insertion. The original geometry remains owned by the caller. */
  insert(geometry: BufferGeometry, slot: number): Slice | undefined {
    const vertices = this.vertexSpace.take(geometry.attributes.position.count)
    if (!vertices) return
    const index = geometry.index!
    const indices = this.indexSpace.take(index.count)
    if (!indices) {
      this.vertexSpace.release(vertices)
      return
    }
    const { array, stride } = this.vertices
    const first = vertices.start * stride
    let offset = first
    for (const [name, width] of this.fields) {
      const attribute = geometry.attributes[name]
      for (let i = 0, p = offset; i < vertices.count; i++, p += stride) {
        for (let j = 0; j < width; j++) array[p + j] = attribute.getComponent(i, j)
      }
      offset += width
    }
    for (let i = 0; i < vertices.count; i++) array[offset + i * stride] = slot
    this.vertices.addUpdateRange(first, vertices.count * stride)
    if (this.geometry instanceof PulledGeometry) {
      rebase(index, vertices.start, this.geometry.indices.array, indices.start)
      this.geometry.indices.addUpdateRange(indices.start, indices.count)
    } else {
      const rebased = new Uint32Array(indices.count)
      rebase(index, vertices.start, rebased, 0)
      this.device.queue.writeBuffer(this.source!, indices.start * 4, rebased)
    }
    return { page: this, vertices, indices }
  }

  release(slice: Slice) {
    this.vertexSpace.release(slice.vertices)
    this.indexSpace.release(slice.indices)
  }

  /** Three r183 may retain a disposed geometry through a material listener. Drop its large CPU arrays too. */
  dispose() {
    this.geometry.dispose()
    this.source?.destroy()
    this.vertices.array = new Float32Array(0)
    if (this.geometry.index) this.geometry.index.array = new Uint32Array(0)
  }
}

function rebase(index: BufferAttribute, first: number, target: BufferAttribute['array'], offset: number) {
  for (let i = 0; i < index.count; i++) target[offset + i] = index.array[i] + first
}
