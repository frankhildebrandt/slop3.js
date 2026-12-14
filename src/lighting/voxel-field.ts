type Cell = readonly [number, number, number]
export type Passable = (x: number, y: number, z: number) => boolean
export interface LightSeed { cell: Cell; tone: number }

function checkCell([x, y, z]: Cell) {
  if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y) || !Number.isSafeInteger(z)) {
    throw new RangeError('Expected integer cell coordinates.')
  }
}

/** Propagate native-order RGBA8 palettes in a box. Scratch storage is reused across worker transfers. */
export class VoxelLightField {
  private levels?: Uint8Array
  private colors?: Uint16Array
  private readonly queues: number[][]
  private readonly counts: Uint32Array
  private readonly plane: number
  private data: Uint8Array<ArrayBuffer>

  constructor(readonly width: number, readonly height: number, readonly depth: number,
    private readonly palettes: readonly Uint32Array[], pixels?: Uint8Array<ArrayBuffer>) {
    if (![width, height, depth].every(n => Number.isSafeInteger(n) && n > 0) || width * height * depth > 0xffffffff) {
      throw new RangeError('Expected positive integer dimensions and at most 2^32 - 1 cells.')
    }
    if (palettes.length > 65536 || palettes.some(p => p.length < 2 || p.length > 256)) {
      throw new RangeError('Expected up to 65536 palettes with one to 255 light levels plus zero.')
    }
    this.plane = width * height
    this.data = pixels ?? new Uint8Array(this.plane * depth * 4)
    this.validate(this.data)
    const size = palettes.reduce((max, p) => Math.max(max, p.length), 1)
    this.queues = Array.from({ length: size }, () => [])
    this.counts = new Uint32Array(size)
  }

  private validate(pixels: Uint8Array) {
    if (pixels.length !== this.plane * this.depth * 4 || pixels.byteOffset % 4) {
      throw new RangeError('Expected one aligned RGBA8 word per cell.')
    }
  }

  get pixels() { return this.data }
  set pixels(pixels: Uint8Array<ArrayBuffer>) {
    this.validate(pixels)
    this.data = pixels
  }

  contains(x: number, y: number, z: number) {
    return x >= 0 && y >= 0 && z >= 0 && x < this.width && y < this.height && z < this.depth
  }

  /** Process bright cells first. The lower palette index wins ties before further propagation. */
  rebuild(passable: Passable, origin: Cell, sources: readonly LightSeed[]) {
    checkCell(origin)
    const [ox, oy, oz] = origin
    this.validate(this.data)
    this.pixels.fill(0)
    if (!sources.length) return
    const pixels = new Uint32Array(this.pixels.buffer, this.pixels.byteOffset, this.pixels.length / 4)
    const { width, height, depth, plane, counts, queues, palettes } = this
    const levels = this.levels ??= new Uint8Array(plane * depth)
    const colors = this.colors ??= new Uint16Array(plane * depth)
    levels.fill(0)
    counts.fill(0)

    const enqueue = (index: number, level: number, tone: number) => {
      const old = levels[index]
      if (old >= level) {
        if (old === level && colors[index] > tone) colors[index] = tone
        return
      }
      levels[index] = level
      colors[index] = tone
      queues[level][counts[level]++] = index
    }

    const seed = (x: number, y: number, z: number, level: number, tone: number) => {
      if (level > 0 && this.contains(x, y, z)) enqueue(x + y * width + z * plane, level, tone)
    }

    for (const { cell, tone } of sources) {
      checkCell(cell)
      if (!Number.isInteger(tone) || !palettes[tone]) throw new RangeError('Unknown light palette.')
      const [x, y, z] = cell
      const reach = palettes[tone].length - 1
      const lx = x - ox, ly = y - oy, lz = z - oz
      if (passable(x, y, z)) seed(lx, ly, lz, reach, tone)
      else {
        seed(lx - 1, ly, lz, reach - 1, tone)
        seed(lx + 1, ly, lz, reach - 1, tone)
        seed(lx, ly - 1, lz, reach - 1, tone)
        seed(lx, ly + 1, lz, reach - 1, tone)
        seed(lx, ly, lz - 1, reach - 1, tone)
        seed(lx, ly, lz + 1, reach - 1, tone)
      }
    }
    for (let level = queues.length - 1; level > 0; level--) {
      const queue = queues[level], count = counts[level]
      for (let i = 0; i < count; i++) {
        const index = queue[i]
        if (levels[index] !== level) continue
        const row = Math.floor(index / width), z = Math.floor(index / plane)
        const x = index - row * width, y = row - z * height
        if (!passable(ox + x, oy + y, oz + z)) continue
        const tone = colors[index]
        pixels[index] = palettes[tone][level]
        if (level === 1) continue
        const next = level - 1
        if (x > 0) enqueue(index - 1, next, tone)
        if (x < width - 1) enqueue(index + 1, next, tone)
        if (y > 0) enqueue(index - width, next, tone)
        if (y < height - 1) enqueue(index + width, next, tone)
        if (z > 0) enqueue(index - plane, next, tone)
        if (z < depth - 1) enqueue(index + plane, next, tone)
      }
    }
  }
}
