import { Group } from 'three'

export interface ColumnRange {
  intersectsColumn(x: number, z: number): boolean
  intersects(x: number, y: number, z: number): boolean
}

/** A streamed column with a fixed transform and vertically stacked layers. */
export class StreamColumn extends Group {
  private moving?: Set<Group>

  constructor(x: number, z: number) {
    super()
    this.position.set(x, 0, z)
  }

  createLayer(y: number, animated = false) {
    const layer = new Group()
    layer.position.y = y
    layer.visible = this.visible
    if (animated) {
      const moving = this.moving ??= new Set<Group>()
      layer.addEventListener('added', () => { if (layer.parent === this) moving.add(layer) })
      layer.addEventListener('removed', () => { moving.delete(layer) })
    }
    this.add(layer)
    this.matrixWorldNeedsUpdate = true
    return layer
  }

  /** A camera pass may force scene updates. Only new or moving layers need another traversal here. */
  override updateMatrixWorld(force?: boolean) {
    if (this.matrixWorldNeedsUpdate || this.moving?.size) super.updateMatrixWorld(force)
  }

  /** Keep distant columns loaded outside the scene until a layer enters range. */
  updateVisibility(range: ColumnRange, terrain: Group) {
    const { x, z } = this.position
    if (!this.visible && !range.intersectsColumn(x, z)) return
    let visible = false
    for (const layer of this.children) {
      layer.visible = range.intersects(x, layer.position.y, z)
      visible ||= layer.visible
    }
    this.visible = visible
    if (visible && !this.parent) {
      this.matrixWorldNeedsUpdate = true
      terrain.add(this)
    } else if (!visible && this.parent === terrain) terrain.remove(this)
  }
}
