interface Region { left: number; top: number; right: number; bottom: number }

function checkSize(width: number, rows: number, band: number) {
  if (!(Number.isSafeInteger(width) && width >= 0 && Number.isSafeInteger(rows) && rows >= 0 &&
      Number.isInteger(band) && band >= 1 && band <= 254)) {
    throw new RangeError('Expected integer grid dimensions and a band between 1 and 254 cells.')
  }
}

/** Encode signed four-neighbor distance around the midpoint of each boundary. */
export function coverageBand(mask: Uint8Array, edge: Uint8Array, width: number, rows = width, band = 3) {
  checkSize(width, rows, band)
  if (mask.length !== width * rows || edge.length !== mask.length ||
    (edge.buffer === mask.buffer && Math.abs(edge.byteOffset - mask.byteOffset) < edge.length)) {
    throw new RangeError('Expected two non-overlapping byte arrays covering the grid.')
  }
  if (mask.length) fillBand(mask, edge, width, band, { left: 0, top: 0, right: width - 1, bottom: rows - 1 })
}

/** Both sweeps use the original row stride so moving regions need no temporary copies. */
function fillBand(mask: Uint8Array, edge: Uint8Array, width: number, band: number,
  { left, top, right, bottom }: Region) {
  const far = band + 1
  for (let z = top; z <= bottom; z++) {
    for (let x = left; x <= right; x++) {
      const i = z * width + x, covered = mask[i]
      if (x > left && mask[i - 1] !== covered || x < right && mask[i + 1] !== covered ||
          z > top && mask[i - width] !== covered || z < bottom && mask[i + width] !== covered) {
        edge[i] = 1
      } else edge[i] = Math.min(far, x > left ? edge[i - 1] + 1 : far, z > top ? edge[i - width] + 1 : far)
    }
  }
  for (let z = bottom; z >= top; z--) {
    for (let x = right; x >= left; x--) {
      const i = z * width + x
      edge[i] = Math.min(edge[i], x < right ? edge[i + 1] + 1 : far, z < bottom ? edge[i + width] + 1 : far)
    }
  }
  for (let z = top; z <= bottom; z++) {
    for (let i = z * width + left; i <= z * width + right; i++) {
      const distance = Math.min(1, (edge[i] - .5) / band)
      edge[i] = Math.round((.5 + (mask[i] ? .5 : -.5) * distance) * 255)
    }
  }
}

/** Maintain a binary coverage mask and a filterable signed band around active cells. */
export class CoverageMask {
  readonly mask: Uint8Array<ArrayBuffer>
  readonly edge: Uint8Array<ArrayBuffer>
  private readonly indices = new Set<number>()
  private dirty: boolean
  private edgeRegion?: Region

  constructor(readonly width: number, readonly rows = width, readonly band = 3) {
    checkSize(width, rows, band)
    this.mask = new Uint8Array(width * rows)
    this.edge = new Uint8Array(width * rows)
    this.dirty = this.mask.length > 0
  }

  get active(): ReadonlySet<number> { return this.indices }

  set(x: number, z: number, covered: boolean) {
    if (!Number.isInteger(x) || !Number.isInteger(z) || x < 0 || x >= this.width || z < 0 || z >= this.rows) return false
    const i = z * this.width + x
    if (Boolean(this.mask[i]) === covered) return false
    this.mask[i] = covered ? 255 : 0
    if (covered) this.indices.add(i)
    else this.indices.delete(i)
    this.dirty = true
    return true
  }

  covers(col: number, row: number, span: number, depth = span) {
    if (col < 0 || col + span > this.width || row < 0 || row + depth > this.rows) return false
    for (let dz = 0; dz < depth; dz++) {
      for (let dx = 0; dx < span; dx++) if (!this.mask[(row + dz) * this.width + col + dx]) return false
    }
    return true
  }

  isBorder(col: number, row: number) {
    if (col < 0 || col >= this.width || row < 0 || row >= this.rows) return false
    const index = row * this.width + col
    return Boolean(this.mask[index]) && (col > 0 && !this.mask[index - 1] || col + 1 < this.width && !this.mask[index + 1] ||
      row > 0 && !this.mask[index - this.width] || row + 1 < this.rows && !this.mask[index + this.width])
  }

  update() {
    if (!this.dirty) return false
    this.updateEdge()
    this.dirty = false
    return true
  }

  private updateEdge() {
    const previous = this.edgeRegion
    if (previous) {
      for (let row = previous.top; row <= previous.bottom; row++) {
        const offset = row * this.width
        this.edge.fill(0, offset + previous.left, offset + previous.right + 1)
      }
    }
    this.edgeRegion = undefined
    if (!this.active.size) return
    let left = this.width, top = this.rows, right = 0, bottom = 0
    for (const index of this.active) {
      const x = index % this.width, z = Math.floor(index / this.width)
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, z)
      bottom = Math.max(bottom, z)
    }
    const pad = this.band + 1
    left = Math.max(0, left - pad)
    top = Math.max(0, top - pad)
    right = Math.min(this.width - 1, right + pad)
    bottom = Math.min(this.rows - 1, bottom + pad)
    this.edgeRegion = { left, top, right, bottom }
    fillBand(this.mask, this.edge, this.width, this.band, this.edgeRegion)
  }
}
