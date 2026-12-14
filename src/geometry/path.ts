import { roundoff, wrap } from '../period.js'

type Point = readonly [number, number]

/** A measured polyline. Repeat wraps along the supplied segments, so include the closing point for a loop. */
export class Path2 {
  readonly offsets: readonly number[]
  readonly length: number
  private readonly points: Point[]

  constructor(points: readonly Point[]) {
    this.points = points.map(([x, y]) => [x, y])
    const offsets = [0]
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i]
      offsets.push(offsets[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]))
    }
    this.length = offsets.at(-1)!
    if (!this.length || !Number.isFinite(this.length)) throw new RangeError('Expected a finite path with positive length.')
    this.offsets = offsets
  }

  /** Locate the segment by distance and interpolate its two coordinates. The index names its starting point. */
  at(distance: number, repeat = false) {
    const { length, offsets, points } = this
    const tolerance = repeat ? roundoff(distance, length) : 0
    const measured = repeat ? wrap(distance, length, tolerance) : Math.max(0, Math.min(length, distance))
    let index = 0, end = points.length - 1
    while (end - index > 1) {
      const mid = (index + end) >>> 1
      if (offsets[mid] <= measured + tolerance && offsets[mid] < length) index = mid
      else end = mid
    }
    const a = points[index], b = points[end]
    const d = measured - offsets[index] <= tolerance ? offsets[index] : measured
    const t = (d - offsets[index]) / (offsets[end] - offsets[index])
    if (d === length) return { index, t: 1, distance: d, x: b[0], y: b[1] }
    return { index, t, distance: d, x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t }
  }
}
