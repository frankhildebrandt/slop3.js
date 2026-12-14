/** Coalesce row-major cell changes into square draw tiles. Publish only when a patch identity changes. */
export class TileUpdates<T> {
  private readonly patches = new Map<number, T>()
  private readonly pending = new Set<number>()
  private readonly dirty = new Set<number>()
  private readonly columns: number

  constructor(private readonly width: number, private readonly rows: number, private readonly size: number) {
    if (![width, rows, size].every(n => Number.isSafeInteger(n) && n > 0)) throw new RangeError('Invalid tile grid.')
    this.columns = Math.ceil(width / size)
  }

  /** Clip to the grid. Skip covered cells unless there is an existing patch to retire. */
  queue(x: number, z: number, reach = 0, covered?: Uint8Array) {
    if (!Number.isSafeInteger(x) || !Number.isSafeInteger(z) || !Number.isSafeInteger(reach) || reach < 0 ||
        (covered && covered.length !== this.width * this.rows)) throw new RangeError('Invalid neighbourhood or mask.')
    for (let v = Math.max(0, z - reach); v <= Math.min(this.rows - 1, z + reach); v++) {
      for (let u = Math.max(0, x - reach); u <= Math.min(this.width - 1, x + reach); u++) {
        const index = u + v * this.width
        if (!covered?.[index] || this.patches.has(index)) this.pending.add(index)
      }
    }
  }

  /** The local slot keeps the full tile stride even in a partial tile. */
  forTile(tile: number, visit: (index: number, slot: number, patch: T | undefined) => void) {
    if (!Number.isInteger(tile) || tile < 0 || tile >= this.columns * Math.ceil(this.rows / this.size)) {
      throw new RangeError('Tile outside grid.')
    }
    const x = tile % this.columns * this.size, z = Math.floor(tile / this.columns) * this.size
    for (let v = z; v < Math.min(z + this.size, this.rows); v++) {
      for (let u = x; u < Math.min(x + this.size, this.width); u++) {
        const i = u + v * this.width
        visit(i, u - x + (v - z) * this.size, this.patches.get(i))
      }
    }
  }

  /** Publish completed work first. Return false from ready to defer the remaining cells or uploads. */
  flush(build: (x: number, z: number) => T | undefined, publish: (tile: number) => void, ready = () => true) {
    const send = () => {
      for (const tile of this.dirty) {
        if (!ready()) return false
        publish(tile)
        this.dirty.delete(tile)
      }
      return true
    }
    if (!send()) return
    for (const index of this.pending) {
      if (!ready()) return
      const x = index % this.width, z = Math.floor(index / this.width)
      const patch = build(x, z)
      this.pending.delete(index)
      if (patch === this.patches.get(index)) continue
      if (patch !== undefined) this.patches.set(index, patch)
      else this.patches.delete(index)
      this.dirty.add(Math.floor(x / this.size) + Math.floor(z / this.size) * this.columns)
    }
    send()
  }
}
