import { BufferGeometry, StorageBufferAttribute } from 'three/webgpu'
import type { InterleavedBuffer, Node, NodeBuilder } from 'three/webgpu'
import { Break, Fn, If, Loop, storage, uint, vec2, vec3, vec4, vertexIndex } from 'three/tsl'
import { bucketSize, VisibleRanges } from '../ranges.js'
import type { VertexLayout } from './geometry-page.js'

function vertexField(width: number, component: (index: number) => Node<'float'>) {
  if (width === 1) return component(0)
  if (width === 2) return vec2(component(0), component(1))
  if (width === 3) return vec3(component(0), component(1), component(2))
  return vec4(component(0), component(1), component(2), component(3))
}

/**
 * Only the visible ranges change between passes. Three r183 keys shader graphs by attribute names,
 * so each page needs a unique attribute to keep its storage bindings separate.
 */
export class PulledGeometry extends BufferGeometry {
  readonly ranges
  readonly table
  readonly vertices
  readonly indices
  private readonly stride

  constructor(data: InterleavedBuffer, capacity: number, maxRanges: number, private readonly layout: VertexLayout) {
    super()
    this.ranges = new VisibleRanges(capacity, maxRanges)
    this.table = new StorageBufferAttribute(this.ranges.data, 1)
    this.vertices = new StorageBufferAttribute(data.array, 1)
    this.vertices.updateRanges = data.updateRanges
    this.stride = data.stride
    this.indices = new StorageBufferAttribute(new Uint32Array(capacity), 1)
    this.setAttribute('batchPage' + this.id, this.indices)
  }

  /** Match the original attribute names so material nodes and their implicit varyings keep working. */
  prepare(builder: NodeBuilder) {
    const table = storage(this.table, 'uint', this.table.count).toReadOnly()
    const indices = storage(this.indices, 'uint', this.indices.count).toReadOnly()
    const vertices = storage(this.vertices, 'float', this.vertices.count).toReadOnly()
    const base = Fn(() => {
      const bucket = uint(this.ranges.buckets - 1).sub(vertexIndex.div(uint(bucketSize)))
      const entry = uint(table.element(bucket)).toVar()
      Loop(bucketSize, () => {
        If(vertexIndex.lessThan(table.element(entry)), () => { Break() })
        entry.addAssign(uint(2))
      })
      const source = vertexIndex.add(table.element(entry.add(uint(1))))
      return indices.element(source).mul(uint(this.stride))
    })().toVar()
    const at = (i: number) => vertices.element(base.add(uint(i)))
    let offset = 0
    for (const [name, width] of Object.entries(this.layout)) {
      const value = vertexField(width, i => at(offset + i))
      builder.setHashNode(name === 'position' || name === 'normal' ? value : value.toVarying(), name)
      offset += width
    }
    builder.setHashNode(at(offset), 'batchSlot')
  }

  override dispose() {
    super.dispose()
    this.ranges.dispose()
    this.indices.array = new Uint32Array(0)
    this.vertices.array = new Float32Array(0)
    this.table.array = this.ranges.data
  }
}
