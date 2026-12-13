import { Frustum, type Bounds } from '../frustum.js'
import { MeshBatches, type BatchOptions, type MeshHandle } from '../webgpu/batches.js'
import { VoxelVertices, type VoxelSurface } from './vertices.js'

/** Keep the object, aligned world origin and local mesh immutable until removal. */
export interface VoxelSection {
  readonly x: number
  readonly y: number
  readonly z: number
  readonly surface: VoxelSurface & { readonly bounds: Bounds, readonly indices: Uint32Array<ArrayBuffer> }
}

interface SectionView<S> {
  projection: ArrayLike<number>
  view: ArrayLike<number>
  /** Optional application filter, evaluated before frustum culling. */
  include?: (section: S) => boolean
  /** Set the pipeline and application bindings once, only if something is visible. */
  bind?: () => void
}

/** Frustum-cull opaque sections, upload on first visibility and pull vertices once per visible page. */
export class VoxelSections {
  private readonly vertices
  private readonly batches
  private readonly frustum = new Frustum()
  private readonly meshes = new Map<VoxelSection, MeshHandle>()
  private readonly visible: MeshHandle[] = []
  readonly layout: GPUBindGroupLayout
  readonly wgsl: string

  constructor(device: GPUDevice, options: Omit<BatchOptions, 'vertexStride'> & { sectionSize: number }) {
    this.vertices = new VoxelVertices(options.sectionSize)
    this.batches = new MeshBatches(device, { ...options, vertexStride: this.vertices.byteStride })
    this.layout = this.batches.layout
    this.wgsl = this.vertices.wgsl + this.batches.wgsl
  }

  /** Submit before the next draw or removal. Empty selections skip the bind callback and return undefined. */
  draw<S extends VoxelSection>(encoder: GPURenderPassEncoder, sections: readonly S[],
    { projection, view, include, bind }: SectionView<S>) {
    this.frustum.update(projection, view)
    let count = 0
    for (const section of sections) {
      const { x, y, z, surface } = section
      if (include && !include(section)) continue
      if (!this.frustum.intersects(surface.bounds, x, y, z)) continue
      let mesh = this.meshes.get(section)
      if (!mesh) {
        mesh = this.batches.upload(this.vertices.pack(surface, x, y, z), surface.indices)
        this.meshes.set(section, mesh)
      }
      this.visible[count++] = mesh
    }
    this.visible.length = count
    if (!count) return
    bind?.()
    return this.batches.draw(encoder, this.visible)
  }

  /** Release the section when it leaves the world or its mesh changes. */
  remove(section: VoxelSection) {
    const mesh = this.meshes.get(section)
    if (!mesh) return
    this.batches.remove(mesh)
    this.meshes.delete(section)
  }

  /** Destroy all owned page buffers, leaving application resources intact. */
  dispose() {
    this.batches.dispose()
    this.meshes.clear()
    this.visible.length = 0
  }
}
