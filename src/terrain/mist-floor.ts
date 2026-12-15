export interface MistWorld {
  contains(x: number, z: number): boolean
  voxelAt(x: number, y: number, z: number): number
}

export interface MistOptions<W> {
  minY: number
  maxY: number
  scan: number
  ground: (world: W, x: number, z: number) => number | undefined
  canopy: (id: number) => boolean
  solid: (id: number) => boolean
  liquid: (id: number) => boolean
}

/** RGBA float field. R is the mist floor, G is sheltered habitat, B and A belong to the caller. */
export class MistFloor<W extends MistWorld = MistWorld> {
  readonly data: Float32Array<ArrayBuffer>

  constructor(readonly size: number, private readonly options: MistOptions<W>) {
    const { minY, maxY, scan } = options
    if (![size, minY, maxY, scan].every(Number.isSafeInteger) || size < 1 || minY >= maxY || scan < 1) {
      throw new RangeError('Invalid mist field dimensions.')
    }
    this.data = new Float32Array(size ** 2 * 4)
    for (let i = 0; i < this.data.length; i += 4) this.data[i] = maxY
  }

  write(index: number, world: W, x: number, z: number, ceiling: number, habitat = false, scan = false) {
    const floor = this.height(world, x, z, ceiling, habitat || scan)
    this.data[index * 4] = floor
    this.data[index * 4 + 1] = habitat ? this.habitat(world, x, z, floor, ceiling) : 0
  }

  private height(world: W, x: number, z: number, ceiling: number, scan: boolean) {
    const { maxY, ground, canopy } = this.options
    if (!world.contains(x, z) || ceiling === maxY) return ceiling
    const floor = ground(world, x, z)
    if (floor === undefined) return maxY
    const exposed = ceiling <= floor + 1
    if (exposed && !scan) return Math.min(floor, ceiling)
    if (canopy(world.voxelAt(x, ceiling - 1, z))) return scan ? this.underTree(world, x, z, ceiling) : floor
    return exposed ? Math.min(floor, ceiling) : maxY
  }

  private underTree(world: W, x: number, z: number, ceiling: number) {
    const { minY, maxY, scan, canopy, solid, liquid } = this.options
    const stop = Math.max(minY, ceiling - scan)
    for (let y = ceiling - 2; y >= stop; y--) {
      const id = world.voxelAt(x, y, z)
      if (!canopy(id) && (solid(id) || liquid(id))) return y + 1
    }
    return maxY
  }

  private habitat(world: W, x: number, z: number, floor: number, ceiling: number) {
    const { maxY, liquid, solid } = this.options
    if (floor >= maxY || !world.contains(x, z)) return 0
    if (liquid(world.voxelAt(x, floor - 1, z)) || solid(world.voxelAt(x, floor, z))) return 0
    return ceiling > floor + 1 ? 1 : .25
  }
}
