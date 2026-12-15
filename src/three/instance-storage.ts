import type { BufferGeometry, InstancedBufferAttribute, Material, TypedArray } from 'three'

export interface InstanceBackend<T extends InstancedBufferAttribute> {
  get(view: T): { buffer?: unknown }
  destroyAttribute(view: T): void
}

interface Model {
  sources: Set<InstancedBufferAttribute>
  materials: Set<Material>
}

/** One cache per WebGPU backend. Fixed instance attributes share their source arrays with WebGL. */
export class InstanceStorage<T extends InstancedBufferAttribute> {
  private readonly views = new Map<InstancedBufferAttribute, { view: T; users: number }>()
  private readonly models = new Map<BufferGeometry, Model>()
  private readonly materials = new Map<Material, number>()

  /** Omit the backend for CPU staging or when the renderer owns all GPU buffer lifetimes. */
  constructor(private readonly View: new (array: TypedArray, itemSize: number) => T,
    private readonly backend?: InstanceBackend<T>) {}

  /** Pass a material only to transfer its lifetime to all models using it in this cache. */
  get(source: InstancedBufferAttribute, model: BufferGeometry, material?: Material) {
    let entry = this.views.get(source)
    if (!entry) {
      if (source.normalized || source.meshPerAttribute !== 1) throw new RangeError('Expected raw per-instance values.')
      entry = { view: new this.View(source.array, source.itemSize), users: 0 }
      this.views.set(source, entry)
    }
    let owned = this.models.get(model)
    if (!owned) {
      this.models.set(model, owned = { sources: new Set(), materials: new Set() })
      model.addEventListener('dispose', this.release)
    }
    if (!owned.sources.has(source)) {
      owned.sources.add(source)
      entry.users++
    }
    if (material && !owned.materials.has(material)) {
      owned.materials.add(material)
      this.materials.set(material, (this.materials.get(material) ?? 0) + 1)
    }
    return entry.view
  }

  private readonly release = ({ target }: { target: BufferGeometry }) => {
    target.removeEventListener('dispose', this.release)
    const owned = this.models.get(target)
    if (!owned) return
    this.models.delete(target)
    for (const source of owned.sources) {
      const entry = this.views.get(source)!
      if (--entry.users) continue
      this.views.delete(source)
      if (this.backend?.get(entry.view).buffer) this.backend.destroyAttribute(entry.view)
    }
    for (const material of owned.materials) {
      const users = this.materials.get(material)! - 1
      if (users) this.materials.set(material, users)
      else {
        this.materials.delete(material)
        material.dispose()
      }
    }
  }

  dispose() {
    for (const target of this.models.keys()) this.release({ target })
  }
}
