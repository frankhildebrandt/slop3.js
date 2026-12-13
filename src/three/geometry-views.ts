import {
  BufferAttribute, BufferGeometry, DataUtils, Float16BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry,
  InstancedInterleavedBuffer, InterleavedBuffer, InterleavedBufferAttribute, IntType,
} from 'three'

type Attribute = BufferAttribute | InterleavedBufferAttribute

/** Select the float attributes to share and the per-vertex attributes to combine in one float buffer. */
export interface ViewLayout {
  share: readonly string[]
  interleave: readonly string[]
}

function instanceStep(attribute: Attribute) {
  if (attribute instanceof InstancedBufferAttribute) return attribute.meshPerAttribute
  if (attribute instanceof InterleavedBufferAttribute && attribute.data instanceof InstancedInterleavedBuffer) {
    return attribute.data.meshPerAttribute
  }
}

/** Decode normalized components and respect each source buffer's stride and offset. */
function copy(source: Attribute, values: Float32Array | Uint32Array | Int32Array, stride: number, offset: number) {
  const { itemSize, count } = source
  const half = source instanceof Float16BufferAttribute
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < itemSize; j++) {
      const value = source.getComponent(i, j)
      values[i * stride + offset + j] = half ? DataUtils.fromHalfFloat(value) : value
    }
  }
}

function selectAttributes(source: BufferGeometry, view: BufferGeometry, { share, interleave }: ViewLayout) {
  for (const name of share) {
    const attribute = source.getAttribute(name)
    if (!(attribute?.array instanceof Float32Array)) throw new RangeError('Expected a Float32 attribute to share: ' + name)
    view.setAttribute(name, attribute)
  }
  const count = source.getAttribute('position')?.count
  let stride = 0
  for (const name of interleave) {
    const attribute = source.getAttribute(name)
    if (!attribute || attribute.count !== count || instanceStep(attribute) !== undefined) {
      throw new RangeError('Expected one attribute per vertex: ' + name)
    }
    stride += attribute.itemSize
  }
  if (!stride) return
  const values = new Float32Array(count * stride)
  const data = new InterleavedBuffer(values, stride)
  let offset = 0
  for (const name of interleave) {
    const attribute = source.getAttribute(name)
    copy(attribute, values, stride, offset)
    view.setAttribute(name, new InterleavedBufferAttribute(data, attribute.itemSize, offset))
    offset += attribute.itemSize
  }
}

/** Cache WebGPU views of immutable Three.js geometry while keeping the original packed attributes intact. */
export class GeometryViews {
  private readonly views = new Map<BufferGeometry, BufferGeometry>()
  private floats = new WeakMap<Attribute, BufferAttribute>()
  private integers = new WeakMap<Attribute, BufferAttribute>()

  /** Return a layout for selected meshes, or undefined to convert all attributes individually. */
  constructor(private readonly layout?: (source: BufferGeometry) => ViewLayout | undefined) {}

  /** The view lives until source.dispose() or cache.dispose(). Fetch it again after changing instanceCount. */
  get(source: BufferGeometry) {
    let view = this.views.get(source)
    if (!view) {
      const selection = this.layout?.(source)
      view = source instanceof InstancedBufferGeometry ? new InstancedBufferGeometry() : new BufferGeometry()
      if (selection) selectAttributes(source, view, selection)
      else this.modelAttributes(source, view)
      const index = source.index
      if (index) view.setIndex(index.array instanceof Uint32Array ? index : this.expand(index, true))
      view.groups = source.groups
      view.drawRange = source.drawRange
      view.boundingBox = source.boundingBox
      view.boundingSphere = source.boundingSphere
      view.morphAttributes = source.morphAttributes
      view.morphTargetsRelative = source.morphTargetsRelative
      this.views.set(source, view)
      source.addEventListener('dispose', this.release)
    }
    if (source instanceof InstancedBufferGeometry && view instanceof InstancedBufferGeometry) {
      view.instanceCount = source.instanceCount
    }
    return view
  }

  private modelAttributes(source: BufferGeometry, view: BufferGeometry) {
    for (const [name, attribute] of Object.entries(source.attributes)) {
      const { array, normalized } = attribute
      const nativeInteger = !normalized && (array instanceof Uint32Array || array instanceof Int32Array)
      if (array instanceof Float32Array || nativeInteger) {
        view.setAttribute(name, attribute)
      } else {
        const integer = name === 'skinIndex' || (!normalized && 'gpuType' in attribute && attribute.gpuType === IntType)
        view.setAttribute(name, this.expand(attribute, integer))
      }
    }
  }

  private expand(source: Attribute, integer: boolean) {
    const cache = integer ? this.integers : this.floats
    const cached = cache.get(source)
    if (cached) return cached
    const { count, itemSize, array } = source
    const signed = array instanceof Int8Array || array instanceof Int16Array
    const Storage = integer ? (signed ? Int32Array : Uint32Array) : Float32Array
    const values = new Storage(count * itemSize)
    if (source.normalized || source instanceof InterleavedBufferAttribute || source instanceof Float16BufferAttribute) {
      copy(source, values, itemSize, 0)
    } else values.set(source.array)
    const step = instanceStep(source)
    const result = step === undefined ? new BufferAttribute(values, itemSize)
      : new InstancedBufferAttribute(values, itemSize, false, step)
    if (integer && 'gpuType' in source) result.gpuType = source.gpuType
    cache.set(source, result)
    return result
  }

  private readonly release = ({ target }: { target: BufferGeometry }) => {
    target.removeEventListener('dispose', this.release)
    this.views.get(target)?.dispose()
    this.views.delete(target)
  }

  dispose() {
    for (const target of this.views.keys()) this.release({ target })
    this.floats = new WeakMap()
    this.integers = new WeakMap()
  }
}
