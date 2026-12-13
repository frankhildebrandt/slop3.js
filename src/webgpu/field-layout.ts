/** Accept only literals that can be represented by a finite WGSL float. */
export function level(value: number) {
  const rounded = Math.fround(value)
  if (!Number.isFinite(value) || !Number.isFinite(rounded) || (rounded === 0 && value !== 0)) {
    throw new RangeError('Expected a finite f32 coordinate.')
  }
  return Number.isInteger(value) && Math.abs(value) < 1e21 ? value + '.' : String(value)
}

export function fieldSize(grid: number) {
  if (!Number.isInteger(grid) || grid < 1 || grid > 65535) throw new RangeError('Expected a positive grid extent up to 65535 texels.')
  return grid
}

export interface Habitat {
  /** Square field side in texels and horizontal particle radius in world units. */
  grid: number
  range: number
}

/** Each of 8 × 8 cells occupies a horizontal pair of BA channels in the habitat texture. */
export function checkHabitat({ grid, range }: Habitat) {
  if (fieldSize(grid) % 2 || grid * grid < 128 || !Number.isFinite(range) || Math.fround(range) <= 0 || range > grid / 2) {
    throw new RangeError('The even grid must fit 64 texel pairs and the particle diameter.')
  }
}
