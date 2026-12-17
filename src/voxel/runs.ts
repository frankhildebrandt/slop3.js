type Vec3 = [number, number, number]
type Address = (x: number, y: number, z: number) => number

export const RUN_SIDE = 32
const SIDE = RUN_SIDE
const VOLUME = SIDE ** 3

export const tileCoord = ([x, y, z]: Vec3): Vec3 => [Math.floor(x / SIDE), Math.floor(y / SIDE), Math.floor(z / SIDE)]

/** Consecutive local voxel addresses of one material, stored as start, length, block. */
export interface RunTile { coord: Vec3; runs: Uint16Array<ArrayBuffer> }

/** Read a tile or just the boundary plane needed by its neighbor's mesh. */
export function* runCells(cellIndex: Address, { coord: [cx, cy, cz], runs }: RunTile,
  include?: (id: number) => boolean, axis?: number, edge?: number): IterableIterator<[number, number]> {
  const stride = axis === 1 ? SIDE ** 2 : axis === 2 ? SIDE : 1
  const localEdge = (edge ?? 0) & (SIDE - 1)
  for (let i = 0; i < runs.length; i += 3) {
    const id = runs[i + 2]
    if (include && !include(id)) continue
    const end = runs[i] + runs[i + 1]
    for (let pos = runs[i]; pos < end; pos++) {
      if (axis !== undefined) {
        const slice = Math.floor(pos / stride) % SIDE
        if (slice !== localEdge) {
          const planesAhead = (localEdge - slice + SIDE) % SIDE
          pos += planesAhead * stride - pos % stride - 1
          continue
        }
      }
      yield [cellIndex(cx * SIDE + pos % SIDE, cy * SIDE + Math.floor(pos / SIDE ** 2),
        cz * SIDE + Math.floor(pos / SIDE) % SIDE), id]
    }
  }
}

/** Look up one cell known to belong to this tile. */
export function runBlock(tile: RunTile, [x, y, z]: Vec3) {
  const pos = (x & (SIDE - 1)) + SIDE * (z & (SIDE - 1)) + SIDE ** 2 * (y & (SIDE - 1))
  const { runs } = tile
  let lo = 0, hi = runs.length / 3
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2), i = 3 * mid
    if (pos < runs[i]) hi = mid
    else if (pos >= runs[i] + runs[i + 1]) lo = mid + 1
    else return runs[i + 2]
  }
}

export class RunLayout {
  private readonly tiles: Map<string, RunTile>

  constructor(readonly data: RunTile[], private readonly encode: Address,
    private readonly decode: (address: number) => Vec3) {
    this.tiles = new Map(data.map(tile => [tile.coord.join(','), tile]))
  }

  get(index: number) {
    const cell = this.decode(index)
    const tile = this.tiles.get(tileCoord(cell).join(','))
    if (tile) return runBlock(tile, cell)
  }

  *cells(include?: (id: number) => boolean) {
    for (const tile of this.data) yield* runCells(this.encode, tile, include)
  }

  [Symbol.iterator]() { return this.cells() }
}

/** Rasterize crowded tiles densely while keeping scattered cells sparse. */
export function packRuns(source: Iterable<[Vec3, number]>) {
  type Tile = { coord: Vec3; cells: Map<number, number> | Uint16Array }
  const tiles = new Map<string, Tile>()
  let last: Tile | undefined
  for (const [[x, y, z], id] of source) {
    if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y) || !Number.isSafeInteger(z) ||
        !Number.isInteger(id) || id < 0 || id > 65535) throw new RangeError('Expected integer coordinates and a 16-bit material.')
    const cx = Math.floor(x / SIDE), cy = Math.floor(y / SIDE), cz = Math.floor(z / SIDE)
    if (!last || last.coord[0] !== cx || last.coord[1] !== cy || last.coord[2] !== cz) {
      const key = `${cx},${cy},${cz}`
      last = tiles.get(key)
      if (!last) tiles.set(key, last = { coord: [cx, cy, cz], cells: new Map() })
    }
    const pos = x - cx * SIDE + SIDE * (z - cz * SIDE) + SIDE ** 2 * (y - cy * SIDE)
    if (last.cells instanceof Uint16Array) last.cells[pos] = id
    else {
      last.cells.set(pos, id)
      if (last.cells.size >= 2048) {
        const dense = new Uint16Array(VOLUME)
        for (const [at, block] of last.cells) dense[at] = block
        last.cells = dense
      }
    }
  }
  return Array.from(tiles.values(), ({ coord, cells }) => {
    const runs: number[] = []
    const append = (at: number, id: number) => {
      if (!id) return
      const i = runs.length - 3
      if (i >= 0 && runs[i + 2] === id && runs[i] + runs[i + 1] === at) runs[i + 1]++
      else runs.push(at, 1, id)
    }
    if (cells instanceof Uint16Array) cells.forEach((id, at) => append(at, id))
    else for (const at of [...cells.keys()].sort((a, b) => a - b)) append(at, cells.get(at)!)
    return { coord, runs: Uint16Array.from(runs) }
  })
}
