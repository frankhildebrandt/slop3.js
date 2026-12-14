type Cell = [number, number, number]

interface BaseTiles<T> {
  tiles: Iterable<T>
  read: (tile: T, cell: Cell) => number | undefined
  /** When axis is present, yield just the given world-space plane. */
  entries: (tile: T, axis?: number, edge?: number) => Iterable<readonly [number, number]>
}

export interface EditTile<T> {
  base?: T
  coord: Cell
  cells: Map<number, number>
}

const axes = [0, 1, 2] as const
const signs = [-1, 1] as const

function adjacent(coord: Cell, axis: number, sign: number) {
  const next: Cell = [...coord]
  next[axis] += sign
  return next.join(',')
}

/** Track sparse changes in signed XYZ tiles. Zero denotes an empty cell. */
export class VoxelEdits<T extends { coord: Cell } = never> {
  private readonly tiles = new Map<string, EditTile<T>>()

  constructor(private readonly size: number, private readonly decode: (address: number) => Cell,
    private readonly base?: BaseTiles<T>) {
    if (!Number.isSafeInteger(size) || size < 1) throw new RangeError('Expected a positive integer tile size.')
    for (const tile of base?.tiles ?? []) {
      this.tiles.set(tile.coord.join(','), { coord: tile.coord, base: tile, cells: new Map() })
    }
  }

  get(key: string) { return this.tiles.get(key) }
  keys() { return this.tiles.keys() }

  /** Return the changed key followed by existing neighbours that share the edited face. */
  set(index: number, id = 0) {
    if (!Number.isSafeInteger(index) || !Number.isSafeInteger(id) || id < 0) {
      throw new RangeError('Expected an integer address and a nonnegative material ID.')
    }
    const cell = this.decode(index)
    const coord = cell.map(x => Math.floor(x / this.size)) as Cell
    const key = coord.join(',')
    let tile = this.tiles.get(key)
    const original = tile?.base ? this.base!.read(tile.base, cell) ?? 0 : 0
    if ((tile?.cells.get(index) ?? original) === id) return []
    if (id === original && tile) {
      tile.cells.delete(index)
      if (!tile.base && !tile.cells.size) this.tiles.delete(key)
    } else {
      if (!tile) this.tiles.set(key, tile = { coord, cells: new Map() })
      tile.cells.set(index, id)
    }
    const dirty = [key]
    for (const axis of axes) {
      const local = cell[axis] - coord[axis] * this.size
      for (const sign of signs) {
        if (local !== (sign < 0 ? 0 : this.size - 1)) continue
        const neighbor = adjacent(coord, axis, sign)
        if (this.tiles.has(neighbor)) dirty.push(neighbor)
      }
    }
    return dirty
  }

  /** Pack address and material pairs for the central tile and one face layer from each neighbour. */
  payload(tile: EditTile<T>) {
    const values: number[] = []
    const collect = (source: EditTile<T>, axis?: number, edge?: number) => {
      if (source.base) for (const [index, id] of this.base!.entries(source.base, axis, edge)) {
        if (id && !source.cells.has(index)) values.push(index, id)
      }
      for (const [index, id] of source.cells) {
        if (id && (axis === undefined || this.decode(index)[axis] === edge)) values.push(index, id)
      }
    }
    collect(tile)
    for (const axis of axes) for (const sign of signs) {
      const other = this.tiles.get(adjacent(tile.coord, axis, sign))
      if (other) collect(other, axis, tile.coord[axis] * this.size + (sign < 0 ? -1 : this.size))
    }
    return new Float64Array(values)
  }
}
