import type { Point3 } from '../frustum.js'

/** Use a world-anchored grid so regions stay put as the camera moves. */
export function regionKey([x, y, z]: Point3, size: number) {
  return `${Math.floor(x / size)},${Math.floor(y / size)},${Math.floor(z / size)}`
}
