/** Filter the six candidate faces with direct reads inside one section, leaving cross-section joins to the caller. */
export class FaceMask {
  readonly edges: Uint8Array
  private readonly area: number

  constructor(private readonly size: number) {
    if (!Number.isSafeInteger(size) || size < 1) throw new RangeError('Expected a positive section side.')
    this.area = size * size
    this.edges = new Uint8Array(size ** 3)
    const last = size - 1
    let i = 0
    for (let y = 0; y < size; y++) for (let z = 0; z < size; z++) for (let x = 0; x < size; x++) {
      this.edges[i++] = (x === 0 ? 1 : 0) | (x === last ? 2 : 0) | (z === 0 ? 4 : 0) |
        (z === last ? 8 : 0) | (y === last ? 16 : 0) | (y === 0 ? 32 : 0)
    }
  }

  /** Use the absolute cell offset and its relative section index, then a table of blockers for the current material. */
  visible(cells: Uint16Array, at: number, index: number, solid: Uint8Array, keep = 0) {
    const { size, area } = this
    return keep | this.edges[index] | (solid[cells[at - 1]] ? 0 : 1) | (solid[cells[at + 1]] ? 0 : 2) |
      (solid[cells[at - size]] ? 0 : 4) | (solid[cells[at + size]] ? 0 : 8) |
      (solid[cells[at + area]] ? 0 : 16) | (solid[cells[at - area]] ? 0 : 32)
  }
}
