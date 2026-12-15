type Profile<P> = (x: number, z: number) => P

export interface SkyOptions<P> {
  size: number
  border: number
  profile: Profile<P>
  direct: (profile: P, y: number) => number
  wet?: (x: number, y: number, z: number) => boolean
  diffuse?: (profile: Profile<P>, x: number, y: number, z: number) => number
}

/** Reuse column profiles and sparse diffuse samples for one immutable meshing job. */
export class SkyCache<P> {
  private readonly side: number
  private readonly profiles: (P | undefined)[]
  private readonly corners = new Map<number, number>()
  private readonly caves = new Map<number, number>()

  constructor(private readonly options: SkyOptions<P>) {
    const { size, border } = options
    if (!Number.isSafeInteger(size) || size < 1 || !Number.isSafeInteger(border) || border < 0) {
      throw new RangeError('Invalid sky cache dimensions.')
    }
    this.side = size + 2 * border
    this.profiles = new Array(this.side ** 2)
  }

  private index(x: number, z: number) {
    const col = x + this.options.border, row = z + this.options.border
    return col < 0 || row < 0 || col >= this.side || row >= this.side ? -1 : col + row * this.side
  }

  private profile = (x: number, z: number) => {
    const i = this.index(x, z)
    if (i < 0) return this.options.profile(x, z)
    return this.profiles[i] ??= this.options.profile(x, z)
  }

  /** Reuse the first sample for all faces meeting at a given surface corner and cell layer. */
  waterCorner(x: number, height: number, z: number) {
    const side = this.options.size + 1
    if (x < 0 || z < 0 || x >= side || z >= side) throw new RangeError('Corner outside water grid.')
    const y = Math.ceil(height) - 1
    const key = x + z * side + y * side ** 2
    const cached = this.corners.get(key)
    if (cached !== undefined) return cached
    let total = 0, wet = 0
    for (let dz = -1; dz <= 0; dz++) for (let dx = -1; dx <= 0; dx++) {
      if (this.options.wet && !this.options.wet(x + dx, y, z + dz)) continue
      total += this.exposure(x + dx, height, z + dz)
      wet++
    }
    const light = wet ? total / wet : 0
    this.corners.set(key, light)
    return light
  }

  exposure(x: number, y: number, z: number): number {
    const direct = this.options.direct(this.profile(x, z), y)
    if (direct > 0 || !this.options.diffuse) return direct
    const index = this.index(x, z)
    if (index < 0) return this.options.diffuse(this.profile, x, y, z)
    const key = index + Math.floor(y) * this.side ** 2
    let value = this.caves.get(key)
    if (value === undefined) {
      value = this.options.diffuse(this.profile, x, y, z)
      this.caves.set(key, value)
    }
    return value
  }
}
