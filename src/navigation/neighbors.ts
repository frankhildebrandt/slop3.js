import { chartDistance } from './course.js'

type Point = [number, number]
interface Entry<T> { point: Point; value: T }

/** Append fixed map features to a uniform spatial hash and query them in deterministic row order. */
export class Neighborhood<T> {
  private readonly buckets = new Map<string, Entry<T>[]>()

  constructor(private readonly size: number) {
    if (!(size > 0) || !Number.isFinite(size)) throw new RangeError('Expected a positive cell size.')
  }

  private bucket([x, y]: Point): Point {
    return [Math.floor(x / this.size), Math.floor(y / this.size)]
  }

  add(point: Point, value: T) {
    const key = this.bucket(point).join(',')
    const bucket = this.buckets.get(key) ?? []
    bucket.push({ point: [...point], value })
    this.buckets.set(key, bucket)
  }

  nearby(point: Point, radius: number) {
    const result: T[] = []
    const [x, y] = this.bucket(point)
    const reach = Math.ceil(radius / this.size)
    if (!Number.isSafeInteger(reach) || radius < 0) throw new RangeError('Invalid search radius.')
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        const bucket = this.buckets.get(`${x + dx},${y + dy}`)
        if (!bucket) continue
        for (const entry of bucket) if (chartDistance(point, entry.point) <= radius) result.push(entry.value)
      }
    }
    return result
  }
}
