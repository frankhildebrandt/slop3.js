import type { Point3 } from '../frustum.js'

interface Job { readonly key: string, readonly revision: number }

/** Coalesce edits per signed tile and dispatch one worker job at a time. */
export class TileJobs {
  private readonly dirty = new Map<string, { coord: Point3, revision: number }>()
  private revision = 0
  private active?: Job
  private ready = -Infinity

  constructor(private readonly size: number, private readonly interval: number) {
    if (!Number.isFinite(size) || size <= 0 || !Number.isFinite(interval) || interval < 0) {
      throw new RangeError('Expected a positive tile size and a nonnegative dispatch interval.')
    }
  }

  keys() { return this.dirty.keys() }

  mark(key: string, coord: Point3) {
    this.dirty.set(key, { coord, revision: ++this.revision })
  }

  /** Stop tracking the tile. A running worker still needs to finish. */
  remove(key: string) { this.dirty.delete(key) }

  /** Start with a new worker or scene. Keep revision numbers unique across resets. */
  clear() {
    this.dirty.clear()
    this.ready = -Infinity
    this.active = undefined
  }

  /** Re-evaluate distance from the current eye. Equal distances retain insertion order. */
  next(now: number, eye: Point3) {
    if (this.active || now < this.ready) return
    let nearest = Infinity, key: string | undefined
    for (const [candidate, { coord }] of this.dirty) {
      const distance = coord.reduce((sum, n, i) => sum + ((n + .5) * this.size - eye[i]) ** 2, 0)
      if (distance < nearest) {
        nearest = distance
        key = candidate
      }
    }
    if (key === undefined) return
    this.ready = now + this.interval
    this.active = { key, revision: this.dirty.get(key)!.revision }
    return this.active
  }

  /** Only return a key when the reply still describes the latest edit. */
  finish(revision: number) {
    if (this.active?.revision !== revision) return
    const { key } = this.active
    this.active = undefined
    if (this.dirty.get(key)?.revision !== revision) return
    this.dirty.delete(key)
    return key
  }
}
