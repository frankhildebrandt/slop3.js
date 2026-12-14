import type { Point3 } from '../frustum.js'

export function unit(x: number, y: number, z: number): Point3 {
  const length = Math.sqrt(x * x + y * y + z * z)
  if (!length || !Number.isFinite(length)) throw new RangeError('Expected a nonzero path tangent and a transverse facing.')
  const scale = 1 / length
  return [x * scale, y * scale, z * scale]
}

export function perpendicular([x, y, z]: Point3, [u, v, w]: Point3) {
  return unit(y * w - z * v, z * u - x * w, x * v - y * u)
}
