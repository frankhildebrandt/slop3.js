import { Vector3 } from 'three'

/** Track one orthographic shadow map in a Y-up scene. */
export class ShadowFocus {
  private readonly right = new Vector3()
  private readonly up = new Vector3()

  private readonly previous = new Vector3()
  private readonly light = new Vector3()
  private updated = -Infinity
  private dirty = true

  constructor(readonly interval: number) {
    if (!Number.isFinite(interval) || interval < 0) throw new RangeError('Expected a nonnegative interval in seconds.')
  }

  /** Snap the target in place along both light-space axes. Supply a unit direction toward the light. */
  snap(target: Vector3, direction: Vector3, texel: number) {
    if (!(texel > 0 && Number.isFinite(texel))) throw new RangeError('Expected a positive texel size.')
    const { right, up } = this
    right.set(0, 1, 0).cross(direction).normalize()
    if (!right.lengthSq()) right.set(1, 0, 0)
    up.crossVectors(direction, right)
    const x = target.dot(right), y = target.dot(up)
    return target.addScaledVector(right, Math.round(x / texel) * texel - x)
      .addScaledVector(up, Math.round(y / texel) * texel - y)
  }

  /** Keep the current map until a daylight frame can refresh it. */
  invalidate() { this.dirty = true }

  /** Discard the map history, allowing one capture even below the horizon. */
  reset() {
    this.updated = -Infinity
    this.dirty = true
  }

  /** Commit the pose if a redraw is due. Time in seconds, drift in scene units and turn in radians. */
  refresh(target: Vector3, direction: Vector3, now: number, drift: number, turn: number) {
    if ((direction.y <= 0 && this.updated > -Infinity) || now - this.updated < this.interval) return false
    if (!this.dirty && target.distanceTo(this.previous) < drift && direction.angleTo(this.light) <= turn) return false
    this.updated = now
    this.previous.copy(target)
    this.light.copy(direction)
    this.dirty = false
    return true
  }
}
