import type { Point3 } from '../frustum.js'

interface Field { origin: Point3, width: number, depth?: number, size: number }

/** Project six-neighbour light ranges onto the chunk columns overlapping a field. Return [x,z] in row order. */
export function lightColumns<T extends { cell: Point3 }>(sources: readonly T[],
  { origin: [ox, , oz], width, depth = width, size }: Field, reach: (source: T) => number) {
  if (![width, depth, size].every(v => Number.isSafeInteger(v) && v > 0)
    || ![ox, oz, ox + width - 1, oz + depth - 1].every(Number.isSafeInteger)) {
    throw new RangeError('Expected integer bounds and positive field and chunk sizes.')
  }
  const left = Math.floor(ox / size), top = Math.floor(oz / size)
  const right = Math.floor((ox + width - 1) / size), bottom = Math.floor((oz + depth - 1) / size)
  const stride = right - left + 1
  const lit = new Uint8Array(stride * (bottom - top + 1))
  for (const source of sources) {
    const [x, , z] = source.cell
    const range = reach(source)
    if (!Number.isSafeInteger(x) || !Number.isSafeInteger(z) || !Number.isSafeInteger(range) || range < 0) {
      throw new RangeError('Expected a cell and a nonnegative integer reach.')
    }
    if (!range) continue
    const radius = range - 1
    const start = Math.max(top, Math.floor((z - radius) / size))
    const end = Math.min(bottom, Math.floor((z + radius) / size))
    for (let row = start; row <= end; row++) {
      const span = radius - Math.max(row * size - z, z - (row + 1) * size + 1, 0)
      const first = Math.max(left, Math.floor((x - span) / size))
      const last = Math.min(right, Math.floor((x + span) / size))
      const offset = (row - top) * stride - left
      if (first <= last) lit.fill(1, offset + first, offset + last + 1)
    }
  }
  const result: [number, number][] = []
  for (let i = 0; i < lit.length; i++) {
    if (lit[i]) result.push([left + i % stride, top + Math.floor(i / stride)])
  }
  return result
}
