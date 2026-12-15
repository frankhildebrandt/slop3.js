import type { Mesh, Object3D } from 'three'

interface Entry<S> { section: S; mesh?: Mesh }
interface NativeSections<S> { remove(section: S): void }

export interface SectionOptions<S> {
  create(section: S): Mesh
  style?(mesh: Mesh): void
  restored?(layer: Object3D): void
  column?(node: Object3D): boolean
}

/** Keep CPU surfaces across renderer changes. Each layer owns at most one drawable. */
export class SectionView<S> {
  readonly visible: S[] = []
  private readonly entries = new Map<Object3D, Entry<S>>()
  private native?: NativeSections<S>

  constructor(private readonly options: SectionOptions<S>) {}

  register(layer: Object3D, section: S) {
    if (this.entries.has(layer)) this.remove(layer)
    const entry = { section }
    this.entries.set(layer, entry)
    if (!this.native) this.attach(layer, entry)
  }

  remove(layer: Object3D) {
    const entry = this.entries.get(layer)
    if (!entry) return
    this.entries.delete(layer)
    this.detach(entry)
    this.native?.remove(entry.section)
    this.visible.length = 0
  }

  setNative(native?: NativeSections<S>) {
    if (this.native === native) return
    const previous = this.native
    this.native = native
    this.visible.length = 0
    for (const [layer, entry] of this.entries) {
      previous?.remove(entry.section)
      if (native) this.detach(entry)
      else {
        this.attach(layer, entry)
        this.options.restored?.(layer)
        layer.updateMatrixWorld(true)
      }
    }
  }

  restyle() {
    if (this.native || !this.options.style) return
    for (const { mesh } of this.entries.values()) if (mesh) this.options.style(mesh)
  }

  dispose() {
    for (const layer of this.entries.keys()) this.remove(layer)
    this.native = undefined
  }

  /** Reuse one list in scene order for all camera passes. */
  refresh(terrain: Object3D) {
    let count = 0
    const columns = terrain.children
    if (terrain.visible) for (let i = 0; i < columns.length; i++) {
      const column = columns[i]
      if (!column.visible || (this.options.column && !this.options.column(column))) continue
      const layers = column.children
      for (let j = 0; j < layers.length; j++) {
        const layer = layers[j]
        if (!layer.visible) continue
        const entry = this.entries.get(layer)
        if (entry) this.visible[count++] = entry.section
      }
    }
    this.visible.length = count
  }

  private attach(layer: Object3D, entry: Entry<S>) {
    const mesh = this.options.create(entry.section)
    this.options.style?.(mesh)
    layer.add(mesh)
    entry.mesh = mesh
  }

  private detach(entry: Entry<S>) {
    if (!entry.mesh) return
    entry.mesh.removeFromParent()
    entry.mesh.geometry.dispose()
    entry.mesh = undefined
  }
}
