import { Matrix4, StorageBufferAttribute } from 'three/webgpu'
import type { BufferGeometry, Material, Node, NodeMaterial } from 'three/webgpu'
import { attribute, cameraViewMatrix, Fn, positionGeometry, storage, vec4 } from 'three/tsl'
import { GeometryPage, type IndexMode, type Slice, type VertexLayout } from './geometry-page.js'
import { PulledGeometry } from './pulled-geometry.js'
import { RangePool, type Span } from '../ranges.js'

interface Entry { slice: Slice, slot: Span, world: Matrix4 }

// Three r183 supports matrix storage, but its declarations list only scalar and vector elements.
type MatrixStorage = (data: StorageBufferAttribute, type: 'mat4', count: number) => {
  toReadOnly(): { element(index: Node<'uint'>): Node<'mat4'> }
}

/** Immutable, independently culled meshes with translation-only transforms and a common vertex layout. */
export class StaticGeometry {
  private readonly entries = new Map<BufferGeometry, Entry>()
  private readonly pages = new Set<GeometryPage>()
  private readonly fields: [string, number][]
  private readonly slots
  readonly transforms

  constructor(private readonly device: GPUDevice, private readonly layout: VertexLayout,
    private readonly vertices: number, private readonly indices: number, capacity: number,
    private readonly mode: IndexMode = 1) {
    if (mode !== 'pull' && (!Number.isSafeInteger(mode) || mode < 1)) {
      throw new RangeError('Expected a positive number of cached views.')
    }
    this.fields = Object.entries(layout)
    if (mode === 'pull') {
      if (layout.position !== 3 || 'batchSlot' in layout) {
        throw new RangeError('Vertex pulling requires a vec3 position and reserves batchSlot.')
      }
      if (this.fields.some(([, width]) => !Number.isInteger(width) || width < 1 || width > 4)) {
        throw new RangeError('Vertex pulling requires one to four components per attribute.')
      }
    }
    this.slots = new RangePool(capacity)
    this.transforms = new StorageBufferAttribute(capacity, 16)
  }

  /**
   * Keep (view * model) * local consistent with direct draws. Inlining the matrix reads changed
   * pixels in WebKit with vertex pulling. Scope both WGSL bindings to the view calculation.
   */
  prepare(material: NodeMaterial) {
    if (this.mode === 'pull') {
      const setup = material.setup.bind(material)
      material.setup = builder => {
        if (builder.geometry instanceof PulledGeometry) builder.geometry.prepare(builder)
        return setup(builder)
      }
    }
    const matrices = (storage as unknown as MatrixStorage)(this.transforms, 'mat4', this.transforms.count).toReadOnly()
    const matrix = matrices.element(attribute('batchSlot', 'float').toUint())
    const local = vec4(positionGeometry, 1)
    const viewPosition = this.mode === 'pull'
      ? Fn(() => cameraViewMatrix.toConst().mul(matrix.toConst()).mul(local).xyz)()
      : cameraViewMatrix.mul(matrix).mul(local).xyz
    const direct = material.setupPositionView.bind(material)
    material.positionNode = Fn(builder => builder.geometry.hasAttribute('batchSlot')
      ? matrix.mul(local).xyz : positionGeometry)()
    material.setupPositionView = builder => builder.geometry.hasAttribute('batchSlot') ? viewPosition : direct(builder)
  }

  /** Incompatible or transformed objects keep their original draw path. */
  get(geometry: BufferGeometry, world: Matrix4, material: Material) {
    if ('wireframe' in material && material.wireframe) return
    const count = geometry.index?.count
    if (!count || count > this.indices || geometry.drawRange.start !== 0 ||
      geometry.drawRange.count < count || geometry.indirect || material.transparent) return
    const entry = this.entries.get(geometry)
    if (entry) return entry.world.equals(world) ? entry.slice : undefined
    if (!translationOnly(world)) return
    const size = geometry.attributes.position?.count
    if (!size || size > this.vertices) return
    for (const [name, width] of this.fields) {
      const data = geometry.attributes[name]
      if (!data || data.count !== size || data.itemSize !== width) return
    }
    const slot = this.slots.take(1)
    if (!slot) return
    const slice = this.insert(geometry, material, slot.start)
    this.transforms.array.set(world.elements, slot.start * 16)
    this.transforms.addUpdateRange(slot.start * 16, 16)
    this.entries.set(geometry, { slice, slot, world: world.clone() })
    geometry.addEventListener('dispose', this.release)
    return slice
  }

  private insert(geometry: BufferGeometry, material: Material, slot: number) {
    for (const page of this.pages) {
      const slice = page.insert(geometry, slot)
      if (slice) return slice
    }
    const page = new GeometryPage(this.device, this.layout, this.vertices, this.indices, material, this.mode, this.transforms.count)
    this.pages.add(page)
    return page.insert(geometry, slot)!
  }

  private readonly release = ({ target }: { target: BufferGeometry }) => {
    const { slot, slice } = this.entries.get(target)!
    target.removeEventListener('dispose', this.release)
    this.entries.delete(target)
    this.slots.release(slot)
    slice.page.release(slice)
    if (slice.page.empty) {
      this.pages.delete(slice.page)
      slice.page.dispose()
    }
  }

  dispose() {
    for (const target of this.entries.keys()) this.release({ target })
  }
}

function translationOnly(matrix: Matrix4) {
  const m = matrix.elements
  return m[0] === 1 && m[5] === 1 && m[10] === 1 && m[15] === 1 &&
    !m[1] && !m[2] && !m[3] && !m[4] && !m[6] && !m[7] && !m[8] && !m[9] && !m[11]
}
