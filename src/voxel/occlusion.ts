type Reader = (x: number, y: number, z: number) => number

/** Cull empty or sealed voxel sections before per-cell meshing. Face bits run −X, +X, −Z, +Z, +Y, −Y. */
export class SectionOcclusion {
  constructor(private readonly size: number, private readonly solid: Uint8Array) {
    if (!Number.isSafeInteger(size) || size < 1) throw new RangeError('Expected a positive section side.')
  }

  /** Return zero to skip, an outer face mask for solid sections, or undefined for mixed cells. */
  classify(cells: Uint16Array, offset: number, base: number, read: Reader, dense = false) {
    const end = offset + this.size ** 3
    if (end > cells.length || offset < 0 || !Number.isInteger(offset)) throw new RangeError('Incomplete section.')
    if (!cells[offset]) {
      for (let i = offset + 1; i < end; i++) if (cells[i]) return
      return 0
    }
    for (let i = offset; i < end; i++) if (!this.solid[cells[i]]) return
    return this.exposed(base, read, dense ? cells : undefined)
  }

  /** Test only the six neighbouring planes of a known solid section. */
  exposed(base: number, read: Reader, dense?: Uint16Array) {
    const { size, solid } = this
    let open = 0
    for (let face = 0; face < 6; face++) {
      const edge = face === 0 || face === 2 || face === 5 ? -1 : size
      const start = (base + edge) * size * size
      if (face >= 4 && dense && start >= 0 && start + size * size <= dense.length) {
        for (let i = start; i < start + size * size; i++) {
          if (!solid[dense[i]]) {
            open |= 1 << face
            break
          }
        }
        continue
      }
      plane: for (let v = 0; v < size; v++) {
        for (let u = 0; u < size; u++) {
          const id = face < 2 ? read(edge, base + u, v) : face < 4 ? read(u, base + v, edge) : read(u, base + edge, v)
          if (!solid[id]) {
            open |= 1 << face
            break plane
          }
        }
      }
    }
    return open
  }
}
