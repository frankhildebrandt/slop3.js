import type { Point3 } from '../frustum.js'

interface Corner { x: number, y: number, z: number }

function axisGap(eye: number, min: number, max: number) {
  return Math.max(min - eye, eye - max, 0)
}

/** Select complete Y-up detail cells by distance to their nearest and farthest corners. */
export class DetailSphere {
  private readonly eye = { x: 0, y: 0, z: 0 }
  private active = false
  private radiusSquared = 0

  constructor(private readonly size: number) {
    if (!Number.isFinite(size) || size <= 0) throw new RangeError('Expected a positive cell size.')
  }

  /** Return true if the visible set may have changed. A disabled query includes all detail cells. */
  update([x, y, z]: Point3, radius: number, active = true) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || !(radius >= 0 && Number.isFinite(radius))) {
      throw new RangeError('Expected a finite position and nonnegative radius.')
    }
    const eye = this.eye
    const changed = active !== this.active || active &&
      (radius * radius !== this.radiusSquared || eye.x !== x || eye.y !== y || eye.z !== z)
    this.active = active
    this.radiusSquared = radius * radius
    eye.x = x
    eye.y = y
    eye.z = z
    return changed
  }

  /** A column outside the horizontal radius cannot have any visible layers. */
  intersectsColumn(x: number, z: number) {
    if (!this.active) return true
    const eye = this.eye
    const dx = axisGap(eye.x, x, x + this.size)
    const dz = axisGap(eye.z, z, z + this.size)
    return dx * dx + dz * dz <= this.radiusSquared
  }

  intersects(x: number, y: number, z: number, width = this.size, height = this.size, depth = this.size) {
    if (!this.active) return true
    const eye = this.eye
    const dx = axisGap(eye.x, x, x + width)
    const dy = axisGap(eye.y, y, y + height)
    const dz = axisGap(eye.z, z, z + depth)
    return dx * dx + dy * dy + dz * dz <= this.radiusSquared
  }

  containsCube(x: number, y: number, z: number, size: number) {
    if (!this.active) return true
    const eye = this.eye
    const half = size / 2
    const dx = Math.abs(eye.x - (x + half)) + half
    const dy = Math.abs(eye.y - (y + half)) + half
    const dz = Math.abs(eye.z - (z + half)) + half
    return dx * dx + dy * dy + dz * dz <= this.radiusSquared
  }

  /** Strict containment for backdrop removal. Disabled detail never hides a backdrop. */
  containsInterior({ min, max }: { min: Corner, max: Corner }, radius: number) {
    if (!this.active || !(radius > 0)) return false
    const eye = this.eye
    const x = Math.max(Math.abs(min.x - eye.x), Math.abs(max.x - eye.x))
    const y = Math.max(Math.abs(min.y - eye.y), Math.abs(max.y - eye.y))
    const z = Math.max(Math.abs(min.z - eye.z), Math.abs(max.z - eye.z))
    return x * x + y * y + z * z < radius * radius
  }
}
