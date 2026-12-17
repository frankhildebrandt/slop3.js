import type { Point3 } from '../frustum.js'

/** Attenuate over 3D distance and pan along the listener's horizontal right axis. */
export function stereoField(source: Point3, position: Point3, yaw: number, hearing: number) {
  if (!(hearing > 0)) throw new RangeError('Expected positive hearing distance.')
  const dx = source[0] - position[0], dy = source[1] - position[1], dz = source[2] - position[2]
  const distance = Math.hypot(dx, dy, dz)
  return {
    gain: Math.max(0, 1 - distance / hearing) ** 1.4,
    pan: .85 * (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / Math.max(1, Math.hypot(dx, dz)),
  }
}
