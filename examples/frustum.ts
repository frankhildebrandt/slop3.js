import { Frustum, type Bounds } from 'slop3.js/frustum'

/** Compute the planes once per camera. Reuse the same box for translated instances. */
export function visibleInstances(projection: ArrayLike<number>, view: ArrayLike<number>, bounds: Bounds,
  offsets: readonly [number, number, number][]) {
  const frustum = new Frustum()
  frustum.update(projection, view)
  return offsets.filter(([x, y, z]) => frustum.intersects(bounds, x, y, z))
}
