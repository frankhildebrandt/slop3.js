export type WaterReader = (x: number, y: number, z: number) => number

export interface WaterOptions {
  size: number
  minY: number
  maxDepth: number
  height: (id: number) => number
  falling?: number
  /** Override the mean at partly filled corners. Return zero to join the layer below. */
  corner?: (read: WaterReader, x: number, y: number, z: number) => number
  flooded?: (id: number, read: WaterReader, x: number, y: number, z: number) => boolean
}

export interface WaterVertex {
  height: number
  depth: number
  flow: [number, number, number]
}

function slope(first: number, second: number) {
  return first && second ? first - second : 0
}

/** Share height, optical depth and current between all faces meeting at a lattice corner. */
export class WaterVertices {
  private readonly corners = new Map<number, WaterVertex>()
  private readonly depths = new Map<number, number>()

  private readonly cornerSide: number
  private readonly cellSide: number

  constructor(private readonly read: WaterReader, private readonly options: WaterOptions) {
    const { size, minY, maxDepth } = options
    if (!Number.isSafeInteger(size) || size < 1 || !Number.isSafeInteger(minY) ||
      !Number.isFinite(maxDepth) || maxDepth <= 0) throw new RangeError('Invalid water volume.')
    this.cornerSide = size + 1
    this.cellSide = size + 2
  }

  at(x: number, y: number, z: number): WaterVertex {
    const area = this.cornerSide ** 2
    const start = x + z * this.cornerSide + y * area
    let key = start
    let value = this.corners.get(key)
    while (!value) {
      value = this.sample(x, y, z)
      if (value) {
        this.corners.set(key, value)
        break
      }
      y--
      key -= area
      value = this.corners.get(key)
    }
    if (key === start) return value
    const spill = { ...value, height: 0 }
    for (key += area; key <= start; key += area) this.corners.set(key, spill)
    return spill
  }

  private sample(x: number, y: number, z: number): WaterVertex | undefined {
    const nw = this.read(x - 1, y, z - 1)
    const ne = this.read(x, y, z - 1)
    const sw = this.read(x - 1, y, z)
    const se = this.read(x, y, z)
    const { height: waterHeight, falling: fall } = this.options
    const a = waterHeight(nw), b = waterHeight(ne), c = waterHeight(sw), d = waterHeight(se)
    const wet = Number(a > 0) + Number(b > 0) + Number(c > 0) + Number(d > 0)
    const sum = a + b + c + d
    const height = !wet ? 0 : sum === 4 ? 1 : this.options.corner?.(this.read, x, y, z) ?? sum / wet
    if (wet && height === 0 && y > this.options.minY) return
    const depth = (this.depth(x - 1, y, z - 1, a) + this.depth(x, y, z - 1, b) +
      this.depth(x - 1, y, z, c) + this.depth(x, y, z, d)) / (wet || 1)
    const vx = slope(a, b) + slope(c, d)
    const vz = slope(a, c) + slope(b, d)
    const speed = Math.max(1, Math.hypot(vx, vz))
    const falling = Number(nw === fall) + Number(ne === fall) +
      Number(sw === fall) + Number(se === fall)
    return { height, depth, flow: [vx / speed, vz / speed, falling / (wet || 1)] }
  }

  private depth(x: number, y: number, z: number, height: number) {
    if (!height) return 0
    const key = x + 1 + (z + 1) * this.cellSide + y * this.cellSide ** 2
    let depth = this.depths.get(key)
    if (depth !== undefined) return depth
    depth = height
    for (let below = y - 1; below >= this.options.minY && depth < this.options.maxDepth; below--) {
      const block = this.read(x, below, z)
      if (!this.options.height(block) && !this.options.flooded?.(block, this.read, x, below, z)) break
      depth++
    }
    this.depths.set(key, depth)
    return depth
  }
}
