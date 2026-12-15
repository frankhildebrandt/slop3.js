export interface Strip { x: number, z: number, width: number, depth: number }

/** Partition the area outside the loaded tile bounds into at most four disjoint strips. */
export class BorderStrips {
  private left = Infinity
  private right = -Infinity
  private north = Infinity
  private south = -Infinity
  private readonly slots = Array.from({ length: 4 }, () => ({ x: 0, z: 0, width: 0, depth: 0 }))
  private readonly result: (Strip | undefined)[] = []

  constructor(private readonly size: number) {
    if (!Number.isFinite(size) || size <= 0) throw new RangeError('Expected a positive tile size.')
  }

  /** Refit only after a tile was added, moved or removed. Coordinates are minimum world-space corners. */
  fit<T>(tiles: Iterable<T>, corner: (tile: T) => { x: number, z: number }) {
    const { size } = this
    let left = Infinity, right = -Infinity, north = Infinity, south = -Infinity
    for (const tile of tiles) {
      const { x, z } = corner(tile)
      left = Math.min(left, x)
      right = Math.max(right, x + size)
      north = Math.min(north, z)
      south = Math.max(south, z + size)
    }
    this.left = left
    this.right = right
    this.north = north
    this.south = south
  }

  /** Reuse four slots in west, east, north, south order. Disable the cutout to fill the full square. */
  layout(x: number, z: number, radius: number, cutout = true): readonly (Readonly<Strip> | undefined)[] {
    if (!Number.isFinite(radius) || radius < 0) throw new RangeError('Expected a nonnegative radius.')
    const left = Math.floor(x) - radius, north = Math.floor(z) - radius
    const right = left + radius * 2, south = north + radius * 2
    if (!cutout || this.left === Infinity) {
      this.set(0, left, right, north, south)
      this.result[1] = this.result[2] = this.result[3] = undefined
    } else {
      const start = Math.max(left, this.left), end = Math.min(right, this.right)
      this.set(0, left, Math.min(this.left, right), north, south)
      this.set(1, Math.max(this.right, left), right, north, south)
      this.set(2, start, end, north, Math.min(this.north, south))
      this.set(3, start, end, Math.max(this.south, north), south)
    }
    return this.result
  }

  private set(i: number, left: number, right: number, north: number, south: number) {
    const strip = this.slots[i]
    strip.width = right - left
    strip.depth = south - north
    strip.x = (left + right) / 2
    strip.z = (north + south) / 2
    this.result[i] = strip.width > 0 && strip.depth > 0 ? strip : undefined
  }
}
