import { checkGrid, type HeightGrid } from './grid.js'

export interface SurfaceMap {
  side: number
  rows: number
  spacing: number
  base: number
  albedo: Uint8Array<ArrayBuffer>
  elevation: Uint8Array<ArrayBuffer>
}

interface Options {
  base: number
  stride?: number
  paint(sample: number, rgba: Uint8Array, offset: number): void
}

/** Pack elevation above base into low/high RG8 and paint opaque RGBA8 on the same grid. */
export function surfaceMap(grid: HeightGrid, { base, stride = 1, paint }: Options): SurfaceMap {
  checkGrid(grid)
  const { side, rows, step, heights, offsetY = 0 } = grid
  if (!Number.isSafeInteger(stride) || stride < 1 || (side - 1) % stride || (rows - 1) % stride || !Number.isSafeInteger(base)) {
    throw new RangeError('Expected an integer base and a stride that preserves both endpoints.')
  }
  const width = (side - 1) / stride + 1
  const depth = (rows - 1) / stride + 1
  const albedo = new Uint8Array(width * depth * 4)
  const elevation = new Uint8Array(width * depth * 2)
  for (let z = 0; z < depth; z++) {
    for (let x = 0; x < width; x++) {
      const target = x + z * width
      const sample = (x + z * side) * stride
      const height = heights[sample] + offsetY - base
      if (height < 0 || height > 65535) throw new RangeError('Height above base must fit in two bytes.')
      paint(sample, albedo, target * 4)
      albedo[target * 4 + 3] = 255
      elevation[target * 2] = height & 255
      elevation[target * 2 + 1] = height >> 8
    }
  }
  return { side: width, rows: depth, spacing: step * stride, base, albedo, elevation }
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const height = (map: SurfaceMap, i: number) => map.base + map.elevation[i * 2] + map.elevation[i * 2 + 1] * 256

/** Sample [height, red, green, blue] in grid-local world units, retaining fractional byte values. */
export function sampleSurface(map: SurfaceMap, x: number, z: number): [number, number, number, number] {
  const { side, albedo, spacing } = map
  const px = x / spacing, pz = z / spacing
  if (!(px >= 0 && px <= side - 1 && pz >= 0 && pz <= map.rows - 1)) throw new RangeError('Point outside surface map.')
  const fx = px % 1, fz = pz % 1
  const a = Math.floor(pz) * side + Math.floor(px), b = Math.floor(pz) * side + Math.ceil(px)
  const c = Math.ceil(pz) * side + Math.floor(px), d = Math.ceil(pz) * side + Math.ceil(px)
  const sample = (read: (i: number) => number) => mix(mix(read(a), read(b), fx), mix(read(c), read(d), fx), fz)
  return [sample(i => height(map, i)), sample(i => albedo[i * 4]),
    sample(i => albedo[i * 4 + 1]), sample(i => albedo[i * 4 + 2])]
}

/** Test whether an aligned square, including its outer rim, lies entirely at or below a height. */
export function belowSurface(map: SurfaceMap, x: number, z: number, span: number, level: number) {
  const col = x / map.spacing, row = z / map.spacing, steps = span / map.spacing
  if (!(col >= 0 && row >= 0 && steps >= 0 && col + steps < map.side && row + steps < map.rows) ||
      !Number.isInteger(col) || !Number.isInteger(row) || !Number.isInteger(steps) || !Number.isFinite(level)) {
    throw new RangeError('Expected an aligned tile inside the map and a finite threshold.')
  }
  for (let v = row; v <= row + steps; v++) {
    for (let u = col; u <= col + steps; u++) if (height(map, u + v * map.side) > level) return false
  }
  return true
}
