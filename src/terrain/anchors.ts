export interface AnchorGrid {
  minX: number
  minZ: number
  width: number
  depth: number
  spacing: number
}

export interface AnchorProbes {
  size: number
  attempts: number
  /** Supply independent values in [0, 1) for X and Z. */
  random: (column: number, row: number, attempt: number, axis: 0 | 1) => number
}

type Visit<T> = (left: number, top: number, right: number, bottom: number, add: (site: T) => void) => void

function offset(value: number, length: number, size: number) {
  if (!(value >= 0 && value < 1)) throw new RangeError('Expected a sample in [0, 1).')
  return Math.floor(value * Math.max(1, length - size + 1))
}

/** Keep the first highest-ranking site per XZ cell in row order. Visit inclusive integer bounds synchronously. */
export function selectAnchors<T extends { x: number, z: number }>(
  grid: AnchorGrid, visit: Visit<T>, rank: (site: T) => number, probes?: AnchorProbes,
) {
  const { minX, minZ, width, depth, spacing } = grid
  const maxX = minX + width - 1, maxZ = minZ + depth - 1
  if (![minX, minZ, maxX, maxZ].every(Number.isSafeInteger) ||
      ![width, depth, spacing, probes?.size ?? 1, probes?.attempts ?? 1].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new RangeError('Expected an integer origin and positive integer extents, spacing and probe counts.')
  }
  const side = Math.ceil(width / spacing), rows = Math.ceil(depth / spacing)
  const sites = new Array<T>(side * rows)
  const scores = new Float64Array(sites.length)
  const add = (site: T) => {
    if (site.x < minX || site.x > maxX || site.z < minZ || site.z > maxZ) return
    const cell = Math.floor((site.x - minX) / spacing) + Math.floor((site.z - minZ) / spacing) * side
    const score = rank(site)
    if (sites[cell] && scores[cell] >= score) return
    sites[cell] = site
    scores[cell] = score
  }
  if (!probes) visit(minX, minZ, maxX, maxZ, add)
  else {
    const { size, attempts, random } = probes
    for (let row = 0; row < rows; row++) for (let column = 0; column < side; column++) {
      const left = minX + column * spacing, top = minZ + row * spacing
      const right = Math.min(maxX, left + spacing - 1), bottom = Math.min(maxZ, top + spacing - 1)
      for (let i = 0; i < attempts && !sites[column + row * side]; i++) {
        const x = left + offset(random(column, row, i, 0), right - left + 1, size)
        const z = top + offset(random(column, row, i, 1), bottom - top + 1, size)
        visit(x, z, Math.min(x + size - 1, right), Math.min(z + size - 1, bottom), add)
      }
    }
  }
  return sites.filter(Boolean)
}
