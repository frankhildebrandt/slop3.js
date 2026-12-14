import { MeshBatches, type BatchOptions } from '../webgpu/batches.js'
import { VoxelVertices } from './vertices.js'
import { SectionSet, type SectionView, type VoxelSection } from './section-set.js'

export type { VoxelSection } from './section-set.js'

/** Frustum-cull opaque sections, upload on first visibility and pull vertices once per visible page. */
export class VoxelSections {
  private readonly batches
  private readonly sections
  readonly layout: GPUBindGroupLayout
  readonly wgsl: string

  constructor(device: GPUDevice, options: Omit<BatchOptions, 'vertexStride'> & { sectionSize: number }) {
    const vertices = new VoxelVertices(options.sectionSize)
    this.batches = new MeshBatches(device, { ...options, vertexStride: vertices.byteStride })
    this.sections = new SectionSet(vertices, this.batches)
    this.layout = this.batches.layout
    this.wgsl = vertices.wgsl + this.batches.wgsl
  }

  /** Submit before the next draw or removal. Empty selections skip the bind callback and return undefined. */
  draw<S extends VoxelSection>(encoder: GPURenderPassEncoder, sections: readonly S[], view: SectionView<S>) {
    const visible = this.sections.select(sections, view)
    if (visible) return this.batches.draw(encoder, visible)
  }

  /** Release the section when it leaves the world or its mesh changes. */
  remove(section: VoxelSection) { this.sections.remove(section) }

  /** Destroy all owned page buffers, leaving application resources intact. */
  dispose() { this.sections.dispose() }
}
