export interface PackedVoxels {
  data: Uint16Array<ArrayBuffer>
  capacity: number
  packed: boolean
}

/** Snapshot a 16-bit grid, choosing runs of (value, length) only when smaller than the input. */
export class VoxelPacker {
  private readonly scratch: Uint16Array

  constructor(words = 32768) {
    if (!Number.isSafeInteger(words) || words < 0) throw new RangeError('Expected a nonnegative scratch capacity.')
    this.scratch = new Uint16Array(words)
  }

  /** Cells beyond used are implicit zeros. The returned array is independent of the scratch space. */
  pack(source: Uint16Array, used = source.length): PackedVoxels {
    const capacity = source.length
    if (!Number.isInteger(used) || used < 0 || used > capacity) throw new RangeError('Invalid prefix length.')
    const limit = Math.min(this.scratch.length, used - 1)
    let size = 0
    for (let i = 0; i < used;) {
      if (size + 2 > limit) return { data: source.slice(0, used), capacity, packed: false }
      const start = i, block = source[i++]
      const end = Math.min(used, start + 65535)
      while (i < end && source[i] === block) i++
      this.scratch[size++] = block
      this.scratch[size++] = i - start
    }
    return { data: this.scratch.slice(0, size), capacity, packed: true }
  }

  unpack({ data, capacity, packed }: PackedVoxels) {
    if (!Number.isSafeInteger(capacity) || capacity < 0) throw new RangeError('Invalid capacity.')
    const out = new Uint16Array(capacity)
    if (!packed) out.set(data)
    else {
      let start = 0
      for (let i = 0; i < data.length; i += 2) {
        const end = start + data[i + 1]
        if (!data[i + 1] || end > capacity) throw new RangeError('Invalid run length.')
        out.fill(data[i], start, end)
        start = end
      }
    }
    return out
  }
}
