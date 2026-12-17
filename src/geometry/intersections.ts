import type { Bounds, Point3 } from '../frustum.js'

export interface Cylinder { x: number, z: number, low: number, high: number, radius: number }

/** Intersect translated local bounds within an inclusive ray interval. Axis -1 means already inside. */
export function intersectBox(origin: Point3, delta: Point3, cell: Point3, [min, max]: Bounds,
  entry = 0, reach = Infinity, parallelTolerance = 0) {
  let near = -Infinity, far = reach, axis = -1
  for (let i = 0; i < 3; i++) {
    const start = cell[i] + min[i] - origin[i]
    const end = cell[i] + max[i] - origin[i]
    if (!delta[i] || Math.abs(delta[i]) < parallelTolerance) {
      if (start > 0 || end < 0) return
      continue
    }
    const a = start / delta[i], b = end / delta[i]
    if (Math.min(a, b) > near) {
      near = Math.min(a, b)
      axis = i
    }
    far = Math.min(far, Math.max(a, b))
    if (far < near) return
  }
  return far >= entry ? { distance: Math.max(entry, near), axis: near >= entry - 1e-9 ? axis : -1 } : undefined
}

/** First nonnegative ray parameter on a closed vertical cylinder, including both caps. */
export function cylinderEntry(eye: Point3, direction: Point3, hull: Cylinder, radius = hull.radius) {
  const ox = eye[0] - hull.x, oz = eye[2] - hull.z
  const [dx, dy, dz] = direction
  let near = 0, far = Infinity
  const a = dx * dx + dz * dz, c = ox * ox + oz * oz - radius * radius
  if (a < 1e-9) {
    if (c > 0) return
  } else {
    const b = ox * dx + oz * dz
    const root = b * b - a * c
    if (root < 0) return
    const width = Math.sqrt(root)
    near = Math.max(near, (-b - width) / a)
    far = Math.min(far, (-b + width) / a)
  }
  if (Math.abs(dy) < 1e-9) {
    if (eye[1] < hull.low || eye[1] > hull.high) return
  } else {
    const first = (hull.low - eye[1]) / dy, second = (hull.high - eye[1]) / dy
    near = Math.max(near, Math.min(first, second))
    far = Math.min(far, Math.max(first, second))
  }
  return far >= near ? near : undefined
}
