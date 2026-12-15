import { InstancedBufferAttribute, type BufferGeometry } from 'three'
import { spriteQuad } from './sprite-quad.js'

/** Mirror a fixed set of point attributes on a quad. The caller retains the source geometry and arrays. */
export class PointSprites {
  readonly geometry = spriteQuad(false)
  private readonly attributes
  private readonly capacity: number

  constructor(private readonly source: BufferGeometry) {
    const { position, center } = source.attributes
    if (!position || center || source.index) throw new Error('Expected non-indexed points without a center attribute.')
    this.capacity = position.count
    this.attributes = Object.entries(source.attributes).map(([name, original]) => {
      if (!('version' in original) || original.count !== position.count) {
        throw new Error('Expected separate attributes of equal length.')
      }
      const view = new InstancedBufferAttribute(original.array, original.itemSize, original.normalized)
      this.geometry.setAttribute(name === 'position' ? 'center' : name, view)
      return { original, view, version: original.version, valid: this.capacity }
    })
  }

  /** Call before drawing. Refresh a previously hidden tail when the active prefix grows. */
  sync() {
    const range = this.source.drawRange
    const count = range.count === Infinity ? this.capacity : range.count
    if (range.start || !Number.isInteger(count) || count < 0 || count > this.capacity) {
      throw new RangeError('Expected a point prefix within capacity.')
    }
    this.geometry.instanceCount = count
    for (const attr of this.attributes) {
      if (attr.version !== attr.original.version) {
        attr.version = attr.original.version
        attr.valid = 0
      }
      if (count <= attr.valid) continue
      attr.view.clearUpdateRanges()
      attr.view.addUpdateRange(0, count * attr.view.itemSize)
      attr.view.needsUpdate = true
      attr.valid = count
    }
    return this.geometry
  }

  dispose() { this.geometry.dispose() }
}
