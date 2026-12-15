type Dense = Uint16Array | { data: Uint16Array }
interface Limits {
  minX: number, minY: number, minZ: number
  maxX: number, maxY: number, maxZ: number
  below: number, above: number
  outside: (y: number) => number
}

type Sample<C> = (column: C | undefined, x: number, y: number, z: number) => number

/** Resolve offsets in a 3×3 neighbourhood. Diagonals follow cardinals, negative Z row first. */
export function neighborAt<C>(size: number, center: C, neighbors: readonly (C | undefined)[], x: number, z: number) {
  const outX = x < 0 || x >= size
  const outZ = z < 0 || z >= size
  if (!outX && !outZ) return center
  if (x < -size || x >= size * 2 || z < -size || z >= size * 2) return
  return neighbors[outX && outZ ? 4 + Number(x >= size) + 2 * Number(z >= size) :
    outX ? Number(x >= size) : 2 + Number(z >= size)]
}

/** Read local X-Z-Y cells, using the callback for sparse data and adjacent columns. */
export function neighborhood<C extends Dense>(size: number, center: C, neighbors: readonly (C | undefined)[],
  sample: Sample<C>, limits?: Limits) {
  if (!Number.isSafeInteger(size) || size < 1) throw new RangeError('Invalid column size.')
  const data = center instanceof Uint16Array ? center : center.data
  const area = size * size
  return (x: number, y: number, z: number) => {
    if (limits) {
      if (x < limits.minX || z < limits.minZ || x >= limits.maxX || z >= limits.maxZ) return limits.outside(y)
      if (y < limits.minY) return limits.below
      if (y >= limits.maxY) return limits.above
    }
    if (x >= 0 && z >= 0 && x < size && z < size) return data[x + z * size + y * area] ?? sample(center, x, y, z)
    return sample(neighborAt(size, center, neighbors, x, z), x - Math.floor(x / size) * size, y, z - Math.floor(z / size) * size)
  }
}
