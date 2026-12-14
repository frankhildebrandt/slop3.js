import { checkGrid, type HeightGrid } from './grid.js'

const MISSING = -32768

export interface TerrainEdges {
  span: number
  floor: number
  step: number
  side: number
  rows: number
  eastWest: Int16Array<ArrayBuffer>
  northSouth: Int16Array<ArrayBuffer>
}

/** Save only rendered vertices on tile boundaries. The two signed height arrays can be transferred to a worker. */
export function terrainEdges(grid: HeightGrid, used: Int32Array, span: number, floor: number): TerrainEdges {
  const { side, rows, step, heights, offsetY = 0 } = grid
  checkGrid(grid)
  if (used.length !== heights.length || !Number.isSafeInteger(span) || span <= 0 || span % step ||
      !Number.isInteger(floor) || floor <= MISSING || floor > 32767) {
    throw new RangeError('Expected matching vertex IDs, grid-aligned tiles and a floor in [-32767, 32767].')
  }
  const jump = span / step
  const columns = Math.floor((side - 1) / jump) + 1
  const lines = Math.floor((rows - 1) / jump) + 1
  const eastWest = new Int16Array(side * lines)
  const northSouth = new Int16Array(rows * columns)
  const heightAt = (i: number) => {
    if (used[i] < 0) return MISSING
    const y = Math.max(floor, heights[i] + offsetY)
    if (y > 32767) throw new RangeError('Edge height exceeds the signed 16-bit range.')
    return y
  }
  for (let line = 0; line < lines; line++) {
    for (let t = 0; t < side; t++) eastWest[line * side + t] = heightAt(line * jump * side + t)
  }
  for (let line = 0; line < columns; line++) {
    for (let t = 0; t < rows; t++) northSouth[line * rows + t] = heightAt(t * side + line * jump)
  }
  return { span, floor, step, side, rows, eastWest, northSouth }
}

/** Interpolate between rendered vertices at grid-local XZ coordinates on a tile boundary. */
export function edgeHeight(edges: TerrainEdges, x: number, z: number): number {
  const { span, floor } = edges
  const horizontal = z % span === 0
  if (!(x >= 0 && z >= 0 && x <= (edges.side - 1) * edges.step && z <= (edges.rows - 1) * edges.step) ||
      (!horizontal && x % span !== 0)) throw new RangeError('Expected a point on a stored grid line.')
  const line = (horizontal ? z : x) / span
  const samples = horizontal ? edges.eastWest : edges.northSouth
  const t = (horizontal ? x : z) / edges.step
  const length = horizontal ? edges.side : edges.rows
  const at = (i: number) => samples[line * length + i]
  let a = Math.floor(t), b = Math.ceil(t)
  const first = Math.floor(t / (span / edges.step)) * (span / edges.step)
  const last = Math.min(length - 1, first + span / edges.step)
  while (a > first && at(a) === MISSING) a--
  while (b < last && at(b) === MISSING) b++
  const low = at(a) === MISSING ? floor : at(a)
  const high = at(b) === MISSING ? floor : at(b)
  return a === b ? low : low + (high - low) * (t - a) / (b - a)
}
