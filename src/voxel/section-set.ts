import { Frustum, type Bounds } from '../frustum.js'
import { VoxelVertices, type VoxelSurface } from './vertices.js'

/** Keep the object, aligned world origin and local mesh immutable until removal. */
export interface VoxelSection {
  readonly x: number
  readonly y: number
  readonly z: number
  readonly surface: VoxelSurface & { readonly bounds: Bounds, readonly indices: Uint32Array<ArrayBuffer> }
}

export interface SectionView<S> {
  projection: ArrayLike<number>
  view: ArrayLike<number>
  /** Optional application filter, evaluated before frustum culling. */
  include?: (section: S) => boolean
  /** Set the pipeline and application bindings once, only if something is visible. */
  bind?: () => void
}

interface Store<H> {
  upload(vertices: Uint32Array<ArrayBuffer>, indices: Uint32Array<ArrayBuffer>): H
  remove(mesh: H): void
  dispose(): void
}

/** Cull and pack one shared section format for either graphics API. */
export class SectionSet<H extends object> {
  private readonly frustum = new Frustum()
  private readonly meshes = new Map<VoxelSection, H>()
  private readonly visible: H[] = []

  constructor(private readonly vertices: VoxelVertices, private readonly batches: Store<H>) {}

  select<S extends VoxelSection>(sections: readonly S[], { projection, view, include, bind }: SectionView<S>) {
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
    return this.visible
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
