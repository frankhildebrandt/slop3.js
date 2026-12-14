export interface SilhouetteSection {
  x: number
  y: number
  z: number
  width: number
  depth: number
}

type Extents = { min: { x: number, z: number }, max: { x: number, z: number } }
type Measure = (bottom: number, top: number) => Extents | undefined
interface Options { narrow: number, broad: number, coverage?: number, clearance?: number }

/** Fit Y-up sections. Prefer the narrow slice on each axis where it spans enough of the wider slice. */
export function silhouetteSections(heights: readonly number[], measure: Measure,
  { narrow, broad, coverage = .78, clearance = 0 }: Options): SilhouetteSection[] {
  if (!(narrow >= 0 && broad >= narrow && clearance >= 0 && coverage >= 0 && coverage <= 1)
    || !Number.isFinite(broad + clearance)) throw new RangeError('Invalid section widths, clearance or coverage.')
  return heights.flatMap(y => {
    const full = measure(y - broad, y + broad)
    if (!full) return []
    const band = measure(y - narrow, y + narrow)
    const axis = (key: 'x' | 'z') => {
      const size = (box: Extents) => box.max[key] - box.min[key]
      const box = band && size(band) >= size(full) * coverage ? band : full
      return [(box.min[key] + box.max[key]) / 2, size(box) + 2 * clearance]
    }
    const [x, width] = axis('x'), [z, depth] = axis('z')
    return [{ y, x, z, width, depth }]
  })
}
