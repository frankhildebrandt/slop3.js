import { checkGrid, type HeightGrid } from './grid.js'

export type { HeightGrid } from './grid.js'
export interface TerrainRegion {
  start: number
  end: number
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
}

interface Options {
  /** Maximum tiles per side of each draw region. */
  span?: number
  /** Test raw corner samples in row order, then the center. */
  refine?: (nw: number, ne: number, sw: number, se: number, center: number) => boolean
  /** Clamp the mesh to this world height and drop fully submerged triangles. */
  floor?: number
  origin?: readonly [x: number, z: number]
}

/** Mark each tile once so both sides of a shared edge agree on the midpoint. */
function classify(grid: HeightGrid, floor: number, refine: Options['refine']) {
  const { side, rows, heights, offsetY = 0 } = grid
  const width = (side - 1) / 2, depth = (rows - 1) / 2
  const detail = new Uint8Array(width * depth)
  let visible = 0
  for (let j = 0; j < depth; j++) {
    for (let i = 0; i < width; i++) {
      const a = (j * side + i) * 2, c = a + 2 * side
      const peak = Math.max(heights[a], heights[a + 1], heights[a + 2], heights[a + side], heights[a + side + 1],
        heights[a + side + 2], heights[c], heights[c + 1], heights[c + 2])
      if (peak + offsetY <= floor) continue
      visible++
      detail[j * width + i] = refine?.(heights[a], heights[a + 2], heights[c], heights[c + 2], heights[a + side + 1]) ? 2 : 1
    }
  }
  return { detail, visible, width, depth }
}

/** Build indexed Y-up terrain. Each tile covers two grid steps along X and Z. */
export function terrainMesh(grid: HeightGrid, options: Options = {}) {
  const { origin: [x, z] = [0, 0], refine, span = Math.max(grid.side, grid.rows), floor = -Infinity } = options
  checkGrid(grid)
  const { side, rows, step, heights, offsetY = 0 } = grid
  if (side < 3 || rows < 3 || !(side % 2 && rows % 2) || !Number.isSafeInteger(span) || span < 1 ||
      !Number.isFinite(Math.fround(x)) || !Number.isFinite(Math.fround(z)) ||
      (options.floor !== undefined && !Number.isFinite(Math.fround(floor)))) {
    throw new RangeError('Expected odd dimensions of at least three, whole tiles and finite coordinates.')
  }
  const { detail, visible, width, depth } = classify(grid, floor, refine)
  const positions = new Float32Array(heights.length * 3)
  const vertices = new Int32Array(heights.length).fill(-1)
  const indices = new Uint32Array(visible * 24)
  let count = 0, used = 0

  function vertex(i: number) {
    if (vertices[i] !== -1) return vertices[i]
    const id = count++
    positions[id * 3] = x + i % side * step
    positions[id * 3 + 1] = Math.max(floor, heights[i] + offsetY)
    positions[id * 3 + 2] = z + Math.floor(i / side) * step
    vertices[i] = id
    return id
  }

  function triangle(a: number, b: number, c: number) {
    if (Math.max(heights[a], heights[b], heights[c]) + offsetY <= floor) return
    indices[used++] = vertex(a)
    indices[used++] = vertex(b)
    indices[used++] = vertex(c)
  }

  const edge = new Uint32Array(8)
  function tile(col: number, row: number) {
    const a = (row * side + col) * 2, c = a + 2 * side
    const index = row * width + col
    if (!detail[index]) return
    const middle = a + side + 1
    const fine = detail[index] === 2
    const left = fine || (col > 0 && detail[index - 1] === 2)
    const bottom = fine || (row + 1 < depth && detail[index + width] === 2)
    const right = fine || (col + 1 < width && detail[index + 1] === 2)
    const top = fine || (row > 0 && detail[index - width] === 2)
    if (left || bottom || right || top) {
      let n = 0
      edge[n++] = a
      if (left) edge[n++] = a + side
      edge[n++] = c
      if (bottom) edge[n++] = c + 1
      edge[n++] = c + 2
      if (right) edge[n++] = a + side + 2
      edge[n++] = a + 2
      if (top) edge[n++] = a + 1
      for (let i = 0; i < n; i++) triangle(middle, edge[i], edge[(i + 1) % n])
    } else if (Math.abs(heights[a] + heights[c + 2] - heights[middle] * 2) <
               Math.abs(heights[a + 2] + heights[c] - heights[middle] * 2)) {
      triangle(a, c, c + 2)
      triangle(a, c + 2, a + 2)
    } else {
      triangle(a, c, a + 2)
      triangle(a + 2, c, c + 2)
    }
  }

  const regions: TerrainRegion[] = []
  for (let top = 0; top < depth; top += span) {
    for (let left = 0; left < width; left += span) {
      const bottom = Math.min(top + span, depth), right = Math.min(left + span, width)
      const start = used
      for (let j = top; j < bottom; j++) for (let i = left; i < right; i++) tile(i, j)
      if (start === used) continue
      let minY = Infinity, maxY = -Infinity
      for (let i = start; i < used; i++) {
        const y = positions[indices[i] * 3 + 1]
        minY = Math.min(minY, y)
        maxY = Math.max(maxY, y)
      }
      regions.push({
        start, end: used,
        minX: Math.fround(x + left * step * 2), maxX: Math.fround(x + right * step * 2),
        minY, maxY,
        minZ: Math.fround(z + top * step * 2), maxZ: Math.fround(z + bottom * step * 2),
      })
    }
  }
  return {
    positions: positions.length === count * 3 ? positions : positions.slice(0, count * 3),
    indices: indices.length === used ? indices : indices.slice(0, used),
    vertices, regions,
  }
}
