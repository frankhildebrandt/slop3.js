type Mode = 'far' | 'near' | 'blend'
export type Neighbours = (dx: number, dz: number) => Mode
type Build<T> = (x: number, z: number, neighbours: Neighbours) => T | undefined

/** Build a one-cell transition ring around the nonzero cells of a row-major residency mask. */
export class TerrainRing<T> {
  private readonly cache = new Map<number, { signature: number, patch?: T }>()

  constructor(private readonly width: number, private readonly rows: number, private readonly build: Build<T>) {
    if (!Number.isSafeInteger(width) || !Number.isSafeInteger(rows) || width < 1 || rows < 1) {
      throw new RangeError('Expected positive integer dimensions.')
    }
  }

  private check(mask: Uint8Array) {
    if (mask.length !== this.width * this.rows) throw new RangeError('Expected one byte per cell.')
  }

  private index(x: number, z: number) {
    return x < 0 || x >= this.width || z < 0 || z >= this.rows ? -1 : x + z * this.width
  }

  private mode(mask: Uint8Array, x: number, z: number): Mode {
    const i = this.index(x, z)
    if (i < 0) return 'far'
    if (mask[i]) return 'near'
    for (let v = Math.max(0, z - 1); v <= Math.min(this.rows - 1, z + 1); v++) {
      for (let u = Math.max(0, x - 1); u <= Math.min(this.width - 1, x + 1); u++) {
        if (mask[u + v * this.width]) return 'blend'
      }
    }
    return 'far'
  }

  /** Invalidate the four adjoining edges when a resident changes height without leaving the mask. */
  invalidate(x: number, z: number) {
    this.cache.delete(this.index(x - 1, z))
    this.cache.delete(this.index(x + 1, z))
    this.cache.delete(this.index(x, z - 1))
    this.cache.delete(this.index(x, z + 1))
  }

  /** Query one position. Neighbour offsets run from -1 to 1 along each axis. */
  at(mask: Uint8Array, x: number, z: number) {
    this.check(mask)
    if (!Number.isInteger(x) || !Number.isInteger(z)) return
    const index = this.index(x, z)
    if (this.mode(mask, x, z) !== 'blend') {
      this.cache.delete(index)
      return
    }
    const modes: Mode[] = []
    let signature = 0
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const mode = this.mode(mask, x + dx, z + dz)
        modes.push(mode)
        signature = signature * 3 + (mode === 'far' ? 0 : mode === 'near' ? 1 : 2)
      }
    }
    const saved = this.cache.get(index)
    if (saved?.signature === signature) return saved.patch
    const patch = this.build(x, z, (dx, dz) => modes[dx + 1 + (dz + 1) * 3])
    this.cache.set(index, { signature, patch })
    return patch
  }

  /** Pass the complete set of active indices for a sparse scan. */
  visit(mask: Uint8Array, accept: (index: number, patch: T) => void, active: Iterable<number> = mask.keys()) {
    this.check(mask)
    const candidates = new Set<number>()
    for (const index of active) {
      if (!mask[index]) continue
      const x = index % this.width, z = Math.floor(index / this.width)
      for (let v = Math.max(0, z - 1); v <= Math.min(this.rows - 1, z + 1); v++) {
        for (let u = Math.max(0, x - 1); u <= Math.min(this.width - 1, x + 1); u++) {
          const cell = u + v * this.width
          if (!mask[cell]) candidates.add(cell)
        }
      }
    }
    for (const i of this.cache.keys()) if (!candidates.has(i)) this.cache.delete(i)
    for (const i of candidates) {
      const patch = this.at(mask, i % this.width, Math.floor(i / this.width))
      if (patch !== undefined) accept(i, patch)
    }
  }
}
